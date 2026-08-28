from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Enum as SQLEnum, Boolean, Text
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from ..database import Base

class UserRole(str, enum.Enum):
    ADMIN = "admin"
    USER = "user"
    SELLER = "seller"

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    name = Column(String, nullable=True)
    hashed_password = Column(String)
    role = Column(SQLEnum(UserRole), default=UserRole.USER)
    created_at = Column(DateTime, default=datetime.utcnow)

class Category(Base):
    __tablename__ = "categories"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    slug = Column(String, unique=True, index=True)
    description = Column(String, nullable=True)
    parent_id = Column(Integer, ForeignKey("categories.id"), nullable=True)
    image_url = Column(String, nullable=True)

    parent = relationship("Category", remote_side=[id], backref="subcategories")

class Product(Base):
    __tablename__ = "products"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    description = Column(String)
    base_price = Column(Float)
    current_price = Column(Float)
    stock = Column(Integer, default=100)
    available_stock = Column(Integer, default=100)
    reserved_stock = Column(Integer, default=0)
    sold_stock = Column(Integer, default=0)
    returned_stock = Column(Integer, default=0)
    category = Column(String, index=True)
    subcategory = Column(String, nullable=True, index=True)
    brand = Column(String, nullable=True, index=True)
    product_type = Column(String, nullable=True)
    image_url = Column(String)
    images = Column(Text, nullable=True)  # JSON formatted array of URLs
    specifications = Column(Text, nullable=True)  # JSON formatted dict of specs
    rating = Column(Float, default=4.5)
    review_count = Column(Integer, default=12)
    seller_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    status = Column(String, default="approved")  # approved, pending, rejected
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    seller = relationship("User", foreign_keys=[seller_id])
    variants = relationship("ProductVariant", back_populates="product", cascade="all, delete-orphan", lazy="selectin")

class ProductVariant(Base):
    __tablename__ = "product_variants"
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"))
    sku = Column(String, unique=True, index=True)
    name = Column(String)  # e.g., "16GB RAM / 512GB SSD"
    attributes = Column(Text, nullable=True)  # JSON dict e.g. {"ram": "16GB", "storage": "512GB"}
    price_modifier = Column(Float, default=0.0)
    base_price = Column(Float)
    current_price = Column(Float)
    stock = Column(Integer, default=50)
    reserved_stock = Column(Integer, default=0)
    sold_stock = Column(Integer, default=0)
    images = Column(Text, nullable=True)  # JSON array of URLs
    is_active = Column(Boolean, default=True)

    product = relationship("Product", back_populates="variants")

class EventType(str, enum.Enum):
    CLICK = "click"
    VIEW = "view"
    ADD_TO_CART = "add_to_cart"
    PURCHASE = "purchase"

class Event(Base):
    __tablename__ = "events"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    event_type = Column(SQLEnum(EventType))
    timestamp = Column(DateTime, default=datetime.utcnow)

class OrderStatus(str, enum.Enum):
    PROCESSING = "processing"
    SHIPPED = "shipped"
    OUT_FOR_DELIVERY = "out_for_delivery"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"

class Address(Base):
    __tablename__ = "addresses"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    name = Column(String)
    phone = Column(String)
    address_line = Column(String)
    address_line_2 = Column(String, nullable=True)
    city = Column(String)
    state = Column(String)
    pincode = Column(String)
    country = Column(String, default="United States")
    address_type = Column(String, default="Home")  # Home, Work, Other
    is_default = Column(Boolean, default=False)

class Wishlist(Base):
    __tablename__ = "wishlists"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    added_at = Column(DateTime, default=datetime.utcnow)

    product = relationship("Product")

class CartItem(Base):
    __tablename__ = "cart_items"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    variant_id = Column(Integer, ForeignKey("product_variants.id"), nullable=True)
    quantity = Column(Integer, default=1)
    price_at_time = Column(Float)

    product = relationship("Product")
    variant = relationship("ProductVariant")

class Order(Base):
    __tablename__ = "orders"
    id = Column(Integer, primary_key=True, index=True)
    order_number = Column(String, unique=True, index=True, nullable=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    seller_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    total_amount = Column(Float, default=0.0)
    delivery_charges = Column(Float, default=0.0)
    order_status = Column(String, default="PLACED")  # PLACED, PROCESSING, SHIPPED, DELIVERED, CANCELLED
    payment_status = Column(String, default="PENDING")  # PENDING, PAID, FAILED
    status = Column(SQLEnum(OrderStatus), default=OrderStatus.PROCESSING)
    delivery_address = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    items = relationship("OrderItem", back_populates="order")

class OrderItem(Base):
    __tablename__ = "order_items"
    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    variant_id = Column(Integer, ForeignKey("product_variants.id"), nullable=True)
    seller_id = Column(Integer, nullable=True)
    quantity = Column(Integer, default=1)
    price_at_time = Column(Float)

    order = relationship("Order", back_populates="items")
    product = relationship("Product")
    variant = relationship("ProductVariant")

class Deal(Base):
    __tablename__ = "deals"
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"))
    discount_percentage = Column(Float, default=15.0)
    deal_price = Column(Float)
    start_time = Column(DateTime, default=datetime.utcnow)
    end_time = Column(DateTime)
    is_active = Column(Boolean, default=True)

    product = relationship("Product")

class SellerProfile(Base):
    __tablename__ = "seller_profiles"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    store_name = Column(String, index=True)
    store_description = Column(String, nullable=True)
    status = Column(String, default="active")
    rating = Column(Float, default=4.8)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User")

class Review(Base):
    __tablename__ = "reviews"
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"))
    user_id = Column(Integer, ForeignKey("users.id"))
    rating = Column(Integer)
    title = Column(String, nullable=True)
    comment = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User")
    product = relationship("Product")

class RecentlyViewed(Base):
    __tablename__ = "recently_viewed"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    viewed_at = Column(DateTime, default=datetime.utcnow)

    product = relationship("Product")

class SupportTicket(Base):
    __tablename__ = "support_tickets"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    subject = Column(String)
    category = Column(String)
    message = Column(Text)
    status = Column(String, default="Open")
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User")


