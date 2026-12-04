from typing import TypeAlias

from sqlalchemy import Boolean, ForeignKey, Index, String, text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base

JsonValue: TypeAlias = dict | list | int | float | str | bool | None


class EligibilityRule(Base):
    __tablename__ = "eligibility_rules"
    __table_args__ = (
        Index("ix_eligibility_rules_program_id", "program_id"),
    )
    id: Mapped[int] = mapped_column(primary_key=True)
    program_id: Mapped[int] = mapped_column(
        ForeignKey("programs.id", ondelete="CASCADE"), nullable=False
    )
    question_id: Mapped[int] = mapped_column(
        ForeignKey("questions.id", ondelete="RESTRICT"), nullable=False
    )
    operator: Mapped[str] = mapped_column(String(10), nullable=False)
    value_json: Mapped[JsonValue] = mapped_column(
        JSONB(none_as_null=True), nullable=True
    )
    is_mandatory: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True, server_default=text("true")
    )
    is_exclusion: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False, server_default=text("false")
    )
    applies_when_json: Mapped[JsonValue] = mapped_column(
        JSONB(none_as_null=True), nullable=True
    )
    description: Mapped[str] = mapped_column(String(255), nullable=False)
    source_section: Mapped[str | None] = mapped_column(String(255), nullable=True)
    verification_status: Mapped[str] = mapped_column(
        String(20), nullable=False, default="unverified", server_default="unverified"
    )
