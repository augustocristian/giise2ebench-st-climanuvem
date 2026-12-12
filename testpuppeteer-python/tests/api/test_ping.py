"""Public health-check endpoints (no authentication) and the removed legacy routes."""
from climanuvem.common import ApiClient


def test_pn01_ping_returns_pong(api: ApiClient) -> None:
    response = api.get(api.api_url("/ping"), auth=False)

    assert response.status_code == 200
    assert response.json()["ping"] == "pong"


def test_pn02_root_with_trailing_slash_returns_service_status(api: ApiClient) -> None:
    response = api.get(api.api_url("/"), auth=False)

    assert response.status_code == 200
    assert response.json() == {"service": "ClimaNuvem API", "status": "ok"}


def test_pn03_root_without_trailing_slash_returns_service_status(api: ApiClient) -> None:
    response = api.get(api.api_url(""), auth=False)

    assert response.status_code == 200
    assert response.json() == {"service": "ClimaNuvem API", "status": "ok"}


def test_pn04_legacy_ping_returns_404(api: ApiClient) -> None:
    assert api.get("/ping", auth=False).status_code == 404
