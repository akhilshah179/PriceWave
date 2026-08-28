from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from jose import JWTError, jwt
from passlib.context import CryptContext
from datetime import datetime, timedelta
from typing import Optional
from google.oauth2 import id_token as google_id_token
from google.auth.transport import requests as google_requests

from ..database import get_db
from ..models import db_models, schemas
from ..config import settings

GOOGLE_CLIENT_ID = "867411443425-5o6ogtrs372s0r2em881iovngt8a6ii3.apps.googleusercontent.com"
ADMIN_EMAILS = [
    "admin@fluxcart.com",
    "shingaladeep23@gmail.com",
    # Add your Google emails here to make them admins automatically:
    # "your.email@gmail.com",
]

router = APIRouter(prefix="/auth", tags=["auth"])

pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")
oauth2_scheme_optional = OAuth2PasswordBearer(tokenUrl="auth/login", auto_error=False)

def verify_password(plain_password, hashed_password):
    if not hashed_password:
        return False
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

def get_role_str(role) -> str:
    if hasattr(role, 'value'):
        return str(role.value).lower()
    return str(role).lower()

async def get_current_user(token: str = Depends(oauth2_scheme), db: AsyncSession = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Session expired or invalid credentials. Please sign in again.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
        token_data = schemas.TokenData(email=email)
    except JWTError:
        raise credentials_exception
    
    result = await db.execute(select(db_models.User).filter(db_models.User.email == token_data.email))
    user = result.scalars().first()
    if user is None:
        raise credentials_exception
    return user

async def get_optional_current_user(token: Optional[str] = Depends(oauth2_scheme_optional), db: AsyncSession = Depends(get_db)) -> Optional[db_models.User]:
    if not token:
        return None
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            return None
        result = await db.execute(select(db_models.User).filter(db_models.User.email == email))
        return result.scalars().first()
    except JWTError:
        return None

async def get_current_admin(current_user: db_models.User = Depends(get_current_user)):
    role = get_role_str(current_user.role)
    if role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access Denied. Administrator privileges required."
        )
    return current_user

@router.post("/register", response_model=schemas.UserResponse)
async def register(user: schemas.UserCreate, db: AsyncSession = Depends(get_db)):
    clean_email = user.email.strip().lower()
    result = await db.execute(select(db_models.User).filter(db_models.User.email == clean_email))
    db_user = result.scalars().first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = get_password_hash(user.password)
    assigned_role = db_models.UserRole.ADMIN if clean_email in ADMIN_EMAILS else user.role
    new_user = db_models.User(
        email=clean_email,
        name=clean_email.split('@')[0].capitalize(),
        hashed_password=hashed_password,
        role=assigned_role
    )
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)
    return new_user

@router.post("/login", response_model=schemas.Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends(), db: AsyncSession = Depends(get_db)):
    clean_email = form_data.username.strip().lower()
    result = await db.execute(select(db_models.User).filter(db_models.User.email == clean_email))
    user = result.scalars().first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Check if admin email should be promoted
    if clean_email in ADMIN_EMAILS and get_role_str(user.role) != "admin":
        user.role = db_models.UserRole.ADMIN
        await db.commit()
        await db.refresh(user)

    role_str = get_role_str(user.role)
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email, "id": user.id, "role": role_str},
        expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/google", response_model=schemas.Token)
async def google_login(request: schemas.GoogleAuthRequest, db: AsyncSession = Depends(get_db)):
    try:
        idinfo = google_id_token.verify_oauth2_token(
            request.id_token, google_requests.Request(), GOOGLE_CLIENT_ID
        )
        email = idinfo.get("email")
        name = idinfo.get("name")
        if not email:
            raise HTTPException(status_code=400, detail="Email not found in Google token")
        clean_email = email.strip().lower()
    except ValueError as e:
        raise HTTPException(status_code=400, detail="Invalid Google token or origin authorization mismatch")

    # Check if user exists
    result = await db.execute(select(db_models.User).filter(db_models.User.email == clean_email))
    user = result.scalars().first()

    if not user:
        role = db_models.UserRole.ADMIN if clean_email in ADMIN_EMAILS else db_models.UserRole.USER
        user = db_models.User(
            email=clean_email,
            name=name or clean_email.split('@')[0].capitalize(),
            hashed_password=None,
            role=role
        )
        db.add(user)
        await db.commit()
        await db.refresh(user)
    else:
        if name and not user.name:
            user.name = name
        if clean_email in ADMIN_EMAILS and get_role_str(user.role) != "admin":
            user.role = db_models.UserRole.ADMIN
        await db.commit()
        await db.refresh(user)

    role_str = get_role_str(user.role)
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email, "id": user.id, "role": role_str},
        expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}
