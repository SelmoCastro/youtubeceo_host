from fastapi import APIRouter, Depends, HTTPException, status, Response, Request
from pydantic import BaseModel, EmailStr
from typing import Optional
import auth_utils
import db
import datetime

router = APIRouter()

# --- Models ---
class UserRegister(BaseModel):
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class UserOut(BaseModel):
    id: str
    email: str
    role: str

# --- Routes ---

@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(user: UserRegister):
    # 1. Check if user exists
    existing = db.get_user_by_email(user.email)
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # 2. Hash Password
    hashed_pwd = auth_utils.get_password_hash(user.password)
    
    # 3. Create User
    user_id = db.create_user(user.email, hashed_pwd)
    if not user_id:
        raise HTTPException(status_code=500, detail="Failed to create user")
        
    return {"status": "success", "msg": "User created manually"}

@router.post("/login", response_model=Token)
def login(user: UserLogin, response: Response):
    # 1. Identify User
    db_user = db.get_user_by_email(user.email)
    if not db_user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # 2. Verify Password
    if not auth_utils.verify_password(user.password, db_user['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # 3. Generate Tokens
    access_token_expires = datetime.timedelta(minutes=auth_utils.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth_utils.create_access_token(
        data={"sub": db_user['email'], "id": db_user['id'], "role": db_user['role']},
        expires_delta=access_token_expires
    )
    
    refresh_token = auth_utils.create_refresh_token(
        data={"sub": db_user['email'], "id": db_user['id']}
    )
    
    # 4. Store Refresh Token in DB (Audit + Revocation)
    # Ideally store hash of refresh token
    expires_at = datetime.datetime.utcnow() + datetime.timedelta(days=7)
    db.save_refresh_token(db_user['id'], refresh_token, expires_at)
    
    # 5. Set HTTPOnly Cookie
    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        secure=False, # Set True in Prod with startswith(https)
        samesite="lax",
        max_age=7 * 24 * 60 * 60
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/me", response_model=UserOut)
def read_users_me(request: Request):
    # This assumes Middleware or Dependency injection logic which validates the token.
    # For now, let's just decode the header manually here for the MVP endpoint.
    auth_header = request.headers.get('Authorization')
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    token = auth_header.split(" ")[1]
    payload = auth_utils.decode_token(token)
    if not payload:
         raise HTTPException(status_code=401, detail="Invalid token")
         
    return {"id": payload['id'], "email": payload['sub'], "role": payload['role']}

@router.post("/logout")
def logout(response: Response):
    response.delete_cookie("refresh_token")
    return {"msg": "Logged out"}
