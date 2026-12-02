from pydantic import BaseModel, ConfigDict


class CategoryOut(BaseModel):
    """Read-only category returned by the API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str
    description: str | None
    display_order: int
