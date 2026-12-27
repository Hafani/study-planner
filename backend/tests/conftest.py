import os

import pytest
from dotenv import load_dotenv
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from database import Base, get_db
from main import app

#connecting test database
load_dotenv()
test_engine = create_engine(os.environ["TEST_DATABASE_URL"])
TestSession = sessionmaker(bind=test_engine)

# A FIXTURE: setup that pytest runs for any test that asks for "client".
# Each test gets brand-new empty tables, so tests can't affect each other.
@pytest.fixture
def client():
    Base.metadata.drop_all(test_engine)     #drop everything
    Base.metadata.create_all(test_engine)   #create fresh empty tables

    def get_test_db():
        db = TestSession()
        try:
            yield db
        finally:
            db.close()


    app.dependency_overrides[get_db] = get_test_db
    with TestClient(app) as c:               # a fake browser that calls the app directly
        yield c                              # the test runs here
    app.dependency_overrides.clear()         # undo the swap afterwards


# Helper: create an account, log in, and return the Authorization header
def login_headers(client, email="test@example.com", password="supersecret1"):
    client.post("/api/auth/register", json={"email": email, "password": password})
    res = client.post("/api/auth/login", data={"username": email, "password": password})
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


# Fixture for tests that just need "a logged-in user"
@pytest.fixture
def auth(client):
    return login_headers(client)