"""Authentication enforcement: a missing Authorization header yields 401 NOT_AUTHENTICATED with a Bearer challenge.

In TEST_MODE any token is accepted, so an invalid token is not exercised.
"""
from climanuvem.common import ApiClient, test_images
from tests.api.assertions import assert_unauthenticated


def test_au02_test_endpoint_with_token_returns_user(api: ApiClient) -> None:
    response = api.get(api.api_url("/test"))

    assert response.status_code == 200
    body = response.json()
    assert body["message"] == "Test successful"
    assert "user" in body


def test_au01_test_endpoint_requires_authorization(api: ApiClient) -> None:
    assert_unauthenticated(api.send("GET", api.api_url("/test"), auth=False))


def test_au03_list_requires_authorization(api: ApiClient) -> None:
    assert_unauthenticated(api.send("GET", api.api_url("/analyses"), auth=False))


def test_au04_upload_requires_authorization(api: ApiClient) -> None:
    assert_unauthenticated(api.upload(test_images.tiny(), "No Auth City", auth=False))


def test_au05_get_single_requires_authorization(api: ApiClient) -> None:
    assert_unauthenticated(api.send("GET", api.api_url("/analyses/1"), auth=False))


def test_au06_patch_requires_authorization(api: ApiClient) -> None:
    assert_unauthenticated(api.patch_status(api.analysis_url(1), "cancelled", auth=False))


def test_au07_delete_requires_authorization(api: ApiClient) -> None:
    assert_unauthenticated(api.send("DELETE", api.api_url("/analyses/1"), auth=False))
    assert_unauthenticated(api.send("DELETE", api.api_url("/analyses"), auth=False))
