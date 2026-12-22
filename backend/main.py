from datetime import date
from typing import Literal
#FastAPI is frameworl that turns python functions to web endpoints
from fastapi import FastAPI, HTTPException
#CORS Middle ware lets a web page from another address call this API
from fastapi.middleware.cors import CORSMiddleware

from pydantic import BaseModel, Field

# --- Create the app ---
# backend object. Everything (routes, settings) gets attached to it.
# When you run `fastapi dev main.py`, FastAPI looks for this variable called `app`.
app = FastAPI()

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

#pydantic models (shape of the data)

#what client sends when creating a module. server will assign the id
class ModuleCreate(BaseModel):
    code: str = Field(min_length=1, max_length=20)
    name: str = Field(min_length=1, max_length=100)
    semester: Literal[1, 2]
    exam_date: date | None = None

#server sends everything back including the id
class Module(ModuleCreate):
    id: int
    user_id: int

# ===== Temporary storage (in memory until the Week 4 database) =====
modules: dict[int, Module] = {}   # id -> Module, for fast lookup by id
next_id = 1                       # the id the next new module will get

#Routes

# --- first endpoint ---
# The @app.get(...) line is a "decorator": it registers the function below
# so that a GET request to /api/health runs it.
@app.get("/api/health")
def health():
    # Whatever you return gets converted to JSON automatically.
    # The browser receives: {"status": "ok"}
    return {"status": "ok"}

@app.get("/api/modules")
def list_modules() -> list[Module]:
    return list(modules.values())

@app.get("/api/modules/{module_id}")
def get_module(module_id:int) -> Module:
    mod = modules.get(module_id)
    if mod is None:
        raise HTTPException(status_code=404, detail="Module not found")
    return mod

@app.post("/api/modules", status_code=201)
def create_module(data: ModuleCreate) -> Module:
    global next_id
    # **data.model_dump() unpacks the validated fields (code, name, ...) into Module
    mod = Module(id=next_id, user_id=1, **data.model_dump())
    modules[mod.id] = mod
    next_id += 1
    return mod


@app.delete("/api/modules/{module_id}", status_code=204)
def delete_module(module_id: int) -> None:
    if module_id not in modules:
        raise HTTPException(status_code=404, detail="Module not found")
    del modules[module_id]

#filter by semester
@app.get("/api/modules")
def list_modules(semester: int | None = None) -> list[Module]:
    #if semester had no ?semester=..
    if semester is None:
        return list(modules.values())

    #otherwise return the number from the URL
    return [m for m in modules.values() if m.semester == semester]

#update the exam date
#Goal: PATCH /api/modules/1 with {"exam_date": "2027-06-10"} changes only the exam date.
class ModuleUpdate(BaseModel):
    exam_date: date | None      #provide new date of null to clear it

@app.patch("/api/modules/{module_id}")
def update_module(module_id: int, data: ModuleUpdate) -> Module:
    #get module
    mod = modules.get(module_id)
    #if module found
    if mod is None:
        raise HTTPException(status_code=404, detail="Module not found")
    #else make updated copy with new exam date
    updated = mod.model_copy(update={"exam_date": data.exam_date})

    #store updated copy using the same id
    modules[module_id] = updated

    return updated
    
