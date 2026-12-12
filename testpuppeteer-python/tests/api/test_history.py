"""GET /api/v1/analyses (list, pagination, X-Total-Count) and GET /api/v1/analyses/{id}.

Every test starts from an empty history.
"""
import pytest

from climanuvem.common import ApiClient
from climanuvem.common.api_client import NON_EXISTENT_ID
from tests.api.assertions import assert_problem

pytestmark = pytest.mark.usefixtures("empty_history")

ENTRY_FIELDS = {"id", "status", "date", "location", "imageUrl", "results"}
RESULT_FIELDS = {"cloudTypes", "cloudDetails", "forecast", "warnings"}


def test_history_initially_empty(api: ApiClient) -> None:
    """HI-01 GET /api/v1/analyses returns HTTP 200 with an empty list when the user has no analyses"""
    response = api.get(api.analyses_url())

    assert response.status_code == 200
    assert response.json() == []


def test_history_lists_uploaded_analysis(api: ApiClient) -> None:
    """HI-02 GET /api/v1/analyses returns HTTP 200 and lists the uploaded analysis"""
    analysis_id = api.create_analysis("Oviedo, Spain")

    assert analysis_id in [entry["id"] for entry in api.list_analyses()]


def test_history_entry_has_required_fields(api: ApiClient) -> None:
    """HI-03 GET /api/v1/analyses returns entries with id, status, date, location, imageUrl, and results"""
    api.create_analysis("Oviedo, Spain")

    assert ENTRY_FIELDS <= api.list_analyses()[0].keys()


def test_history_results_block_has_required_fields(api: ApiClient) -> None:
    """HI-04 GET /api/v1/analyses results block contains cloudTypes, cloudDetails, forecast, and warnings"""
    api.create_analysis("Oviedo, Spain")

    assert RESULT_FIELDS <= api.list_analyses()[0]["results"].keys()


def test_get_single_returns_analysis(api: ApiClient) -> None:
    """HI-05 GET /api/v1/analyses/{id} returns HTTP 200 with the analysis object"""
    analysis_id = api.create_analysis("Single Get City")

    response = api.get(api.analysis_url(analysis_id))

    analysis = response.json()
    assert response.status_code == 200
    assert analysis["id"] == analysis_id
    assert analysis["status"] == "analyzing"
    assert analysis["location"] == "Single Get City"
    assert analysis["imageUrl"] == f"/api/v1/analyses/{analysis_id}/image"
    assert "results" in analysis
    assert analysis["date"].endswith("Z"), "ISO-8601 UTC timestamp"


def test_get_single_unknown_returns_404(api: ApiClient) -> None:
    """HI-06 GET /api/v1/analyses/{id} returns 404 ANALYSIS_NOT_FOUND for a non-existent analysis"""
    assert_problem(api.get(api.analysis_url(NON_EXISTENT_ID)), 404, "ANALYSIS_NOT_FOUND")


def test_pagination_returns_newest_first_and_total_count(api: ApiClient) -> None:
    """HI-07 GET /api/v1/analyses supports page/size pagination and the X-Total-Count header"""
    first, second, third = (api.create_analysis(f"Page City {n}") for n in (1, 2, 3))

    page0 = api.get(api.analyses_url("?page=0&size=2"))
    page1 = api.get(api.analyses_url("?page=1&size=2"))

    assert page0.headers["X-Total-Count"] == "3"
    assert [entry["id"] for entry in page0.json()] == [third, second], "First page, newest first"
    assert [entry["id"] for entry in page1.json()] == [first], "Second page holds the remainder"


def test_out_of_range_pagination_returns_422(api: ApiClient) -> None:
    """HI-08 GET /api/v1/analyses rejects out-of-range pagination parameters with HTTP 422"""
    for query in ("?size=0", "?size=101", "?page=-1"):
        assert api.get(api.analyses_url(query)).status_code == 422, query
