from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import joinedload
from typing import List
from datetime import datetime, timedelta

from ..database import get_db
from ..models import db_models, schemas
from .auth import get_current_admin

router = APIRouter(prefix="/deals", tags=["deals"])

from sqlalchemy.orm import selectinload

@router.get("/", response_model=List[schemas.DealResponse])
async def list_deals(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(db_models.Deal)
        .options(selectinload(db_models.Deal.product).selectinload(db_models.Product.variants))
        .where(db_models.Deal.is_active == True)
    )
    deals = result.scalars().all()

    # If no deals exist, generate dynamic deals from discounted products
    if not deals:
        prods_res = await db.execute(
            select(db_models.Product)
            .where(db_models.Product.current_price < db_models.Product.base_price)
            .limit(6)
        )
        products = prods_res.scalars().all()
        now = datetime.utcnow()
        end_time = now + timedelta(hours=14, minutes=30)
        new_deals = []
        for p in products:
            disc_pct = round(((p.base_price - p.current_price) / p.base_price) * 100, 1)
            deal = db_models.Deal(
                product_id=p.id,
                discount_percentage=disc_pct,
                deal_price=p.current_price,
                start_time=now,
                end_time=end_time,
                is_active=True
            )
            db.add(deal)
            new_deals.append(deal)
        await db.commit()
        
        # Re-query to load relations
        result = await db.execute(
            select(db_models.Deal)
            .options(selectinload(db_models.Deal.product).selectinload(db_models.Product.variants))
            .where(db_models.Deal.is_active == True)
        )
        deals = result.scalars().all()

    return deals

@router.post("/create")
async def create_deal(
    product_id: int,
    discount_percentage: float = 20.0,
    duration_hours: int = 24,
    db: AsyncSession = Depends(get_db),
    admin: db_models.User = Depends(get_current_admin)
):
    prod_res = await db.execute(select(db_models.Product).where(db_models.Product.id == product_id))
    product = prod_res.scalars().first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    now = datetime.utcnow()
    end_time = now + timedelta(hours=duration_hours)
    deal_price = round(product.base_price * (1 - (discount_percentage / 100)), 2)

    deal = db_models.Deal(
        product_id=product.id,
        discount_percentage=discount_percentage,
        deal_price=deal_price,
        start_time=now,
        end_time=end_time,
        is_active=True
    )
    db.add(deal)
    await db.commit()
    await db.refresh(deal)
    return deal
