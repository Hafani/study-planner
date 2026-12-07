#FastAPI is the framework. turns python functions to web endpoints
from fastapi import FastAPI
#CORS Middle ware lets a web page from another address call this API
from fastapi.middleware.cors import CORSMiddleware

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

# --- first endpoint ---
# The @app.get(...) line is a "decorator": it registers the function below
# so that a GET request to /api/health runs it.
@app.get("/api/health")
def health():
    # Whatever you return gets converted to JSON automatically.
    # The browser receives: {"status": "ok"}
    return {"status": "ok"}

# A route for the root URL "/" — what you see at http://localhost:8000/
@app.get("/")
def root():
    # A friendly message pointing to the real endpoints
    return {"message": "Study Planner API is running. See /docs for endpoints."}