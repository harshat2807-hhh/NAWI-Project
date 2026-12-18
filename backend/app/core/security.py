from datetime import datetime, timedelta, timezone
from jose import jwt, JWTError
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from .config import settings
from .database import get_db

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
bearer = HTTPBearer(auto_error=False)

def hash_password(password: str): return pwd_context.hash(password)
def verify_password(password: str, hashed: str):
    try: return pwd_context.verify(password, hashed)
    except Exception: return False

def create_token(subject: str, role: str):
    payload={"sub":subject,"role":role,"exp":datetime.now(timezone.utc)+timedelta(minutes=settings.jwt_expire_minutes)}
    return jwt.encode(payload,settings.jwt_secret,algorithm=settings.jwt_algorithm)

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(bearer), db: Session=Depends(get_db)):
    if credentials and credentials.credentials:
        try:
            payload=jwt.decode(credentials.credentials,settings.jwt_secret,algorithms=[settings.jwt_algorithm])
            return {"email":payload.get("sub"),"role":payload.get("role")}
        except JWTError:
            raise HTTPException(status_code=401,detail="Invalid or expired token")
    raise HTTPException(status_code=401,detail="Authentication required")

def require_role(*roles):
    def guard(user=Depends(get_current_user)):
        if user["role"] not in roles:
            raise HTTPException(status_code=403,detail="Insufficient role permissions")
        return user
    return guard
