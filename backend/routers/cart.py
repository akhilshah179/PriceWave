from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from typing import List, Optional

from ..database import get_db
from ..models import db_models, schemas
from .auth import get_current_user
from ..services.websocket_manager import manager

router = APIRouter(prefix="/cart", tags=["cart"])


@router.get("/", response_model=schemas.CartResponse)
async def get_my_cart(
    db: AsyncSession = Depends(get_db),
    user: db_models.User = Depends(get_current_user)
):
    result = await db.execute(
        select(db_models.CartItem)
        .options(
            selectinload(db_models.CartItem.product),
            selectinload(db_models.CartItem.variant)
        )
        .where(db_models.CartItem.user_id == user.id)
    )
    items = result.scalars().all()
    grand_total = sum((item.price_at_time or 0.0) * item.quantity for item in items)
    return {"items": items, "grand_total": round(grand_total, 2)}


@router.post("/items", response_model=schemas.CartItemResponse)
async def add_item_to_cart(
    req: schemas.CartItemCreate,
    db: AsyncSession = Depends(get_db),
    user: db_models.User = Depends(get_current_user)
):
    # Verify product
    prod_res = await db.execute(
        select(db_models.Product).where(db_models.Product.id == req.product_id)
    )
    product = prod_res.scalars().first()
    if not product or product.status != "approved":
        raise HTTPException(status_code=404, detail="Product not found or unavailable")

    variant = None
    if req.variant_id:
        var_res = await db.execute(
            select(db_models.ProductVariant).where(
                db_models.ProductVariant.id == req.variant_id,
                db_models.ProductVariant.product_id == req.product_id,
                db_models.ProductVariant.is_active == True
            )
        )
        variant = var_res.scalars().first()
        if not variant:
            raise HTTPException(status_code=400, detail="Invalid variant selected")

    available_stock = variant.stock if variant else (product.available_stock or product.stock)
    if available_stock < req.quantity:
        raise HTTPException(
            status_code=400,
            detail=f"Only {available_stock} item(s) available in stock"
        )

    # Check if item already exists in user cart
    query = select(db_models.CartItem).where(
        db_models.CartItem.user_id == user.id,
        db_models.CartItem.product_id == req.product_id
    )
    if req.variant_id:
        query = query.where(db_models.CartItem.variant_id == req.variant_id)
    else:
        query = query.where(db_models.CartItem.variant_id.is_(None))

    cart_res = await db.execute(query)
    existing_item = cart_res.scalars().first()

    unit_price = (product.current_price + (variant.price_modifier if variant else 0.0))

    if existing_item:
        new_qty = existing_item.quantity + req.quantity
        if available_stock < new_qty:
            raise HTTPException(
                status_code=400,
                detail=f"Cannot add {req.quantity} more. Stock limit is {available_stock}"
            )
        existing_item.quantity = new_qty
        existing_item.price_at_time = unit_price
        db_item = existing_item
    else:
        db_item = db_models.CartItem(
            user_id=user.id,
            product_id=req.product_id,
            variant_id=req.variant_id,
            quantity=req.quantity,
            price_at_time=unit_price
        )
        db.add(db_item)

    await db.commit()
    
    # Reload item with relationships
    res = await db.execute(
        select(db_models.CartItem)
        .options(
            selectinload(db_models.CartItem.product),
            selectinload(db_models.CartItem.variant)
        )
        .where(db_models.CartItem.id == db_item.id)
    )
    return res.scalars().first()


@router.put("/items/{item_id}", response_model=schemas.CartItemResponse)
async def update_cart_item(
    item_id: int,
    quantity: int,
    db: AsyncSession = Depends(get_db),
    user: db_models.User = Depends(get_current_user)
):
    res = await db.execute(
        select(db_models.CartItem)
        .options(
            selectinload(db_models.CartItem.product),
            selectinload(db_models.CartItem.variant)
        )
        .where(db_models.CartItem.id == item_id)
    )
    citem = res.scalars().first()
    if not citem:
        raise HTTPException(status_code=404, detail="Cart item not found")
    if citem.user_id != user.id:
        raise HTTPException(status_code=403, detail="Access denied")

    if quantity <= 0:
        await db.delete(citem)
        await db.commit()
        raise HTTPException(status_code=200, detail="Item removed")

    available_stock = citem.variant.stock if citem.variant else (citem.product.available_stock or citem.product.stock)
    if available_stock < quantity:
        raise HTTPException(
            status_code=400,
            detail=f"Only {available_stock} unit(s) available"
        )

    citem.quantity = quantity
    await db.commit()
    await db.refresh(citem)
    return citem


@router.delete("/items/{item_id}")
async def delete_cart_item(
    item_id: int,
    db: AsyncSession = Depends(get_db),
    user: db_models.User = Depends(get_current_user)
):
    res = await db.execute(
        select(db_models.CartItem).where(db_models.CartItem.id == item_id)
    )
    citem = res.scalars().first()
    if not citem:
        raise HTTPException(status_code=404, detail="Cart item not found")
    if citem.user_id != user.id:
        raise HTTPException(status_code=403, detail="Access denied")

    await db.delete(citem)
    await db.commit()
    return {"status": "removed"}


# Backward compatibility endpoints
@router.post("/add")
async def add_to_cart_compat(
    req: schemas.CartItemBase,
    db: AsyncSession = Depends(get_db),
    user: db_models.User = Depends(get_current_user)
):
    item = await add_item_to_cart(req, db, user)
    await manager.broadcast({
        "type": "cart_update",
        "user_id": user.id
    })
    return item

@router.get("/{user_id}")
async def get_cart_compat(
    user_id: int,
    db: AsyncSession = Depends(get_db),
    user: db_models.User = Depends(get_current_user)
):
    return await get_my_cart(db, user)

@router.post("/update/{user_id}")
async def update_cart_by_user(
    user_id: int,
    product_id: int,
    quantity: int,
    db: AsyncSession = Depends(get_db),
    user: db_models.User = Depends(get_current_user)
):
    res = await db.execute(
        select(db_models.CartItem)
        .options(
            selectinload(db_models.CartItem.product),
            selectinload(db_models.CartItem.variant)
        )
        .where(db_models.CartItem.user_id == user.id, db_models.CartItem.product_id == product_id)
    )
    citem = res.scalars().first()
    if not citem:
        raise HTTPException(status_code=404, detail="Cart item not found")

    if quantity <= 0:
        await db.delete(citem)
        await db.commit()
        await manager.broadcast({"type": "cart_update", "user_id": user.id})
        return {"status": "removed"}

    available_stock = citem.variant.stock if citem.variant else (citem.product.available_stock or citem.product.stock)
    if available_stock < quantity:
        raise HTTPException(status_code=400, detail=f"Only {available_stock} unit(s) available")

    citem.quantity = quantity
    await db.commit()
    await db.refresh(citem)
    await manager.broadcast({"type": "cart_update", "user_id": user.id})
    return citem

@router.delete("/remove/{user_id}/{product_id}")
async def remove_cart_by_user(
    user_id: int,
    product_id: int,
    db: AsyncSession = Depends(get_db),
    user: db_models.User = Depends(get_current_user)
):
    res = await db.execute(
        select(db_models.CartItem).where(
            db_models.CartItem.user_id == user.id,
            db_models.CartItem.product_id == product_id
        )
    )
    citem = res.scalars().first()
    if citem:
        await db.delete(citem)
        await db.commit()
        await manager.broadcast({"type": "cart_update", "user_id": user.id})
    return {"status": "removed"}

@router.post("/checkout/{user_id}")
async def checkout_cart_by_user(
    user_id: int,
    address_id: Optional[int] = None,
    db: AsyncSession = Depends(get_db),
    user: db_models.User = Depends(get_current_user)
):
    from .orders import create_order_from_cart
    # If no address_id specified, find default or first user address
    if not address_id:
        addr_res = await db.execute(
            select(db_models.Address).where(db_models.Address.user_id == user.id)
        )
        addrs = addr_res.scalars().all()
        if not addrs:
            raise HTTPException(status_code=400, detail="Please add a shipping address first")
        def_addr = next((a for a in addrs if a.is_default), addrs[0])
        address_id = def_addr.id

    order_req = schemas.OrderCreateRequest(address_id=address_id)
    order = await create_order_from_cart(order_req, db, user)
    return {"status": "success", "order_id": order.id, "order_number": order.order_number}

