
from fastapi import Depends,FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm

from sqlalchemy import select
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

import models
import schemas
from auth import create_access_token, get_current_user, hash_password, verify_password
from database import Base, SessionLocal, engine, get_db

#create missing tables
Base.metadata.create_all(engine)

# --- Create the app ---
# backend object. Everything (routes, settings) gets attached to it.
# When you run `fastapi dev main.py`, FastAPI looks for this variable called `app`.
app = FastAPI()

# --- CORS setup ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # only our React dev server may call us
    allow_methods=["*"],                      # allow GET, POST, PUT, DELETE, etc.
    allow_headers=["*"],                     
)

#Routes
@app.get("/api/health")
def health():
    return {"status": "ok"}

# --- Auth ---
@app.post("/api/auth/register", status_code=201)
def register(data: schemas.UserCreate, db: Session = Depends(get_db)) -> schemas.UserOut:
    # store the email in lowercase or uppercase and they are the same account
    user = models.User(email=data.email.lower(), password_hash=hash_password(data.password))
    
    db.add(user)        
    try:
        db.commit()    # save: PostgreSQL assigns the id here
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="An account with this email already exists")
    db.refresh(user)    
    return user         #return the user id and email

# Login is the username:email address + password
@app.post("/api/auth/login")
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)) -> schemas.Token:
    user = db.scalar(select(models.User).where(models.User.email == form.username.lower()))

    if user is None or not verify_password(form.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return schemas.Token(access_token=create_access_token(user.id))

# Who am I? Handy for the frontend after a page refresh
@app.get("/api/auth/me")
def me(current_user: models.User = Depends(get_current_user)) -> schemas.UserOut:
    return current_user

# --- Modules: every route needs a logged-in user ---
def find_module(db: Session, module_id: int, user_id: int) -> models.Module:
    mod = db.get(models.Module, module_id)

    if mod is None or mod.user_id != user_id:
        raise HTTPException(status_code=404, detail="Module not found")
    return mod


@app.get("/api/modules")
def list_modules(
    semester: int | None = None, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
) -> list[schemas.ModuleOut]:
    #query = select(models.Module).where(models.Module.user_id == current_user.id)
    if semester is not None:
        query = query.where(models.Module.semester == semester)
    return db.scalars(query.order_by(models.Module.code)).all()

@app.get("/api/modules/{module_id}")
def get_module(
    module_id:int, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
) -> schemas.ModuleOut:
    return find_module(db, module_id, current_user.id)

@app.post("/api/modules", status_code=201)
def create_module(
    data: schemas.ModuleCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
) -> schemas.ModuleOut:
    mod = models.Module(user_id=current_user.id, **data.model_dump())
    db.add(mod)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="You already have a module with this code")
    db.refresh(mod)
    return mod

@app.patch("/api/modules/{module_id}")
def update_module(
    module_id: int, 
    data: schemas.ModuleUpdate, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
) -> schemas.ModuleOut:
    mod = find_module(db, module_id, current_user.id)
    mod.exam_date = data.exam_date
    db.commit()
    db.refresh(mod)
    return mod

@app.delete("/api/modules/{module_id}", status_code=204)
def delete_module(
    module_id: int, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
) -> None:
    mod = find_module(db, module_id, current_user.id)
    db.delete(mod)
    db.commit()
