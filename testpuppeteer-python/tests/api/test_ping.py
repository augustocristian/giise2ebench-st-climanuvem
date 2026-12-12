"""Public health-check endpoints (no authentication) and the removed legacy routes."""
from climanuvem.common import ApiClient


def test_ping_returns_pong(api: ApiClient) -> None:
    """PN-01 GET /api/v1/ping returns HTTP 200 with ping:pong payload"""
    response = api.get(api.api_url("/ping"), auth=False)

    assert response.status_code == 200
    assert response.json()["ping"] == "pong"


def test_root_with_trailing_slash_returns_service_status(api: ApiClient) -> None:
    """PN-02 GET /api/v1/ returns HTTP 200 with service status payload"""
    response = api.get(api.api_url("/"), auth=False)

    assert response.status_code == 200
    assert response.json() == {"service": "ClimaNuvem API", "status": "ok"}


def test_root_without_trailing_slash_returns_service_status(api: ApiClient) -> None:
    """PN-03 GET /api/v1 (no trailing slash) returns HTTP 200 with service status payload"""
    response = api.get(api.api_url(""), auth=False)

    assert response.status_code == 200
    assert response.json() == {"service": "ClimaNuvem API", "status": "ok"}


def test_legacy_ping_returns_404(api: ApiClient) -> None:
    """PN-04 Legacy unversioned GET /ping returns HTTP 404"""
    assert api.get("/ping", auth=False).status_code == 404
