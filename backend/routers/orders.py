from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload, joinedload
from typing import List, Optional
import uuid
import json

from ..database import get_db
from ..models import db_models, schemas
from .auth import get_current_user
from ..services.websocket_manager import manager
from ..services.pricing_engine import pricing_engine

router = APIRouter(prefix="/orders", tags=["orders"])


@router.post("/buy-now", response_model=schemas.OrderResponse)
async def buy_now_order(
    req: schemas.OrderBuyNowRequest,
    db: AsyncSession = Depends(get_db),
    user: db_models.User = Depends(get_current_user)
):
    """
    Direct instant purchase flow (Buy Now).
    Revalidates product, selected variant, current server dynamic price, inventory stock, and user address.
    """
    # 1. Fetch Product
    prod_result = await db.execute(
        select(db_models.Product).where(db_models.Product.id == req.product_id)
    )
    product = prod_result.scalars().first()
    if not product or product.status != "approved":
        raise HTTPException(status_code=404, detail="Product not found or unavailable")

    # 2. Fetch Variant if specified
    variant = None
    if req.variant_id:
        var_result = await db.execute(
            select(db_models.ProductVariant).where(
                db_models.ProductVariant.id == req.variant_id,
                db_models.ProductVariant.product_id == req.product_id,
                db_models.ProductVariant.is_active == True
            )
        )
        variant = var_result.scalars().first()
        if not variant:
            raise HTTPException(status_code=400, detail="Invalid or inactive product variant selected")

    # 3. Server-side Inventory Validation
    available_stock = variant.stock if variant else (product.available_stock or product.stock)
    if available_stock < req.quantity:
        raise HTTPException(
            status_code=400,
            detail=f"Requested quantity ({req.quantity}) exceeds available stock ({available_stock})"
        )

    # 4. Server-side Dynamic Price Revalidation (Backend as Source of Truth)
    dynamic_multiplier, _, _ = await pricing_engine.get_ai_prediction(product.id, product.stock, product.base_price)
    calculated_product_price = max(round(product.base_price * 0.23, 2), min(round(product.base_price * 2.00, 2), round(product.base_price * dynamic_multiplier, 2)))
    
    if variant:
        unit_price = calculated_product_price + (variant.price_modifier or 0.0)
    else:
        unit_price = calculated_product_price

    delivery_fee = 0.0
    total_amount = round((unit_price * req.quantity) + delivery_fee, 2)

    # 5. Validate Shipping Address
    addr_result = await db.execute(
        select(db_models.Address).where(
            db_models.Address.id == req.address_id,
            db_models.Address.user_id == user.id
        )
    )
    address = addr_result.scalars().first()
    if not address:
        raise HTTPException(status_code=404, detail="Selected delivery address not found")

    delivery_address_json = json.dumps({
        "id": address.id,
        "name": address.name,
        "phone": address.phone,
        "address_line": address.address_line,
        "address_line_2": address.address_line_2,
        "city": address.city,
        "state": address.state,
        "pincode": address.pincode,
        "country": address.country or "United States",
        "address_type": address.address_type or "Home"
    })

    # 6. Generate Unique Order Number
    order_number = f"ORD-{uuid.uuid4().hex[:8].upper()}"

    # 7. Create Order & OrderItem
    order = db_models.Order(
        order_number=order_number,
        user_id=user.id,
        seller_id=product.seller_id,
        total_amount=total_amount,
        delivery_charges=delivery_fee,
        order_status="PLACED",
        payment_status="PENDING",
        status=db_models.OrderStatus.PROCESSING,
        delivery_address=delivery_address_json,
    )
    db.add(order)
    await db.flush()  # Populate order.id

    order_item = db_models.OrderItem(
        order_id=order.id,
        product_id=product.id,
        variant_id=variant.id if variant else None,
        seller_id=product.seller_id,
        quantity=req.quantity,
        price_at_time=unit_price
    )
    db.add(order_item)

    # 8. Update Inventory (Deduct Available, Increment Sold)
    if variant:
        variant.stock = max(0, variant.stock - req.quantity)
        variant.sold_stock = (variant.sold_stock or 0) + req.quantity
    
    product.available_stock = max(0, (product.available_stock or product.stock) - req.quantity)
    product.stock = max(0, product.stock - req.quantity)
    product.sold_stock = (product.sold_stock or 0) + req.quantity

    # 9. Record Analytics Purchase Event
    db.add(db_models.Event(
        user_id=user.id,
        product_id=product.id,
        event_type=db_models.EventType.PURCHASE
    ))

    await db.commit()

    # Broadcast WebSocket notification
    await manager.broadcast({
        "type": "purchase_completed",
        "user_id": user.id,
        "order_id": order.id,
        "order_number": order_number
    })

    # Fetch order with relations for response
    res = await db.execute(
        select(db_models.Order)
        .options(
            selectinload(db_models.Order.items).selectinload(db_models.OrderItem.product),
            selectinload(db_models.Order.items).selectinload(db_models.OrderItem.variant)
        )
        .where(db_models.Order.id == order.id)
    )
    return res.scalars().first()


@router.post("/", response_model=schemas.OrderResponse)
async def create_order_from_cart(
    req: schemas.OrderCreateRequest,
    db: AsyncSession = Depends(get_db),
    user: db_models.User = Depends(get_current_user)
):
    """
    Checkout all items in user's active cart.
    """
    # Fetch Cart Items
    cart_result = await db.execute(
        select(db_models.CartItem)
        .options(
            joinedload(db_models.CartItem.product),
            joinedload(db_models.CartItem.variant)
        )
        .where(db_models.CartItem.user_id == user.id)
    )
    cart_items = cart_result.scalars().all()
    if not cart_items:
        raise HTTPException(status_code=400, detail="Your cart is empty")

    # Validate Address
    addr_result = await db.execute(
        select(db_models.Address).where(
            db_models.Address.id == req.address_id,
            db_models.Address.user_id == user.id
        )
    )
    address = addr_result.scalars().first()
    if not address:
        raise HTTPException(status_code=404, detail="Selected delivery address not found")

    delivery_address_json = json.dumps({
        "id": address.id,
        "name": address.name,
        "phone": address.phone,
        "address_line": address.address_line,
        "address_line_2": address.address_line_2,
        "city": address.city,
        "state": address.state,
        "pincode": address.pincode,
        "country": address.country or "United States",
        "address_type": address.address_type or "Home"
    })

    # Validate Stock & Server Prices
    order_items_data = []
    grand_total = 0.0

    for citem in cart_items:
        product = citem.product
        variant = citem.variant

        if not product or product.status != "approved":
            raise HTTPException(status_code=400, detail=f"Product #{citem.product_id} is unavailable")

        available_stock = variant.stock if variant else (product.available_stock or product.stock)
        if available_stock < citem.quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Item {product.name} out of stock. Available: {available_stock}"
            )

        dynamic_multiplier, _, _ = await pricing_engine.get_ai_prediction(product.id, product.stock, product.base_price)
        calc_price = max(round(product.base_price * 0.23, 2), min(round(product.base_price * 2.00, 2), round(product.base_price * dynamic_multiplier, 2)))
        unit_price = calc_price + (variant.price_modifier if variant else 0.0)
        
        item_total = round(unit_price * citem.quantity, 2)
        grand_total += item_total

        order_items_data.append((product, variant, citem.quantity, unit_price))

    order_number = f"ORD-{uuid.uuid4().hex[:8].upper()}"

    order = db_models.Order(
        order_number=order_number,
        user_id=user.id,
        seller_id=order_items_data[0][0].seller_id if order_items_data else None,
        total_amount=round(grand_total, 2),
        delivery_charges=0.0,
        order_status="PLACED",
        payment_status="PENDING",
        status=db_models.OrderStatus.PROCESSING,
        delivery_address=delivery_address_json
    )
    db.add(order)
    await db.flush()

    for product, variant, qty, price in order_items_data:
        db.add(db_models.OrderItem(
            order_id=order.id,
            product_id=product.id,
            variant_id=variant.id if variant else None,
            seller_id=product.seller_id,
            quantity=qty,
            price_at_time=price
        ))

        # Update Inventory
        if variant:
            variant.stock = max(0, variant.stock - qty)
            variant.sold_stock = (variant.sold_stock or 0) + qty

        product.available_stock = max(0, (product.available_stock or product.stock) - qty)
        product.stock = max(0, product.stock - qty)
        product.sold_stock = (product.sold_stock or 0) + qty

        # Delete cart item
        await db.delete(citem)

    await db.commit()

    await manager.broadcast({
        "type": "purchase_completed",
        "user_id": user.id,
        "order_id": order.id,
        "order_number": order_number
    })

    res = await db.execute(
        select(db_models.Order)
        .options(
            selectinload(db_models.Order.items).selectinload(db_models.OrderItem.product),
            selectinload(db_models.Order.items).selectinload(db_models.OrderItem.variant)
        )
        .where(db_models.Order.id == order.id)
    )
    return res.scalars().first()


@router.get("/", response_model=List[schemas.OrderResponse])
async def list_user_orders(
    db: AsyncSession = Depends(get_db),
    user: db_models.User = Depends(get_current_user)
):
    result = await db.execute(
        select(db_models.Order)
        .options(
            selectinload(db_models.Order.items).selectinload(db_models.OrderItem.product),
            selectinload(db_models.Order.items).selectinload(db_models.OrderItem.variant)
        )
        .where(db_models.Order.user_id == user.id)
        .order_by(db_models.Order.created_at.desc())
    )
    return result.scalars().all()


@router.get("/{order_id}", response_model=schemas.OrderResponse)
async def get_order_by_id(
    order_id: int,
    db: AsyncSession = Depends(get_db),
    user: db_models.User = Depends(get_current_user)
):
    result = await db.execute(
        select(db_models.Order)
        .options(
            selectinload(db_models.Order.items).selectinload(db_models.OrderItem.product),
            selectinload(db_models.Order.items).selectinload(db_models.OrderItem.variant)
        )
        .where(db_models.Order.id == order_id)
    )
    order = result.scalars().first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.user_id != user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    return order
