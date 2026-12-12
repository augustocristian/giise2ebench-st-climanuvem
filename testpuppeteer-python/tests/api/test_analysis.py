"""POST /api/v1/analyses (202 Accepted + Location + {id, status}) and 405 handling.

Runs with DISABLE_WORKER=true, so uploads stay in 'analyzing' and no Ollama is needed.
"""
import time

from climanuvem.common import ApiClient, test_images
from tests.api.assertions import assert_method_not_allowed


def test_upload_returns_accepted_with_status_and_id(api: ApiClient) -> None:
    """AN-01 POST /api/v1/analyses returns 'analyzing' status and a positive integer id"""
    response = api.upload(test_images.tiny())

    body = response.json()
    assert response.status_code == 202
    assert body["id"] > 0
    assert body["status"] == "analyzing"
    assert "analysis_id" not in body, "Legacy 'analysis_id' must be gone"


def test_upload_returns_location_header(api: ApiClient) -> None:
    """AN-02 POST /api/v1/analyses returns HTTP 202 and a Location header pointing to the new analysis"""
    response = api.upload(test_images.tiny(), "Another Location")

    assert response.headers["Location"].endswith(f"/api/v1/analyses/{response.json()['id']}")


def test_upload_stores_location(api: ApiClient) -> None:
    """AN-03 POST /api/v1/analyses with a custom location stores it on the created analysis"""
    location = f"Madrid, Spain {time.time_ns()}"
    analysis_id = api.create_analysis(location)

    analysis = api.get(api.analysis_url(analysis_id)).json()

    assert analysis["location"] == location


def test_consecutive_uploads_have_distinct_ids(api: ApiClient) -> None:
    """AN-04 Two consecutive uploads produce distinct analysis IDs"""
    assert api.create_analysis("Location A") != api.create_analysis("Location B")


def test_unsupported_method_on_collection_returns_405(api: ApiClient) -> None:
    """AN-05 PUT /api/v1/analyses returns HTTP 405 with an Allow header"""
    assert_method_not_allowed(api.send("PUT", api.analyses_url()), "GET", "POST", "DELETE")


def test_post_on_single_analysis_returns_405(api: ApiClient) -> None:
    """AN-06 POST /api/v1/analyses/{id} returns HTTP 405 with an Allow header"""
    analysis_id = api.create_analysis("Method Check City")

    assert_method_not_allowed(api.send("POST", api.analysis_url(analysis_id)), "GET", "PATCH", "DELETE")
