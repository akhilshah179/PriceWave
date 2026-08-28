from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List

from ..database import get_db
from ..models import db_models, schemas
from .auth import get_current_user

router = APIRouter(prefix="/support", tags=["support"])

FAQS = [
    {
        "category": "Orders",
        "question": "How do I track my FluxCart order?",
        "answer": "Go to 'Orders' in your top navigation menu, select your order, and view live real-time shipment updates."
    },
    {
        "category": "Returns & Refunds",
        "question": "What is the FluxCart return policy?",
        "answer": "Items eligible for return can be returned within 30 days of delivery. Refunds are processed automatically within 3-5 business days."
    },
    {
        "category": "Payments",
        "question": "What payment methods are supported?",
        "answer": "We accept Credit/Debit Cards, UPI, Net Banking, and FluxCart Pay instant checkout."
    },
    {
        "category": "Dynamic Pricing",
        "question": "Why do product prices adjust automatically?",
        "answer": "FluxCart uses a real-time AI dynamic pricing model based on live customer demand and stock levels to guarantee competitive market rates."
    },
    {
        "category": "Selling",
        "question": "How can I start selling on FluxCart?",
        "answer": "Click 'Sell' in the top bar navigation, register your store name, and list your first product instantly."
    }
]

@router.get("/faqs")
async def get_faqs():
    return FAQS

@router.get("/tickets", response_model=List[schemas.SupportTicketResponse])
async def get_tickets(
    db: AsyncSession = Depends(get_db),
    user: db_models.User = Depends(get_current_user)
):
    result = await db.execute(
        select(db_models.SupportTicket)
        .where(db_models.SupportTicket.user_id == user.id)
        .order_by(db_models.SupportTicket.created_at.desc())
    )
    return result.scalars().all()

@router.post("/tickets", response_model=schemas.SupportTicketResponse)
async def create_ticket(
    ticket: schemas.SupportTicketCreate,
    db: AsyncSession = Depends(get_db),
    user: db_models.User = Depends(get_current_user)
):
    t = db_models.SupportTicket(
        user_id=user.id,
        subject=ticket.subject,
        category=ticket.category,
        message=ticket.message,
        status="Open"
    )
    db.add(t)
    await db.commit()
    await db.refresh(t)
    return t
