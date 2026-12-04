from typing import Literal

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.core.errors import ApiError
from app.models.benefit_variant import BenefitVariant
from app.models.category import Category
from app.models.category_group import CategoryGroup
from app.models.eligibility_rule import EligibilityRule
from app.models.program import Program
from app.models.program_source import ProgramSource
from app.schemas.category_group import CategoryGroupRef, CategoryRef
from app.schemas.program import (
    BenefitVariantOut,
    EligibilityRuleOut,
    ProgramDetail,
    ProgramListItem,
    ProgramListResponse,
    ProgramSourceOut,
)

router = APIRouter()

GovernmentLevel = Literal["central", "state"]
ProgramStatus = Literal["draft", "published", "archived"]


def _program_rows_statement():
    return (
        select(Program, Category, CategoryGroup)
        .join(Category, Program.category_id == Category.id)
        .outerjoin(
            CategoryGroup, Category.category_group_id == CategoryGroup.id
        )
    )


def _category_ref(category: Category) -> CategoryRef:
    return CategoryRef(
        id=category.id, code=category.code, name=category.name
    )


def _group_ref(group: CategoryGroup | None) -> CategoryGroupRef | None:
    if group is None:
        return None
    return CategoryGroupRef(id=group.id, code=group.code, name=group.name)


def _list_item(
    program: Program,
    category: Category,
    group: CategoryGroup | None,
) -> ProgramListItem:
    return ProgramListItem(
        id=program.id,
        name=program.name,
        abbreviation=program.abbreviation,
        category=_category_ref(category),
        group=_group_ref(group),
        govt_level=program.govt_level,
        state_code=program.state_code,
        primary_type=program.primary_type,
        status=program.status,
        operational_status=program.operational_status,
        summary=program.summary,
        amount_min=(
            float(program.amount_min)
            if program.amount_min is not None
            else None
        ),
        amount_max=(
            float(program.amount_max)
            if program.amount_max is not None
            else None
        ),
        last_verified_on=program.last_verified_on,
    )


@router.get("/programs", response_model=ProgramListResponse)
def list_programs(
    group: str | None = None,
    category_id: int | None = None,
    category_code: str | None = None,
    government_level: GovernmentLevel | None = None,
    status: ProgramStatus | None = None,
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
) -> ProgramListResponse:
    """List programs with AND-combined filters and stable pagination.

    Unknown group/category values return an empty page. Invalid enum values
    for government_level/status return 422 from query validation.
    """
    statement = _program_rows_statement()
    if group is not None:
        statement = statement.where(CategoryGroup.code == group)
    if category_id is not None:
        statement = statement.where(Program.category_id == category_id)
    if category_code is not None:
        statement = statement.where(Category.code == category_code)
    if government_level is not None:
        statement = statement.where(Program.govt_level == government_level)
    if status is not None:
        statement = statement.where(Program.status == status)

    total = db.scalar(
        select(func.count()).select_from(statement.subquery())
    )
    rows = db.execute(
        statement.order_by(Program.id).limit(limit).offset(offset)
    ).all()
    items = [
        _list_item(program, category, group_row)
        for program, category, group_row in rows
    ]
    return ProgramListResponse(
        items=items,
        total=total or 0,
        limit=limit,
        offset=offset,
    )


@router.get("/programs/{program_id}", response_model=ProgramDetail)
def get_program(
    program_id: int,
    db: Session = Depends(get_db),
) -> ProgramDetail:
    """Return one program with variants, sources and eligibility rules."""
    row = db.execute(
        _program_rows_statement().where(Program.id == program_id)
    ).one_or_none()
    if row is None:
        raise ApiError(
            404,
            "program_not_found",
            f"Program {program_id} was not found.",
            {"program_id": program_id},
        )
    program, category, group = row

    variants = db.scalars(
        select(BenefitVariant)
        .where(BenefitVariant.program_id == program.id)
        .order_by(BenefitVariant.id)
    ).all()
    sources = db.scalars(
        select(ProgramSource)
        .where(ProgramSource.program_id == program.id)
        .order_by(ProgramSource.id)
    ).all()
    rules = db.scalars(
        select(EligibilityRule)
        .where(EligibilityRule.program_id == program.id)
        .order_by(EligibilityRule.id)
    ).all()

    item = _list_item(program, category, group)
    return ProgramDetail(
        **item.model_dump(),
        purpose=program.purpose,
        benefit_text=program.benefit_text,
        interest_text=program.interest_text,
        tenure_text=program.tenure_text,
        implementing_authority=program.implementing_authority,
        application_window_text=program.application_window_text,
        scheme_version=program.scheme_version,
        created_at=program.created_at,
        updated_at=program.updated_at,
        benefit_variants=[
            BenefitVariantOut.model_validate(variant) for variant in variants
        ],
        sources=[
            ProgramSourceOut.model_validate(source) for source in sources
        ],
        eligibility_rules=[
            EligibilityRuleOut.model_validate(rule) for rule in rules
        ],
    )
