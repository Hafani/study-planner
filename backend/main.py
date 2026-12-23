from contextlib import asynccontextmanager

#FastAPI is framework that turns python functions to web endpoints
from fastapi import Depends,FastAPI, HTTPException
#CORS Middle ware lets a web page from another address call this API
from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy import select
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

import models
import schemas
from database import Base, SessionLocal, engine, get_db

# Until login exists (Week 5), everything belongs to user 1
CURRENT_USER_ID = 1

#runs when server starts and when it ends
@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(engine)              # create tables that don't exist yet
    with SessionLocal() as db:
        if db.get(models.User, CURRENT_USER_ID) is None:
            db.add(models.User(email="me@example.com"))   # first user gets id 1
            db.commit()
    yield

# --- Create the app ---
# backend object. Everything (routes, settings) gets attached to it.
# When you run `fastapi dev main.py`, FastAPI looks for this variable called `app`.
app = FastAPI(lifespan=lifespan)

# --- CORS setup ---
# Browsers block a page on one address (localhost:5173, your React app)
# from calling a server on a different address (localhost:8000, this API)
# unless the server says it's allowed. This middleware says it's allowed.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # only our React dev server may call us
    allow_methods=["*"],                      # allow GET, POST, PUT, DELETE, etc.
    allow_headers=["*"],                      # allow any request headers (we'll need this for login tokens later)
)

#Routes
def find_module(db: Session, module_id: int) -> models.Module:
    mod = db.get(models.Module, module_id)

    if mod is None or mod.user_id != CURRENT_USER_ID:
        raise HTTPException(status_code=404, detail="Module not found")
    return mod

@app.get("/api/health")
def health():
    return {"status": "ok"}

@app.get("/api/modules")
def list_modules(semester: int | None = None, db: Session = Depends(get_db)) -> list[schemas.ModuleOut]:
    query = select(models.Module).where(models.Module.user_id == CURRENT_USER_ID)
    if semester is not None:
        query = query.where(models.Module.semester == semester)
    return db.scalars(query.order_by(models.Module.code)).all()

@app.get("/api/modules/{module_id}")
def get_module(module_id:int, db: Session = Depends(get_db)) -> schemas.ModuleOut:
    return find_module(db, module_id)

@app.post("/api/modules", status_code=201)
def create_module(data: schemas.ModuleCreate, db: Session = Depends(get_db)) -> schemas.ModuleOut:
    mod = models.Module(user_id=CURRENT_USER_ID, **data.model_dump())
    db.add(mod)        # stage the new row
    try:
        db.commit()    # save: PostgreSQL assigns the id here
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="You already have a module with this code")

    db.refresh(mod)    # reload it so mod.id has the new value
    return mod


@app.delete("/api/modules/{module_id}", status_code=204)
def delete_module(module_id: int, db: Session = Depends(get_db)) -> None:
    mod = find_module(db, module_id)
    db.delete(mod)
    db.commit()


@app.patch("/api/modules/{module_id}")
def update_module(module_id: int, data: schemas.ModuleUpdate, db: Session = Depends(get_db)) -> schemas.ModuleOut:
    mod = find_module(db, module_id)
    mod.exam_date = data.exam_date
    db.commit()
    db.refresh(mod)
    return mod

    
