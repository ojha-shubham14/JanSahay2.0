"""Route tests for POST /api/v1/banks/nearby, with Overpass mocked."""

import logging
from collections.abc import Generator
from typing import Any

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services import bank_service
from app.services.bank_service import BankLookupUnavailableError

API_PREFIX = "/api/v1"
BODY = {
    "scheme_slug": "pm-vidyalaxmi",
    "latitude": 28.6315,
    "longitude": 77.2167,
}


@pytest.fixture()
def client() -> Generator[TestClient, None, None]:
    with TestClient(app) as test_client:
        yield test_client


def _official_elements() -> list[dict[str, Any]]:
    return [
        {
            "type": "node",
            "id": 30,
            "lat": 28.6500,
            "lon": 77.2300,
            "tags": {
                "amenity": "bank",
                "name": "HDFC Bank - Karol Bagh",
                "brand": "HDFC Bank",
                "addr:street": "Ajmal Khan Road",
                "addr:city": "New Delhi",
            },
        },
        {
            "type": "node",
            "id": 10,
            "lat": 28.6315,
            "lon": 77.2167,
            "tags": {
                "amenity": "bank",
                "name": "State Bank of India",
                "brand": "State Bank of India",
                "opening_hours": "Mo-Sa 10:00-17:00",
            },
        },
        {
            "type": "node",
            "id": 20,
            "lat": 28.6400,
            "lon": 77.2167,
            "tags": {
                "amenity": "bank",
                "name": "South Indian Bank",
                "brand": "South Indian Bank",
            },
        },
    ]


def test_nearby_banks_returns_nearest_official_branches(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    calls: list[tuple[float, float, int]] = []

    def fake_query_overpass(
        latitude: float,
        longitude: float,
        radius_meters: int,
        **kwargs: object,
    ) -> list[dict[str, Any]]:
        calls.append((latitude, longitude, radius_meters))
        assert kwargs == {"transport": None}
        return _official_elements()

    monkeypatch.setattr(bank_service, "query_overpass", fake_query_overpass)

    response = client.post(
        f"{API_PREFIX}/banks/nearby",
        json={**BODY, "limit": 2},
    )

    assert response.status_code == 200
    assert "?" not in str(response.request.url)
    assert calls == [(28.6315, 77.2167, 10000)]
    body = response.json()
    assert set(body) == {
        "scheme_slug",
        "scheme_name",
        "radius_meters",
        "branches",
        "source",
        "disclaimer",
    }
    assert body["scheme_slug"] == "pm-vidyalaxmi"
    assert body["scheme_name"] == "PM-Vidyalaxmi"
    assert body["radius_meters"] == 10000
    assert [branch["osm_id"] for branch in body["branches"]] == [10, 30]
    assert [branch["bank_name"] for branch in body["branches"]] == [
        "State Bank of India",
        "HDFC Bank",
    ]
    assert body["branches"][0] == {
        "osm_type": "node",
        "osm_id": 10,
        "bank_name": "State Bank of India",
        "branch_name": None,
        "address": None,
        "opening_hours": "Mo-Sa 10:00-17:00",
        "latitude": 28.6315,
        "longitude": 77.2167,
        "distance_km": 0.0,
        "osm_url": "https://www.openstreetmap.org/node/10",
    }
    assert body["branches"][1]["branch_name"] == "HDFC Bank - Karol Bagh"
    assert body["branches"][1]["address"] == "Ajmal Khan Road, New Delhi"
    assert body["source"] == {
        "label": "PM-Vidyalaxmi portal bank list (Wayback Machine, 18 May 2025)",
        "url": (
            "https://web.archive.org/web/20250518032815/"
            "https://pmvidyalaxmi.co.in/Index.aspx"
        ),
    }
    assert "does not confirm" in body["disclaimer"]


def test_nearby_banks_returns_empty_list_when_nothing_matches(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(
        bank_service,
        "query_overpass",
        lambda *args, **kwargs: [],
    )

    response = client.post(f"{API_PREFIX}/banks/nearby", json=BODY)

    assert response.status_code == 200
    assert response.json()["branches"] == []


def test_nearby_banks_unknown_scheme_returns_404(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    def fail_if_called(*args: object, **kwargs: object) -> list[object]:
        raise AssertionError("Overpass should not be called for unknown scheme")

    monkeypatch.setattr(bank_service, "query_overpass", fail_if_called)

    response = client.post(
        f"{API_PREFIX}/banks/nearby",
        json={**BODY, "scheme_slug": "not-a-scheme"},
    )

    assert response.status_code == 404
    assert response.json() == {
        "error": {
            "code": "scheme_bank_list_not_found",
            "message": "No verified bank list is available for this scheme yet.",
            "fields": {},
        }
    }


def test_nearby_banks_overpass_failure_returns_503(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    def fail_query(*args: object, **kwargs: object) -> list[object]:
        raise BankLookupUnavailableError("all endpoints failed")

    monkeypatch.setattr(bank_service, "query_overpass", fail_query)

    response = client.post(f"{API_PREFIX}/banks/nearby", json=BODY)

    assert response.status_code == 503
    assert response.json() == {
        "error": {
            "code": "bank_lookup_unavailable",
            "message": (
                "Could not look up nearby branches right now. "
                "Please try again."
            ),
            "fields": {},
        }
    }
    assert "28.6315" not in response.text
    assert "77.2167" not in response.text


@pytest.mark.parametrize(
    ("overrides", "field"),
    [
        ({"latitude": 90.0001}, "latitude"),
        ({"latitude": -90.0001}, "latitude"),
        ({"longitude": 180.0001}, "longitude"),
        ({"longitude": -180.0001}, "longitude"),
        ({"radius_meters": 499}, "radius_meters"),
        ({"radius_meters": 25001}, "radius_meters"),
        ({"limit": 0}, "limit"),
        ({"limit": 21}, "limit"),
        ({"scheme_slug": ""}, "scheme_slug"),
        ({"scheme_slug": "PM Vidyalaxmi"}, "scheme_slug"),
    ],
)
def test_nearby_banks_validates_request_body(
    client: TestClient,
    overrides: dict[str, Any],
    field: str,
) -> None:
    response = client.post(
        f"{API_PREFIX}/banks/nearby",
        json={**BODY, **overrides},
    )

    assert response.status_code == 422
    body = response.json()
    assert body["error"]["code"] == "validation_error"
    assert body["error"]["message"] == "Request validation failed"
    assert field in body["error"]["fields"]


def test_nearby_banks_missing_coordinate_uses_validation_error_body(
    client: TestClient,
) -> None:
    response = client.post(
        f"{API_PREFIX}/banks/nearby",
        json={"scheme_slug": "pm-vidyalaxmi", "latitude": 28.6315},
    )

    assert response.status_code == 422
    body = response.json()
    assert body["error"]["code"] == "validation_error"
    assert "longitude" in body["error"]["fields"]


def test_nearby_banks_validation_error_does_not_echo_bad_coordinate(
    client: TestClient,
) -> None:
    response = client.post(
        f"{API_PREFIX}/banks/nearby",
        json={**BODY, "latitude": 987.654321},
    )

    assert response.status_code == 422
    assert "987.654321" not in response.text


def test_nearby_banks_does_not_log_or_echo_location(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
) -> None:
    caplog.set_level(logging.DEBUG)
    monkeypatch.setattr(
        bank_service,
        "query_overpass",
        lambda *args, **kwargs: _official_elements(),
    )
    private_latitude = 12.345678
    private_longitude = 98.765432

    response = client.post(
        f"{API_PREFIX}/banks/nearby",
        json={
            "scheme_slug": "pm-vidyalaxmi",
            "latitude": private_latitude,
            "longitude": private_longitude,
        },
    )

    assert response.status_code == 200
    assert "12.345678" not in caplog.text
    assert "98.765432" not in caplog.text
    assert "12.345678" not in response.text
    assert "98.765432" not in response.text
