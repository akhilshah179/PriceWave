from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func
from sqlalchemy.orm import joinedload
from typing import List, Optional
import json

from ..database import get_db
from ..models import db_models, schemas
from .auth import get_current_user

router = APIRouter(prefix="/seller", tags=["seller"])

@router.post("/register", response_model=schemas.SellerProfileResponse)
async def register_seller(
    data: schemas.SellerRegister,
    db: AsyncSession = Depends(get_db),
    user: db_models.User = Depends(get_current_user)
):
    # Check if already seller profile exists
    existing = await db.execute(
        select(db_models.SellerProfile).where(db_models.SellerProfile.user_id == user.id)
    )
    profile = existing.scalars().first()
    if profile:
        profile.store_name = data.store_name
        if data.store_description:
            profile.store_description = data.store_description
    else:
        profile = db_models.SellerProfile(
            user_id=user.id,
            store_name=data.store_name,
            store_description=data.store_description,
            status="active"
        )
        db.add(profile)

    # Update user role to SELLER
    user.role = db_models.UserRole.SELLER
    await db.commit()
    await db.refresh(profile)
    return profile

@router.get("/me", response_model=schemas.SellerProfileResponse)
async def get_seller_profile(
    db: AsyncSession = Depends(get_db),
    user: db_models.User = Depends(get_current_user)
):
    result = await db.execute(
        select(db_models.SellerProfile).where(db_models.SellerProfile.user_id == user.id)
    )
    profile = result.scalars().first()
    if not profile:
        raise HTTPException(status_code=404, detail="Seller profile not found")
    return profile

@router.get("/products", response_model=List[schemas.ProductResponse])
async def get_seller_products(
    db: AsyncSession = Depends(get_db),
    user: db_models.User = Depends(get_current_user)
):
    result = await db.execute(
        select(db_models.Product).where(db_models.Product.seller_id == user.id)
    )
    return result.scalars().all()

@router.post("/products", response_model=schemas.ProductResponse)
async def create_seller_product(
    data: schemas.ProductCreate,
    db: AsyncSession = Depends(get_db),
    user: db_models.User = Depends(get_current_user)
):
    imgs = [data.image_url] if data.image_url else ["https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=400&h=300&fit=crop"]
    if data.images:
        try:
            parsed = json.loads(data.images)
            if isinstance(parsed, list):
                imgs = parsed
        except:
            pass

    product = db_models.Product(
        name=data.name,
        description=data.description,
        base_price=data.base_price,
        current_price=data.base_price,
        stock=data.stock,
        category=data.category,
        subcategory=data.subcategory,
        brand=data.brand,
        product_type=data.product_type,
        image_url=imgs[0],
        images=json.dumps(imgs),
        rating=5.0,
        review_count=1,
        seller_id=user.id,
        status="approved"
    )
    db.add(product)
    await db.commit()
    await db.refresh(product)
    return product

@router.put("/products/{product_id}")
async def update_seller_product(
    product_id: int,
    base_price: Optional[float] = None,
    stock: Optional[int] = None,
    db: AsyncSession = Depends(get_db),
    user: db_models.User = Depends(get_current_user)
):
    result = await db.execute(select(db_models.Product).where(db_models.Product.id == product_id))
    product = result.scalars().first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    if product.seller_id != user.id and user.role != db_models.UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Not authorized to edit this product")

    if base_price is not None:
        product.base_price = base_price
        product.current_price = base_price
    if stock is not None:
        product.stock = stock

    await db.commit()
    return {"status": "updated", "product_id": product.id, "base_price": product.base_price, "stock": product.stock}

@router.get("/analytics")
async def get_seller_analytics(
    db: AsyncSession = Depends(get_db),
    user: db_models.User = Depends(get_current_user)
):
    # Fetch all products listed by seller
    p_res = await db.execute(select(db_models.Product.id).where(db_models.Product.seller_id == user.id))
    product_ids = p_res.scalars().all()

    if not product_ids:
        return {
            "total_sales": 0.0,
            "orders_count": 0,
            "products_count": 0,
            "total_units": 0,
            "top_products": []
        }

    # Query order items matching seller's products
    items_res = await db.execute(
        select(db_models.OrderItem)
        .options(joinedload(db_models.OrderItem.product))
        .where(db_models.OrderItem.product_id.in_(product_ids))
    )
    items = items_res.scalars().all()

    total_sales = sum(item.quantity * item.price_at_time for item in items)
    total_units = sum(item.quantity for item in items)

    return {
        "total_sales": round(total_sales, 2),
        "orders_count": len(items),
        "products_count": len(product_ids),
        "total_units": total_units,
        "top_products": [
            {
                "product_id": item.product_id,
                "name": item.product.name if item.product else f"Product #{item.product_id}",
                "units_sold": item.quantity,
                "revenue": round(item.quantity * item.price_at_time, 2)
            }
            for item in items[:5]
        ]
    }
