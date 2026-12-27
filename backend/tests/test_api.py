import pytest
from tests.conftest import login_headers

def test_health(client):
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}

def test_modules_need_login(client):
    assert client.get("/api/modules").status_code == 401

def test_register_returns_user_without_password(client):
    res = client.post("/api/auth/register", json={"email": "Hafs@Example.com", "password": "supersecret1"})
    assert res.status_code == 201
    body = res.json()
    assert body["email"] == "hafs@example.com"                        # stored in lowercase
    assert "password" not in body and "passwordHash" not in body     # never leak it

def test_duplicate_email_is_409(client):
    data = {"email": "a@example.com", "password": "supersecret1"}
    client.post("/api/auth/register", json=data)
    assert client.post("/api/auth/register", json=data).status_code == 409

def test_wrong_password_is_401(client):
    login_headers(client)
    res = client.post("/api/auth/login", data={"username": "test@example.com", "password": "wrongpass"})
    assert res.status_code == 401


def test_create_and_list_module(client, auth):
    res = client.post("/api/modules", json={"code": "COS 314", "name": "AI", "semester": 1}, headers=auth)
    assert res.status_code == 201
    assert res.json()["examDate"] is None                             # camelCase in the JSON
    codes = [m["code"] for m in client.get("/api/modules", headers=auth).json()]
    assert codes == ["COS 314"]


def test_duplicate_module_code_is_409(client, auth):
    data = {"code": "COS 314", "name": "AI", "semester": 1}
    client.post("/api/modules", json=data, headers=auth)
    assert client.post("/api/modules", json=data, headers=auth).status_code == 409

def test_users_only_see_their_own_modules(client):
    alice = login_headers(client, "alice@example.com")
    bob = login_headers(client, "bob@example.com")
    mod = client.post("/api/modules", json={"code": "COS 314", "name": "AI", "semester": 1}, headers=alice).json()
    assert client.get("/api/modules", headers=bob).json() == []               # Bob sees nothing
    assert client.delete(f"/api/modules/{mod['id']}", headers=bob).status_code == 404   # and can't delete it


# parametrize: run the SAME test once for each bad input in the list
@pytest.mark.parametrize("bad", [
    {"code": "", "name": "AI", "semester": 1},                                   # empty code
    {"code": "COS 314", "name": "AI", "semester": 3},                            # no semester 3
    {"code": "COS 314", "name": "AI", "semester": 1, "examDate": "not-a-date"},  # bad date
])
def test_invalid_module_is_422(client, auth, bad):
    assert client.post("/api/modules", json=bad, headers=auth).status_code == 422
