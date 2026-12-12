"""Authentication enforcement: a missing Authorization header yields 401 NOT_AUTHENTICATED with a Bearer challenge.

In TEST_MODE any token is accepted, so an invalid token is not exercised.
"""
from climanuvem.common import ApiClient, test_images
from tests.api.assertions import assert_unauthenticated


def test_test_endpoint_with_token_returns_user(api: ApiClient) -> None:
    """AU-02 GET /api/v1/test with the test token returns HTTP 200 and user info"""
    response = api.get(api.api_url("/test"))

    assert response.status_code == 200
    body = response.json()
    assert body["message"] == "Test successful"
    assert "user" in body


def test_test_endpoint_requires_authorization(api: ApiClient) -> None:
    """AU-01 GET /api/v1/test without Authorization header returns HTTP 401"""
    assert_unauthenticated(api.send("GET", api.api_url("/test"), auth=False))


def test_list_requires_authorization(api: ApiClient) -> None:
    """AU-03 GET /api/v1/analyses without Authorization header returns 401 NOT_AUTHENTICATED"""
    assert_unauthenticated(api.send("GET", api.api_url("/analyses"), auth=False))


def test_upload_requires_authorization(api: ApiClient) -> None:
    """AU-04 POST /api/v1/analyses without Authorization header returns 401"""
    assert_unauthenticated(api.upload(test_images.tiny(), "No Auth City", auth=False))


def test_get_single_requires_authorization(api: ApiClient) -> None:
    """AU-05 GET /api/v1/analyses/{id} without Authorization header returns 401"""
    assert_unauthenticated(api.send("GET", api.api_url("/analyses/1"), auth=False))


def test_patch_requires_authorization(api: ApiClient) -> None:
    """AU-06 PATCH /api/v1/analyses/{id} without Authorization header returns 401"""
    assert_unauthenticated(api.patch_status(api.analysis_url(1), "cancelled", auth=False))


def test_delete_requires_authorization(api: ApiClient) -> None:
    """AU-07 DELETE /api/v1/analyses/{id} and DELETE /api/v1/analyses without Authorization header return 401"""
    assert_unauthenticated(api.send("DELETE", api.api_url("/analyses/1"), auth=False))
    assert_unauthenticated(api.send("DELETE", api.api_url("/analyses"), auth=False))
