from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from .db_models import UserRole, EventType, OrderStatus

class UserBase(BaseModel):
    email: EmailStr

class UserCreate(UserBase):
    password: str
    role: UserRole = UserRole.USER

class UserResponse(UserBase):
    id: int
    name: Optional[str] = None
    role: UserRole
    created_at: datetime
    class Config:
        from_attributes = True

class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[UserRole] = None

class CategoryBase(BaseModel):
    name: str
    slug: Optional[str] = None
    description: Optional[str] = None
    parent_id: Optional[int] = None
    image_url: Optional[str] = None

class CategoryResponse(CategoryBase):
    id: int
    subcategories: Optional[List['CategoryResponse']] = []
    class Config:
        from_attributes = True

# ── Product Variant Schemas ──
class ProductVariantBase(BaseModel):
    sku: str
    name: str
    attributes: Optional[str] = None  # JSON string
    price_modifier: Optional[float] = 0.0
    base_price: float
    current_price: float
    stock: int
    reserved_stock: Optional[int] = 0
    sold_stock: Optional[int] = 0
    images: Optional[str] = None  # JSON list
    is_active: Optional[bool] = True

class ProductVariantCreate(ProductVariantBase):
    product_id: int

class ProductVariantResponse(ProductVariantBase):
    id: int
    product_id: int
    class Config:
        from_attributes = True

class ProductBase(BaseModel):
    name: str
    description: str
    base_price: float
    current_price: float
    stock: int
    available_stock: Optional[int] = 100
    reserved_stock: Optional[int] = 0
    sold_stock: Optional[int] = 0
    returned_stock: Optional[int] = 0
    category: str
    subcategory: Optional[str] = None
    brand: Optional[str] = None
    product_type: Optional[str] = None
    image_url: Optional[str] = None
    images: Optional[str] = None
    specifications: Optional[str] = None  # JSON formatted dict string
    rating: Optional[float] = 4.5
    review_count: Optional[int] = 12
    seller_id: Optional[int] = None
    status: Optional[str] = "approved"

class ProductCreate(BaseModel):
    name: str
    description: str
    base_price: float
    stock: int
    category: str
    subcategory: Optional[str] = None
    brand: Optional[str] = None
    product_type: Optional[str] = None
    image_url: Optional[str] = None
    images: Optional[str] = None
    specifications: Optional[str] = None

class ProductResponse(ProductBase):
    id: int
    variants: Optional[List[ProductVariantResponse]] = []
    class Config:
        from_attributes = True

class EventBase(BaseModel):
    product_id: int
    event_type: EventType

class EventResponse(EventBase):
    id: int
    user_id: int
    timestamp: datetime
    class Config:
        from_attributes = True

class CartItemBase(BaseModel):
    product_id: int
    variant_id: Optional[int] = None
    quantity: int

class CartItemCreate(CartItemBase):
    pass

class CartItemResponse(CartItemBase):
    id: int
    product: ProductResponse
    variant: Optional[ProductVariantResponse] = None
    price_at_time: float
    class Config:
        from_attributes = True

class CartResponse(BaseModel):
    items: List[CartItemResponse]
    grand_total: float

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

# ── Deal schemas ──
class DealResponse(BaseModel):
    id: int
    product_id: int
    discount_percentage: float
    deal_price: float
    start_time: datetime
    end_time: datetime
    is_active: bool
    product: Optional[ProductResponse] = None
    class Config:
        from_attributes = True

# ── Seller schemas ──
class SellerRegister(BaseModel):
    store_name: str
    store_description: Optional[str] = None

class SellerProfileResponse(BaseModel):
    id: int
    user_id: int
    store_name: str
    store_description: Optional[str] = None
    status: str
    rating: float
    created_at: datetime
    class Config:
        from_attributes = True

# ── Review schemas ──
class ReviewCreate(BaseModel):
    product_id: int
    rating: int
    title: Optional[str] = None
    comment: Optional[str] = None

class ReviewResponse(BaseModel):
    id: int
    product_id: int
    user_id: int
    rating: int
    title: Optional[str] = None
    comment: Optional[str] = None
    created_at: datetime
    user_name: Optional[str] = None
    class Config:
        from_attributes = True

# ── Support schemas ──
class SupportTicketCreate(BaseModel):
    subject: str
    category: str
    message: str

class SupportTicketResponse(BaseModel):
    id: int
    user_id: int
    subject: str
    category: str
    message: str
    status: str
    created_at: datetime
    class Config:
        from_attributes = True

# ── Address schemas ──

class AddressBase(BaseModel):
    name: str
    phone: str
    address_line: str
    address_line_2: Optional[str] = None
    city: str
    state: str
    pincode: str
    country: Optional[str] = "United States"
    address_type: Optional[str] = "Home"
    is_default: bool = False

class AddressCreate(AddressBase):
    pass

class AddressUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    address_line: Optional[str] = None
    address_line_2: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    country: Optional[str] = None
    address_type: Optional[str] = None
    is_default: Optional[bool] = None

class AddressResponse(AddressBase):
    id: int
    user_id: int
    class Config:
        from_attributes = True

# ── Order schemas ──

class OrderBuyNowRequest(BaseModel):
    product_id: int
    variant_id: Optional[int] = None
    quantity: int = 1
    address_id: int

class OrderCreateRequest(BaseModel):
    address_id: int

class OrderItemResponse(BaseModel):
    id: int
    product_id: int
    variant_id: Optional[int] = None
    quantity: int
    price_at_time: float
    product: Optional[ProductResponse] = None
    variant: Optional[ProductVariantResponse] = None
    class Config:
        from_attributes = True

class OrderResponse(BaseModel):
    id: int
    order_number: Optional[str] = None
    user_id: int
    seller_id: Optional[int] = None
    total_amount: float
    delivery_charges: float = 0.0
    order_status: str
    payment_status: str
    delivery_address: Optional[str] = None
    created_at: datetime
    items: List[OrderItemResponse] = []
    class Config:
        from_attributes = True

# ── Wishlist schemas ──

class WishlistAdd(BaseModel):
    user_id: int
    product_id: int

class WishlistRemove(BaseModel):
    user_id: int
    product_id: int

class GoogleAuthRequest(BaseModel):
    id_token: str


