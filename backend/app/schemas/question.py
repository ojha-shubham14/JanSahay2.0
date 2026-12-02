from typing import Literal

from pydantic import BaseModel, ConfigDict


class QuestionOut(BaseModel):
    """Read-only question returned by the API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    category_id: int | None
    field_key: str
    label: str
    why_we_ask: str | None
    answer_type: Literal[
        "number", "text", "boolean", "single_choice", "multi_choice"
    ]
    options_json: list[dict[str, str]] | None
    display_order: int
    help_text: str | None
    depends_on_key: str | None
    depends_on_value: str | None
