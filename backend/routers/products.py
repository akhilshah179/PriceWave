from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func
from typing import List, Optional
import redis.asyncio as redis

from ..database import get_db
from ..models import db_models, schemas
from ..config import settings
from .auth import get_current_user, get_optional_current_user
from ..services.websocket_manager import manager

router = APIRouter(prefix="/products", tags=["products"])
redis_client = redis.from_url(settings.REDIS_URL, decode_responses=True)

@router.get("/", response_model=List[schemas.ProductResponse])
async def list_products(
    category: Optional[str] = None,
    subcategory: Optional[str] = None,
    brand: Optional[str] = None,
    search: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    sort: Optional[str] = None,
    limit: int = 100,
    db: AsyncSession = Depends(get_db)
):
    query = (
        select(db_models.Product)
        .options(selectinload(db_models.Product.variants))
        .where(db_models.Product.status == "approved")
    )
    if category:
        query = query.filter(db_models.Product.category.ilike(category))
    if subcategory:
        query = query.filter(db_models.Product.subcategory.ilike(subcategory))
    if brand:
        query = query.filter(db_models.Product.brand.ilike(brand))
    if search:
        query = query.filter(
            (db_models.Product.name.ilike(f"%{search}%")) |
            (db_models.Product.brand.ilike(f"%{search}%")) |
            (db_models.Product.category.ilike(f"%{search}%")) |
            (db_models.Product.subcategory.ilike(f"%{search}%"))
        )
    if min_price is not None:
        query = query.filter(db_models.Product.current_price >= min_price)
    if max_price is not None:
        query = query.filter(db_models.Product.current_price <= max_price)

    if sort == "price_asc":
        query = query.order_by(db_models.Product.current_price.asc())
    elif sort == "price_desc":
        query = query.order_by(db_models.Product.current_price.desc())
    elif sort == "rating":
        query = query.order_by(db_models.Product.rating.desc())
    elif sort == "popularity":
        event_count = (
            select(
                db_models.Event.product_id,
                func.count(db_models.Event.id).label("event_count")
            )
            .group_by(db_models.Event.product_id)
            .subquery()
        )
        query = (
            query
            .outerjoin(event_count, db_models.Product.id == event_count.c.product_id)
            .order_by(func.coalesce(event_count.c.event_count, 0).desc())
        )

    result = await db.execute(query.limit(limit))
    return result.scalars().all()

@router.get("/categories")
async def get_categories(db: AsyncSession = Depends(get_db)):
    # Dynamically extract all distinct categories and subcategories from DB products & categories table
    cat_result = await db.execute(select(db_models.Category))
    categories_db = cat_result.scalars().all()

    # Also aggregate from products to handle newly added product categories automatically
    prod_cats = await db.execute(
        select(db_models.Product.category, db_models.Product.subcategory)
        .where(db_models.Product.status == "approved")
        .distinct()
    )
    
    cat_map = {}
    for c in categories_db:
        cat_map[c.name] = {
            "id": c.id,
            "name": c.name,
            "slug": c.slug,
            "description": c.description,
            "image_url": c.image_url,
            "subcategories": []
        }

    for row in prod_cats.all():
        c_name, sub_name = row
        if c_name and c_name not in cat_map:
            cat_map[c_name] = {
                "id": len(cat_map) + 1,
                "name": c_name,
                "slug": c_name.lower().replace(" ", "-"),
                "description": f"Browse top {c_name} products",
                "image_url": None,
                "subcategories": []
            }
        if sub_name and c_name in cat_map:
            if sub_name not in cat_map[c_name]["subcategories"]:
                cat_map[c_name]["subcategories"].append(sub_name)

    return list(cat_map.values())

categories_router = APIRouter(prefix="/categories", tags=["categories"])

@categories_router.get("/")
async def list_categories_root(db: AsyncSession = Depends(get_db)):
    return await get_categories(db)

@categories_router.get("/{category_id}/products")
async def get_products_by_category_id(
    category_id: int,
    db: AsyncSession = Depends(get_db)
):
    cat_res = await db.execute(select(db_models.Category).where(db_models.Category.id == category_id))
    cat = cat_res.scalars().first()
    if cat:
        cat_name = cat.name
    else:
        # Fallback if category_id refers to synthetic ID
        cat_name = str(category_id)
    
    query = (
        select(db_models.Product)
        .where(
            (db_models.Product.category.ilike(cat_name)) |
            (db_models.Product.subcategory.ilike(cat_name))
        )
        .where(db_models.Product.status == "approved")
    )
    result = await db.execute(query)
    return result.scalars().all()

@router.get("/suggestions")
async def product_suggestions(
    q: str = "",
    limit: int = 6,
    db: AsyncSession = Depends(get_db)
):
    if not q or len(q) < 2:
        return []
    query = (
        select(db_models.Product.id, db_models.Product.name, db_models.Product.category)
        .filter(
            (db_models.Product.name.ilike(f"%{q}%")) |
            (db_models.Product.brand.ilike(f"%{q}%")) |
            (db_models.Product.category.ilike(f"%{q}%"))
        )
        .limit(limit)
    )
    result = await db.execute(query)
    return [{"id": row.id, "name": row.name, "category": row.category} for row in result.all()]

from sqlalchemy.orm import selectinload

@router.get("/{product_id}/variants", response_model=List[schemas.ProductVariantResponse])
async def get_product_variants(
    product_id: int,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(db_models.ProductVariant)
        .where(db_models.ProductVariant.product_id == product_id)
        .where(db_models.ProductVariant.is_active == True)
    )
    return result.scalars().all()

@router.get("/{product_id}", response_model=schemas.ProductResponse)
async def get_product(
    product_id: int,
    db: AsyncSession = Depends(get_db),
    user: Optional[db_models.User] = Depends(get_optional_current_user)
):
    result = await db.execute(
        select(db_models.Product)
        .options(selectinload(db_models.Product.variants))
        .filter(db_models.Product.id == product_id)
    )
    product = result.scalars().first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    # 1. Increment Redis view count for dynamic pricing engine
    try:
        await redis_client.incr(f"product:{product_id}:views")
    except Exception:
        pass

    # 2. Record Event & Recently Viewed
    if user:
        new_event = db_models.Event(
            user_id=user.id,
            product_id=product_id,
            event_type=db_models.EventType.VIEW
        )
        db.add(new_event)

        # Log recently viewed in DB
        rv = db_models.RecentlyViewed(user_id=user.id, product_id=product_id)
        db.add(rv)
        await db.commit()

        # Cache in Redis user recently viewed list
        try:
            await redis_client.lpush(f"user:{user.id}:recently_viewed", product_id)
            await redis_client.ltrim(f"user:{user.id}:recently_viewed", 0, 19)
        except Exception:
            pass

    return product

@router.post("/{product_id}/click")
async def record_click(
    product_id: int,
    db: AsyncSession = Depends(get_db),
    user: db_models.User = Depends(get_current_user)
):
    # 1. Increment Redis click count
    await redis_client.incr(f"product:{product_id}:clicks")

    # 2. Record Event
    new_event = db_models.Event(
        user_id=user.id,
        product_id=product_id,
        event_type=db_models.EventType.CLICK
    )
    db.add(new_event)
    await db.commit()

    # Broadcast click event for real-time dashboard updates
    clicks = await redis_client.get(f"product:{product_id}:clicks") or 0
    await manager.broadcast({
        "type": "product_click",
        "product_id": product_id,
        "clicks": int(clicks),
    })

    return {"status": "success"}

@router.get("/{product_id}/reviews", response_model=List[schemas.ReviewResponse])
async def get_reviews(
    product_id: int,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(db_models.Review)
        .where(db_models.Review.product_id == product_id)
        .order_by(db_models.Review.created_at.desc())
    )
    reviews = result.scalars().all()
    output = []
    for r in reviews:
        user_res = await db.execute(select(db_models.User).where(db_models.User.id == r.user_id))
        u = user_res.scalars().first()
        output.append({
            "id": r.id,
            "product_id": r.product_id,
            "user_id": r.user_id,
            "rating": r.rating,
            "title": r.title,
            "comment": r.comment,
            "created_at": r.created_at,
            "user_name": u.name if u and u.name else (u.email.split('@')[0] if u else "Verified Buyer")
        })
    return output

@router.post("/{product_id}/reviews")
async def create_review(
    product_id: int,
    rev: schemas.ReviewCreate,
    db: AsyncSession = Depends(get_db),
    user: db_models.User = Depends(get_current_user)
):
    review = db_models.Review(
        product_id=product_id,
        user_id=user.id,
        rating=rev.rating,
        title=rev.title,
        comment=rev.comment
    )
    db.add(review)
    
    # Recalculate average product rating & count
    all_revs = await db.execute(select(db_models.Review).where(db_models.Review.product_id == product_id))
    rev_list = all_revs.scalars().all()
    total_ratings = [r.rating for r in rev_list] + [rev.rating]
    
    prod_res = await db.execute(select(db_models.Product).where(db_models.Product.id == product_id))
    product = prod_res.scalars().first()
    if product:
        product.rating = round(sum(total_ratings) / len(total_ratings), 1)
        product.review_count = len(total_ratings)

    await db.commit()
    return {"status": "success", "rating": product.rating if product else rev.rating}

