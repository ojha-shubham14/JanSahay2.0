from pydantic import BaseModel, ConfigDict


class CategoryRef(BaseModel):
    """Minimal category shape used inside group responses."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str


class CategoryGroupRef(BaseModel):
    """Minimal group shape used inside program responses."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str


class CategoryGroupOut(BaseModel):
    """Read-only category group with its assigned categories."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str
    display_order: int
    categories: list[CategoryRef]
