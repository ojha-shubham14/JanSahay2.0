from sqlalchemy import ForeignKey, Index, String
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class BenefitVariant(Base):
    __tablename__ = "benefit_variants"
    __table_args__ = (
        Index("ix_benefit_variants_program_id", "program_id"),
    )
    id: Mapped[int] = mapped_column(primary_key=True)
    program_id: Mapped[int] = mapped_column(
        ForeignKey("programs.id", ondelete="CASCADE"), nullable=False
    )
    label: Mapped[str] = mapped_column(String(100), nullable=False)
    conditions_json: Mapped[dict | None] = mapped_column(JSONB, nullable=True)
    amount_text: Mapped[str | None] = mapped_column(String(255), nullable=True)
