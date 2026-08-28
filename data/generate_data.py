import asyncio
import random
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from passlib.context import CryptContext
from datetime import datetime, timedelta, timezone

# Import models
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.database import AsyncSessionLocal, engine, Base
from backend.models import db_models

pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")

CATEGORIES = ["Electronics", "Clothing", "Home & Garden", "Beauty", "Sports", "Books", "Toys"]
PRODUCT_TEMPLATES = {
    "Electronics": ["Smartphone", "Laptop", "Headphones", "Smartwatch", "Camera", "Tablet"],
    "Clothing": ["T-Shirt", "Jeans", "Jacket", "Dress", "Sneakers", "Hat"],
    "Home & Garden": ["Coffee Maker", "Vase", "Desk Lamp", "Cushion", "Rug", "Garden Tools"],
    "Beauty": ["Lipstick", "Moisturizer", "Perfume", "Shampoo", "Face Mask", "Mascara"],
    "Sports": ["Yoga Mat", "Dumbbells", "Running Shoes", "Water Bottle", "Backpack", "Tent"],
    "Books": ["Mystery Novel", "Sci-Fi Epic", "Cookbook", "Biography", "History Book", "Philosophy"],
    "Toys": ["Building Blocks", "Puzzle", "Action Figure", "Doll", "Board Game", "RC Car"]
}

CATEGORY_IMAGES = {
    "Electronics": [
        "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&h=400&fit=crop",
        "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=500&h=400&fit=crop",
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=400&fit=crop",
        "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500&h=400&fit=crop",
        "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500&h=400&fit=crop"
    ],
    "Clothing": [
        "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500&h=400&fit=crop",
        "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=500&h=400&fit=crop",
        "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=500&h=400&fit=crop"
    ],
    "Home & Garden": [
        "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=500&h=400&fit=crop",
        "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=500&h=400&fit=crop",
        "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=500&h=400&fit=crop"
    ],
    "Beauty": [
        "https://images.unsplash.com/photo-1586495777744-4e6232bf2223?w=500&h=400&fit=crop",
        "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=500&h=400&fit=crop"
    ],
    "Sports": [
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&h=400&fit=crop",
        "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=500&h=400&fit=crop"
    ],
    "Books": [
        "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500&h=400&fit=crop",
        "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=500&h=400&fit=crop"
    ],
    "Toys": [
        "https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=500&h=400&fit=crop",
        "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=500&h=400&fit=crop"
    ]
}

async def generate_data():
    async with AsyncSessionLocal() as db:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        
        # 1. Create Admin
        admin_email = "admin@fluxcart.com"
        result = await db.execute(select(db_models.User).filter(db_models.User.email == admin_email))
        if not result.scalars().first():
            admin = db_models.User(
                email=admin_email,
                hashed_password=pwd_context.hash("admin123"),
                role=db_models.UserRole.ADMIN
            )
            db.add(admin)
            print("Created Admin User: admin@fluxcart.com / admin123")

        # 2. Create Users (Reduced for simplicity)
        print("Generating 50 users...")
        for i in range(50):
            email = f"user{i}@example.com"
            result = await db.execute(select(db_models.User).filter(db_models.User.email == email))
            if not result.scalars().first():
                user = db_models.User(
                    email=email,
                    hashed_password=pwd_context.hash("password123"),
                    role=db_models.UserRole.USER
                )
                db.add(user)
        await db.commit()

        # 3. Create Products
        print("Generating 100 products...")
        products = []
        for i in range(100):
            category = random.choice(CATEGORIES)
            template = random.choice(PRODUCT_TEMPLATES[category])
            base_price = round(random.uniform(10.0, 1000.0), 2)
            cat_imgs = CATEGORY_IMAGES.get(category, CATEGORY_IMAGES["Electronics"])
            img_url = random.choice(cat_imgs)
            
            product = db_models.Product(
                name=f"{template} {i}",
                description=f"High-quality {template} in {category} category.",
                base_price=base_price,
                current_price=base_price,
                stock=random.randint(50, 500),
                category=category,
                image_url=img_url
            )
            db.add(product)
            products.append(product)
            if i % 100 == 0:
                await db.commit()
        await db.commit()

        # 4. Generate Events
        print("Generating mock events...")
        # Get users and products to link events
        users_result = await db.execute(select(db_models.User).limit(50))
        users = users_result.scalars().all()
        
        for _ in range(500):
            user = random.choice(users)
            product = random.choice(products)
            event_type = random.choice(list(db_models.EventType))
            event = db_models.Event(
                user_id=user.id,
                product_id=product.id,
                event_type=event_type,
                timestamp=datetime.now(timezone.utc) - timedelta(days=random.randint(0, 7))
            )
            db.add(event)
        
        await db.commit()
        print("Data generation complete!")

if __name__ == "__main__":
    asyncio.run(generate_data())
