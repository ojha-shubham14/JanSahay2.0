"""Seed reference data: categories, questions and the first scheme.

Re-runnable: rows are looked up by natural key and only missing rows are
inserted. Run from backend: .\\venv\\Scripts\\python.exe -m scripts.seed
"""

import sys
from datetime import date

from sqlalchemy import create_engine, select, text
from sqlalchemy.orm import Session

from app.config import settings
from app.models.application_step import ApplicationStep
from app.models.benefit_variant import BenefitVariant
from app.models.category import Category
from app.models.category_group import CategoryGroup
from app.models.document import Document
from app.models.eligibility_rule import EligibilityRule
from app.models.program import Program
from app.models.program_source import ProgramSource
from app.models.question import Question

DEV_DATABASE_NAME: str = "jansahay_dev"

CATEGORY_SEEDS: list[tuple[str, str, int]] = [
    ("education", "Education", 1),
    ("housing", "Housing", 2),
    ("business", "Business", 3),
    ("agriculture", "Agriculture", 4),
    ("skills", "Skills and Training", 5),
    ("self_employment", "Self-Employment", 6),
    ("other", "Other", 7),
]

CATEGORY_GROUP_SEEDS: list[tuple[str, str, int]] = [
    ("student", "STUDENT", 1),
    ("business", "BUSINESS", 2),
    ("agri", "AGRI", 3),
]

CATEGORY_GROUP_ASSIGNMENTS: dict[str, str] = {
    "education": "student",
    "business": "business",
    "agriculture": "agri",
}

STATE_OPTIONS: list[dict[str, str]] = [
    {"value": "AN", "label": "Andaman and Nicobar Islands"},
    {"value": "AP", "label": "Andhra Pradesh"},
    {"value": "AR", "label": "Arunachal Pradesh"},
    {"value": "AS", "label": "Assam"},
    {"value": "BR", "label": "Bihar"},
    {"value": "CH", "label": "Chandigarh"},
    {"value": "CG", "label": "Chhattisgarh"},
    {"value": "DH", "label": "Dadra and Nagar Haveli and Daman and Diu"},
    {"value": "DL", "label": "Delhi"},
    {"value": "GA", "label": "Goa"},
    {"value": "GJ", "label": "Gujarat"},
    {"value": "HR", "label": "Haryana"},
    {"value": "HP", "label": "Himachal Pradesh"},
    {"value": "JK", "label": "Jammu and Kashmir"},
    {"value": "JH", "label": "Jharkhand"},
    {"value": "KA", "label": "Karnataka"},
    {"value": "KL", "label": "Kerala"},
    {"value": "LA", "label": "Ladakh"},
    {"value": "LD", "label": "Lakshadweep"},
    {"value": "MP", "label": "Madhya Pradesh"},
    {"value": "MH", "label": "Maharashtra"},
    {"value": "MN", "label": "Manipur"},
    {"value": "ML", "label": "Meghalaya"},
    {"value": "MZ", "label": "Mizoram"},
    {"value": "NL", "label": "Nagaland"},
    {"value": "OD", "label": "Odisha"},
    {"value": "PY", "label": "Puducherry"},
    {"value": "PB", "label": "Punjab"},
    {"value": "RJ", "label": "Rajasthan"},
    {"value": "SK", "label": "Sikkim"},
    {"value": "TN", "label": "Tamil Nadu"},
    {"value": "TS", "label": "Telangana"},
    {"value": "TR", "label": "Tripura"},
    {"value": "UP", "label": "Uttar Pradesh"},
    {"value": "UK", "label": "Uttarakhand"},
    {"value": "WB", "label": "West Bengal"},
]

QUALITY_INSTITUTION_LABEL = (
    "Have you got admission to a course at an institution on the "
    "PM-Vidyalaxmi list of quality higher education institutions?"
)

SVANIDHI_BENEFIT_TEXT = (
    "Collateral-free working capital loans with credit guarantee "
    "support; digital cashback up to Rs 1,600; UPI-linked RuPay "
    "Credit Card up to Rs 30,000 for street vendors who meet the "
    "scheme conditions."
)

VIDYALAXMI_LOAN_AMOUNT_TEXT = (
    "Collateral-free and guarantor-free education loan for "
    "students admitted to quality higher education "
    "institutions. Loans up to Rs 7.5 lakh get a 75% government "
    "credit guarantee."
)

QUALITY_INSTITUTION_RULE_DESCRIPTION = (
    "You must have admission to a quality higher "
    "education institution on the PM-Vidyalaxmi list in India."
)

QUESTION_SEEDS: list[tuple[str, str, str, str, int]] = [
    (
        "gender",
        "single_choice",
        "What is your gender?",
        "We compare this with any recorded rule about gender.",
        1,
    ),
    (
        "age",
        "number",
        "What is your age?",
        "Many schemes have a minimum and maximum age.",
        2,
    ),
    (
        "annual_family_income",
        "number",
        "What is your total annual family income (in rupees)?",
        "Many schemes are only for families below an income limit.",
        3,
    ),
    (
        "state",
        "single_choice",
        "Which state or union territory do you live in?",
        "Some schemes are only available in certain states.",
        4,
    ),
]

QUESTION_OPTIONS: dict[str, list[dict[str, str]]] = {
    "gender": [
        {"value": "male", "label": "Male"},
        {"value": "female", "label": "Female"},
        {"value": "other", "label": "Other"},
    ],
    "state": STATE_OPTIONS,
    "business_sector": [
        {"value": "manufacturing", "label": "Manufacturing"},
        {"value": "trading", "label": "Trading"},
        {"value": "services", "label": "Services"},
        {
            "value": "agri_allied",
            "label": "Agriculture-allied (dairy, poultry, beekeeping)",
        },
        {"value": "street_vending", "label": "Street vending"},
    ],
    "social_category": [
        {"value": "sc", "label": "Scheduled Caste (SC)"},
        {"value": "st", "label": "Scheduled Tribe (ST)"},
        {"value": "obc", "label": "Other Backward Classes (OBC)"},
        {"value": "general", "label": "General"},
        {"value": "prefer_not_to_say", "label": "Prefer not to say"},
    ],
    "owns_agricultural_land": [
        {"value": "yes", "label": "Yes"},
        {"value": "no", "label": "No"},
    ],
    "farming_status": [
        {"value": "owner_cultivator", "label": "I own and farm land"},
        {
            "value": "tenant_or_sharecropper",
            "label": "I farm land as a tenant or sharecropper",
        },
        {"value": "not_farming", "label": "I do not farm"},
    ],
    "admitted_to_quality_institution": [
        {"value": "yes", "label": "Yes"},
        {"value": "no", "label": "No"},
    ],
}

CATEGORY_QUESTION_SEEDS: list[tuple[str, str, str, str, int, str]] = [
    (
        "business_sector",
        "single_choice",
        "What kind of business activity do you do or plan to do?",
        "Some schemes cover only certain kinds of activity.",
        4,
        "business",
    ),
    (
        "loan_amount_needed",
        "number",
        "How much loan do you need (in rupees)?",
        "Schemes have different loan limits.",
        5,
        "business",
    ),
    (
        "social_category",
        "single_choice",
        "Which social category do you belong to?",
        "Optional. Used only to match schemes meant for specific communities.",
        6,
        "education",
    ),
    (
        "owns_agricultural_land",
        "single_choice",
        "Does your family own cultivable agricultural land as per land records?",
        "Some farmer schemes are only for families that own agricultural land.",
        7,
        "agriculture",
    ),
    (
        "farming_status",
        "single_choice",
        "Which best describes your farming?",
        "Crop insurance is for farmers who grow crops, whether they own the "
        "land or farm it as a tenant or sharecropper.",
        8,
        "agriculture",
    ),
    (
        "admitted_to_quality_institution",
        "single_choice",
        QUALITY_INSTITUTION_LABEL,
        "The PM-Vidyalaxmi education loan is for students admitted to listed "
        "quality institutions.",
        9,
        "education",
    ),
]

PROGRAM_SEEDS: list[dict[str, object]] = [
    {
        "name": "Pradhan Mantri MUDRA Yojana",
        "abbreviation": "PMMY",
        "govt_level": "central",
        "state_code": None,
        "primary_type": "loan",
        "purpose": (
            "Collateral-free loans for micro enterprises in non-farm "
            "activities, including allied activities such as dairy, poultry "
            "and beekeeping."
        ),
        "benefit_text": (
            "Loans from banks and other member lending institutions in four "
            "categories: Shishu, Kishor, Tarun and Tarun Plus."
        ),
        "amount_min": None,
        "amount_max": 2000000,
        "interest_text": "Set by the lender; no single rate applies.",
        "tenure_text": "Set by the lender; no single tenure applies.",
        "implementing_authority": (
            "Department of Financial Services, Government of India, through "
            "member lending institutions"
        ),
        "operational_status": "active",
        "application_window_text": "Rolling (through lenders)",
        "scheme_version": None,
        "status": "draft",
        "last_verified_on": date(2026, 12, 3),
        "created_by": None,
    },
    {
        "name": "PM SVANidhi",
        "abbreviation": None,
        "govt_level": "central",
        "state_code": None,
        "primary_type": "loan",
        "purpose": "Working capital loans for street vendors.",
        "benefit_text": SVANIDHI_BENEFIT_TEXT,
        "amount_min": None,
        "amount_max": 50000,
        "interest_text": (
            "7 percent per annum interest subsidy for timely or early "
            "repayment."
        ),
        "tenure_text": None,
        "implementing_authority": None,
        "operational_status": "active",
        "application_window_text": "Lending period extended until March 2030.",
        "scheme_version": None,
        "status": "draft",
        "last_verified_on": date(2026, 12, 3),
        "created_by": None,
    },
    {
        "name": "PM-KISAN",
        "abbreviation": None,
        "govt_level": "central",
        "state_code": None,
        "primary_type": "other",
        "purpose": None,
        "benefit_text": None,
        "amount_min": None,
        "amount_max": None,
        "interest_text": None,
        "tenure_text": None,
        "implementing_authority": None,
        "operational_status": "active",
        "application_window_text": None,
        "scheme_version": None,
        "status": "draft",
        "last_verified_on": date(2026, 12, 3),
        "created_by": None,
    },
    {
        "name": "PMFBY",
        "abbreviation": None,
        "govt_level": "central",
        "state_code": None,
        "primary_type": "other",
        "purpose": None,
        "benefit_text": None,
        "amount_min": None,
        "amount_max": None,
        "interest_text": None,
        "tenure_text": None,
        "implementing_authority": None,
        "operational_status": "active",
        "application_window_text": None,
        "scheme_version": None,
        "status": "draft",
        "last_verified_on": date(2026, 12, 3),
        "created_by": None,
    },
    {
        "name": "PM-Vidyalaxmi",
        "abbreviation": None,
        "govt_level": "central",
        "state_code": None,
        "primary_type": "loan",
        "purpose": None,
        "benefit_text": None,
        "amount_min": None,
        "amount_max": None,
        "interest_text": None,
        "tenure_text": None,
        "implementing_authority": None,
        "operational_status": "active",
        "application_window_text": None,
        "scheme_version": None,
        "status": "draft",
        "last_verified_on": date(2026, 12, 3),
        "created_by": None,
    },
    {
        "name": "Kisan Credit Card (KCC)",
        "abbreviation": None,
        "govt_level": "central",
        "state_code": None,
        "primary_type": "loan",
        "purpose": None,
        "summary": (
            "Single-window bank credit for cultivation, post-harvest needs, "
            "allied and non-farm activities, with a revolving limit valid up "
            "to 5 years; implemented by commercial, regional rural and "
            "cooperative banks."
        ),
        "benefit_text": None,
        "amount_min": None,
        "amount_max": None,
        "interest_text": None,
        "tenure_text": None,
        "implementing_authority": None,
        "operational_status": "active",
        "application_window_text": None,
        "scheme_version": None,
        "status": "draft",
        "last_verified_on": date(2026, 12, 4),
        "created_by": None,
    },
    {
        "name": "Krishi Bhagya Yojane",
        "abbreviation": None,
        "govt_level": "state",
        "state_code": "KA",
        "primary_type": "subsidy",
        "purpose": None,
        "summary": (
            "Karnataka Department of Agriculture scheme to make rainfed "
            "agriculture sustainable through farm ponds and related "
            "water-conservation components such as field bund, polythene "
            "lining, pump set, fencing and micro irrigation."
        ),
        "benefit_text": None,
        "amount_min": None,
        "amount_max": None,
        "interest_text": None,
        "tenure_text": None,
        "implementing_authority": None,
        "operational_status": "active",
        "application_window_text": None,
        "scheme_version": None,
        "status": "draft",
        "last_verified_on": date(2026, 12, 3),
        "created_by": None,
    },
    {
        "name": "PM Vishwakarma",
        "abbreviation": None,
        "govt_level": "central",
        "state_code": None,
        "primary_type": "loan",
        "purpose": (
            "Holistic support to artisans and craftspeople through "
            "collateral-free credit, skill training, modern tools, an "
            "incentive for digital transactions and market linkage support."
        ),
        "summary": (
            "Central Sector Scheme of the Ministry of Micro, Small and "
            "Medium Enterprises covering 18 family-based traditional trades "
            "in the unorganised sector."
        ),
        "benefit_text": (
            "Collateral-free Enterprise Development Loan up to Rs 1,00,000 "
            "for 18 months; a second tranche up to Rs 2,00,000 for skilled "
            "beneficiaries; toolkit incentive up to Rs 15,000; training "
            "stipend of Rs 500 per day; and a digital transaction incentive "
            "of Re 1 per transaction, up to 100 per month."
        ),
        "amount_min": None,
        "amount_max": None,
        "interest_text": (
            "5 percent per annum for the beneficiary; an 8 percent interest "
            "subvention is provided upfront to banks."
        ),
        "tenure_text": (
            "Up to 18 months for the initial Enterprise Development Loan."
        ),
        "implementing_authority": (
            "Ministry of Micro, Small and Medium Enterprises, Government of India"
        ),
        "operational_status": "active",
        "application_window_text": None,
        "scheme_version": None,
        "status": "draft",
        "last_verified_on": None,
        "created_by": None,
    },
    {
        "name": (
            "Central Sector Scheme of Scholarship for College and "
            "University Students"
        ),
        "abbreviation": None,
        "govt_level": "central",
        "state_code": None,
        "primary_type": "scholarship",
        "purpose": None,
        "summary": (
            "Central scholarship for college and university students whose "
            "annual family income is up to Rs 4.5 lakh. Institution, course "
            "and other conditions are not checked here."
        ),
        "benefit_text": None,
        "amount_min": None,
        "amount_max": None,
        "interest_text": None,
        "tenure_text": None,
        "implementing_authority": None,
        "operational_status": "active",
        "application_window_text": None,
        "scheme_version": None,
        "status": "draft",
        "last_verified_on": None,
        "created_by": None,
    },
    {
        "name": "Top Class Education Scheme for SC Students",
        "abbreviation": None,
        "govt_level": "central",
        "state_code": None,
        "primary_type": "scholarship",
        "purpose": None,
        "summary": (
            "Central scholarship for Scheduled Caste students whose annual "
            "family income is up to Rs 8 lakh. Being on the "
            "notified-institution list, full-time study and other conditions "
            "are not checked here."
        ),
        "benefit_text": None,
        "amount_min": None,
        "amount_max": None,
        "interest_text": None,
        "tenure_text": None,
        "implementing_authority": None,
        "operational_status": "active",
        "application_window_text": None,
        "scheme_version": None,
        "status": "draft",
        "last_verified_on": None,
        "created_by": None,
    },
    {
        "name": (
            "PM YASASVI Central Sector Scheme of Top Class Education in "
            "College for OBC, EBC and DNT Students"
        ),
        "abbreviation": None,
        "govt_level": "central",
        "state_code": None,
        "primary_type": "scholarship",
        "purpose": None,
        "summary": (
            "Central scholarship meant for OBC, EBC and DNT students whose "
            "annual family income is up to Rs 2.5 lakh. Your social "
            "category, institution, course and other conditions are not "
            "checked here."
        ),
        "benefit_text": None,
        "amount_min": None,
        "amount_max": None,
        "interest_text": None,
        "tenure_text": None,
        "implementing_authority": None,
        "operational_status": "unclear",
        "application_window_text": None,
        "scheme_version": None,
        "status": "draft",
        "last_verified_on": None,
        "created_by": None,
    },
]

PROGRAM_CATEGORY_CODES: dict[str, str] = {
    "Pradhan Mantri MUDRA Yojana": "business",
    "PM SVANidhi": "business",
    "PM-KISAN": "agriculture",
    "PMFBY": "agriculture",
    "PM-Vidyalaxmi": "education",
    "Kisan Credit Card (KCC)": "agriculture",
    "Krishi Bhagya Yojane": "agriculture",
    "PM Vishwakarma": "business",
    (
        "Central Sector Scheme of Scholarship for College and "
        "University Students"
    ): "education",
    "Top Class Education Scheme for SC Students": "education",
    (
        "PM YASASVI Central Sector Scheme of Top Class Education in "
        "College for OBC, EBC and DNT Students"
    ): "education",
}

PROGRAM_SOURCE_SEEDS: dict[str, list[dict[str, object]]] = {
    "Pradhan Mantri MUDRA Yojana": [
        {
            "source_level": "O1",
            "title": (
                "Pradhan Mantri MUDRA Yojana - Department of Financial Services"
            ),
            "url": "https://financialservices.gov.in/node/3467",
            "section": "Loan categories and purpose",
            "date_accessed": date(2026, 12, 3),
        },
        {
            "source_level": "O1",
            "title": (
                "Pradhan Mantri Mudra Yojana (myScheme, Government of "
                "India portal)"
            ),
            "url": "https://www.myscheme.gov.in/schemes/pmmy",
            "section": (
                "Documents Required; Frequently Asked Questions"
            ),
            "date_accessed": date(2026, 12, 11),
        },
    ],
    "PM SVANidhi": [
        {
            "source_level": "O1",
            "title": (
                "PIB FAQ: PM SVANidhi - Advancing Financial Inclusion for "
                "Street Vendors (published 30 May 2026)"
            ),
            "url": (
                "https://www.pib.gov.in/FaqDetails.aspx?ModuleId=4"
                "&NoteId=158727&lang=1&reg=48"
            ),
            "section": "FAQ Q4, Q5, Q6, Q7, Q9, Q12",
            "date_accessed": date(2026, 12, 3),
        },
        {
            "source_level": "O1",
            "title": "PM SVANidhi Loan Operational Guidelines",
            "url": (
                "https://pmsvanidhi.mohua.gov.in/Default/ViewFile/"
                "?id=Loan+Operations+Guidelines.pdf&path=MiscFiles"
            ),
            "section": "4. Documents/ Information Required",
            "date_accessed": date(2026, 12, 11),
        },
        {
            "source_level": "O1",
            "title": "PM SVANidhi Scheme Guidelines",
            "url": (
                "https://www.mohua.gov.in/static/uploads/2026/01/"
                "bde957bc3a87fb001c05ddd09484edda.pdf"
            ),
            "section": (
                "4. Eligibility Criteria of Beneficiaries; Annexure A"
            ),
            "date_accessed": date(2026, 12, 11),
        },
    ],
    "PM-KISAN": [
        {
            "source_level": "O1",
            "title": (
                "PM-KISAN Scheme Operational Guidelines (Revised as on "
                "29.03.2020)"
            ),
            "url": (
                "https://pmkisan.gov.in/Documents/"
                "RevisedPM-KISANOperationalGuidelines(English).pdf"
            ),
            "section": "Sections 2, 3, 4.1",
            "date_accessed": date(2026, 12, 3),
        },
        {
            "source_level": "O1",
            "title": (
                "PIB Backgrounder: 24th Instalment of PM-KISAN "
                "(published 30 Oct 2026)"
            ),
            "url": (
                "https://www.pib.gov.in/PressReleseDetailm.aspx"
                "?PRID=2330414&reg=48&lang=2"
            ),
            "section": "Whole backgrounder",
            "date_accessed": date(2026, 12, 3),
        },
    ],
    "PMFBY": [
        {
            "source_level": "O1",
            "title": (
                "PIB Backgrounder: Pradhan Mantri Fasal Bima Yojana "
                "(published 29 Aug 2026)"
            ),
            "url": (
                "https://www.pib.gov.in/PressReleseDetailm.aspx"
                "?PRID=2304549&reg=48&lang=2"
            ),
            "section": (
                "Inclusive Coverage of Farmers; Progress and Achievements"
            ),
            "date_accessed": date(2026, 12, 3),
        },
    ],
    "PM-Vidyalaxmi": [
        {
            "source_level": "O1",
            "title": (
                "PM-Vidyalaxmi portal home page (data refreshed 3 Dec 2026)"
            ),
            "url": "https://pmvidyalaxmi.co.in/",
            "section": "Scheme Key Details",
            "date_accessed": date(2026, 12, 3),
        },
        {
            "source_level": "O1",
            "title": (
                "PM-Vidyalaxmi Scheme Guidelines (Department of Higher "
                "Education)"
            ),
            "url": (
                "https://education.gov.in/sites/upload_files/mhrd/files/"
                "document-reports/PM_Vidyalaxmi_Scheme_Guidelines.pdf"
            ),
            "section": "paras 10.4, 13.1, 17.6, 25.1, 25.2, 26.2",
            "date_accessed": date(2026, 12, 11),
        },
    ],
    "Kisan Credit Card (KCC)": [
        {
            "source_level": "O1",
            "title": (
                'PIB Backgrounder "Kisan Credit Card: Fueling Growth in '
                'Agriculture", 11 Mar 2026'
            ),
            "url": "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2238004",
            "section": None,
            "date_accessed": date(2026, 12, 4),
        },
        {
            "source_level": "O1",
            "title": "RBI 2026 Kisan Credit Card Directions",
            "url": (
                "https://rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=13522"
            ),
            "section": None,
            "date_accessed": date(2026, 12, 4),
        },
        {
            "source_level": "O1",
            "title": (
                "RBI (Commercial Banks - Kisan Credit Card Scheme) "
                "Directions, 2026"
            ),
            "url": (
                "https://www.rbi.org.in/scripts/FS_Notification.aspx"
                "?Id=13522"
            ),
            "section": (
                "Paras 29-30; applies to loans sanctioned from "
                "1 January 2027"
            ),
            "date_accessed": date(2026, 12, 11),
        },
    ],
    "Krishi Bhagya Yojane": [
        {
            "source_level": "O1",
            "title": (
                "Krishi Bhagya Yojane implementation guidelines 2026-27, "
                "Karnataka Department of Agriculture (document dated "
                "08.05.2026); portal home page"
            ),
            "url": "https://raitamitra.karnataka.gov.in/en",
            "section": None,
            "date_accessed": date(2026, 12, 4),
        },
    ],
    "PM Vishwakarma": [
        {
            "source_level": "O1",
            "title": "PM Vishwakarma - Frequently Asked Questions",
            "url": "https://pmvishwakarma.gov.in/Home/FAQ",
            "section": "FAQ Q1, Q3, Q5, Q9, Q10, Q12, Q16, Q17, Q18, Q24",
            "date_accessed": date(2026, 12, 6),
        },
        {
            "source_level": "O1",
            "title": "PM Vishwakarma portal home page",
            "url": "https://pmvishwakarma.gov.in/",
            "section": None,
            "date_accessed": date(2026, 12, 6),
        },
    ],
    (
        "Central Sector Scheme of Scholarship for College and "
        "University Students"
    ): [
        {
            "source_level": "O1",
            "title": (
                "National Scholarship Portal - All Scholarships "
                "(CSSS entry)"
            ),
            "url": "https://scholarships.gov.in/All-Scholarships",
            "section": "CSSS entry: scheme status",
            "date_accessed": date(2026, 12, 7),
        },
        {
            "source_level": "O1",
            "title": "CSSS scheme guidelines",
            "url": (
                "https://scholarships.gov.in/public/schemeGuidelines/"
                "CSSS_GUIDLINES_07022024_updated.pdf"
            ),
            "section": "Page 2, point 5 (income condition)",
            "date_accessed": date(2026, 12, 7),
        },
        {
            "source_level": "O1",
            "title": (
                "MyScheme - Central Sector Scheme of Scholarship for "
                "College and University Students"
            ),
            "url": "https://www.myscheme.gov.in/schemes/csss-cus",
            "section": "Documents Required",
            "date_accessed": date(2026, 12, 11),
        },
        {
            "source_level": "O1",
            "title": (
                "Department of School Education and Literacy - "
                "PIB release"
            ),
            "url": (
                "https://dsel.education.gov.in/sites/default/files/"
                "update/PIB2030218.pdf"
            ),
            "section": "OTR required for fresh applications",
            "date_accessed": date(2026, 12, 11),
        },
    ],
    "Top Class Education Scheme for SC Students": [
        {
            "source_level": "O1",
            "title": (
                "National Scholarship Portal - All Scholarships "
                "(Top Class SC entry)"
            ),
            "url": "https://scholarships.gov.in/All-Scholarships",
            "section": "Top Class SC entry: scheme status",
            "date_accessed": date(2026, 12, 7),
        },
        {
            "source_level": "O1",
            "title": (
                "Top Class Education Scheme for SC Students - guidelines"
            ),
            "url": (
                "https://scholarships.gov.in/public/schemeGuidelines/"
                "Top_Class_Education_Scheme_2018.pdf"
            ),
            "section": "Page 1, point 2.a (income and category condition)",
            "date_accessed": date(2026, 12, 7),
        },
        {
            "source_level": "O1",
            "title": (
                "National Scholarship Portal - Top Class Education "
                "Scheme for SC Students FAQ"
            ),
            "url": (
                "https://scholarships.gov.in/public/schemeGuidelines/"
                "Top_Class_Education_Scheme_2018_FAQ.pdf"
            ),
            "section": "Q9, Q14, Q15, Q17",
            "date_accessed": date(2026, 12, 11),
        },
        {
            "source_level": "O1",
            "title": (
                "Department of School Education and Literacy - "
                "PIB release"
            ),
            "url": (
                "https://dsel.education.gov.in/sites/default/files/"
                "update/PIB2030218.pdf"
            ),
            "section": "OTR required for fresh applications",
            "date_accessed": date(2026, 12, 11),
        },
    ],
    (
        "PM YASASVI Central Sector Scheme of Top Class Education in "
        "College for OBC, EBC and DNT Students"
    ): [
        {
            "source_level": "O1",
            "title": (
                "National Scholarship Portal - All Scholarships "
                "(YASASVI Top Class entry)"
            ),
            "url": "https://scholarships.gov.in/All-Scholarships",
            "section": (
                "YASASVI entry: scheme status "
                "(exact status line not captured)"
            ),
            "date_accessed": date(2026, 12, 7),
        },
        {
            "source_level": "O1",
            "title": (
                "PM YASASVI Top Class Education in College - guidelines"
            ),
            "url": (
                "https://scholarships.gov.in/public/schemeGuidelines/"
                "ApprovedmodifieddraftofTopClassCollege.pdf"
            ),
            "section": "Page 1, point 3(i) (income condition)",
            "date_accessed": date(2026, 12, 7),
        },
        {
            "source_level": "O1",
            "title": (
                "Department of School Education and Literacy - "
                "PIB release"
            ),
            "url": (
                "https://dsel.education.gov.in/sites/default/files/"
                "update/PIB2030218.pdf"
            ),
            "section": "OTR required for fresh applications",
            "date_accessed": date(2026, 12, 11),
        },
    ],
}

PROGRAM_DOCUMENT_SEEDS: dict[str, list[dict[str, object]]] = {
    (
        "Central Sector Scheme of Scholarship for College and "
        "University Students"
    ): [
        {
            "name": "Bank passbook",
            "purpose": "Bank account details for payment",
            "requirement": "mandatory",
        },
        {
            "name": "Aadhaar number",
            "purpose": (
                "Identity and payment to an Aadhaar-linked account"
            ),
            "requirement": "mandatory",
        },
        {
            "name": "Parental income certificate",
            "purpose": "Shows family income is within the limit",
            "requirement": "mandatory",
        },
        {
            "name": "Caste certificate",
            "purpose": "Only if claiming a reserved category",
            "requirement": "conditional",
        },
        {
            "name": "Disability certificate",
            "purpose": "Only if claiming disability reservation",
            "requirement": "conditional",
        },
    ],
    "Top Class Education Scheme for SC Students": [
        {
            "name": "SC certificate",
            "purpose": "Proves Scheduled Caste status",
            "requirement": "mandatory",
        },
        {
            "name": "Income certificate",
            "purpose": "Shows family income is within the limit",
            "requirement": "mandatory",
        },
        {
            "name": "Aadhaar",
            "purpose": "Identity verification",
            "requirement": "mandatory",
        },
        {
            "name": "Aadhaar-seeded bank account details",
            "purpose": "Scholarship is paid by DBT to this account",
            "requirement": "mandatory",
        },
        {
            "name": "Admission details",
            "purpose": "Proves admission to a notified institution",
            "requirement": "mandatory",
        },
        {
            "name": "Admission rank",
            "purpose": (
                "Used to rank applicants within the institution's slots"
            ),
            "requirement": "mandatory",
        },
        {
            "name": "Fee details",
            "purpose": "Used to calculate the tuition fee support",
            "requirement": "mandatory",
        },
        {
            "name": "Sibling affidavit",
            "purpose": "Benefits are limited to two siblings",
            "requirement": "mandatory",
        },
    ],
    (
        "PM YASASVI Central Sector Scheme of Top Class Education in "
        "College for OBC, EBC and DNT Students"
    ): [
        {
            "name": "Caste certificate",
            "purpose": "Proves OBC, EBC or DNT status",
            "requirement": "mandatory",
        },
        {
            "name": "Income certificate",
            "purpose": "Shows family income is within the limit",
            "requirement": "mandatory",
        },
        {
            "name": "Bank account details",
            "purpose": "Scholarship is paid by DBT to this account",
            "requirement": "mandatory",
        },
        {
            "name": "Admission rank",
            "purpose": (
                "Used to rank applicants within the institution's slots"
            ),
            "requirement": "mandatory",
        },
        {
            "name": "Fee details",
            "purpose": "Used to calculate the tuition fee support",
            "requirement": "mandatory",
        },
        {
            "name": "Sibling affidavit",
            "purpose": (
                "Submitted to your institution; benefits are limited "
                "to two siblings"
            ),
            "requirement": "mandatory",
        },
    ],
    "PM-Vidyalaxmi": [
        {
            "name": "Aadhaar",
            "purpose": (
                "Identity (KYC) for the interest subvention stage."
            ),
            "requirement": "mandatory",
        },
        {
            "name": "PAN card",
            "purpose": "KYC for the interest subvention stage.",
            "requirement": "mandatory",
        },
        {
            "name": "Address proof",
            "purpose": "KYC for the interest subvention stage.",
            "requirement": "mandatory",
        },
        {
            "name": "Previous qualifying mark sheets (self-attested)",
            "purpose": (
                "Academic record for the interest subvention stage."
            ),
            "requirement": "mandatory",
        },
        {
            "name": "Entrance exam result",
            "purpose": (
                "Shows admission through an entrance exam or merit."
            ),
            "requirement": "mandatory",
        },
        {
            "name": "Offer letter from the institution with fee structure",
            "purpose": "Shows admission and the course fees.",
            "requirement": "mandatory",
        },
        {
            "name": "Income certificate from the designated state authority",
            "purpose": (
                "Proof of annual family income for interest subvention. "
                "Not needed if the institution's certificate already "
                "covers it."
            ),
            "requirement": "conditional",
        },
        {
            "name": "Certificate from the institution (Annexure 6 format)",
            "purpose": (
                "Only if the institution already accepted some documents "
                "at admission; then only the remaining documents are "
                "submitted."
            ),
            "requirement": "conditional",
        },
        {
            "name": (
                "Self-declaration of no other scholarship or interest "
                "subvention (Annexure 7 format)"
            ),
            "purpose": (
                "Student's own declaration for the interest subvention "
                "stage."
            ),
            "requirement": "mandatory",
        },
    ],
    "Pradhan Mantri MUDRA Yojana": [
        {
            "name": "Proof of identity (self-attested)",
            "purpose": (
                "Voter ID, driving licence, PAN card, Aadhaar or passport."
            ),
            "requirement": "mandatory",
        },
        {
            "name": "Proof of residence",
            "purpose": (
                "Recent telephone, electricity or property tax receipt "
                "(not older than 2 months), Voter ID, Aadhaar or passport."
            ),
            "requirement": "mandatory",
        },
        {
            "name": "Two recent colour photographs",
            "purpose": "Not older than 6 months.",
            "requirement": "mandatory",
        },
        {
            "name": "Proof of identity and address of the business",
            "purpose": (
                "Licences, registration certificates or other ownership "
                "documents. Needed for Kishore and Tarun; for Shishu, "
                "only if the business has them."
            ),
            "requirement": "conditional",
        },
        {
            "name": (
                "Quotation and supplier details of machinery or items to "
                "be bought"
            ),
            "purpose": (
                "For Shishu loans: supplier name, machinery details and "
                "price."
            ),
            "requirement": "conditional",
        },
        {
            "name": "Bank account statement for the last six months",
            "purpose": (
                "For Kishore and Tarun loans, from the existing banker "
                "if any."
            ),
            "requirement": "conditional",
        },
        {
            "name": (
                "Last two years' balance sheets with income tax or sales "
                "tax returns"
            ),
            "purpose": "For Kishore and Tarun loans of Rs. 2 lakh and above.",
            "requirement": "conditional",
        },
        {
            "name": "Projected balance sheets",
            "purpose": (
                "For Kishore and Tarun loans of Rs. 2 lakh and above: "
                "one year for working capital, or the loan period for a "
                "term loan."
            ),
            "requirement": "conditional",
        },
        {
            "name": "Sales in the current financial year",
            "purpose": (
                "For Kishore and Tarun loans, up to the date of the "
                "application."
            ),
            "requirement": "conditional",
        },
        {
            "name": "Project report",
            "purpose": (
                "For Kishore and Tarun loans: technical and economic "
                "viability of the proposed project."
            ),
            "requirement": "conditional",
        },
        {
            "name": (
                "Memorandum and Articles of Association or Partnership "
                "Deed"
            ),
            "purpose": "For companies or partnership firms.",
            "requirement": "conditional",
        },
        {
            "name": "Asset and liability statement",
            "purpose": (
                "The lender may ask for it when there is no third-party "
                "guarantee."
            ),
            "requirement": "lender_specific",
        },
        {
            "name": "Other documents asked by the lender",
            "purpose": (
                "Each lending institution advises its own document list "
                "under its internal policies."
            ),
            "requirement": "lender_specific",
        },
    ],
    "PM SVANidhi": [
        {
            "name": (
                "Certificate of Vending, Identity Card or Letter of "
                "Recommendation"
            ),
            "purpose": (
                "Any one. Issued by the urban local body or Town Vending "
                "Committee; in census towns and peri-urban areas, a "
                "Letter of Recommendation approved by the Block "
                "Development Officer."
            ),
            "requirement": "mandatory",
        },
        {
            "name": "Aadhaar card",
            "purpose": (
                "Identity document. Vendors from Assam and Meghalaya "
                "without Aadhaar may use a Voter Identity Card."
            ),
            "requirement": "mandatory",
        },
        {
            "name": "Voter Identity Card",
            "purpose": (
                "Only for vendors from Assam and Meghalaya who do not "
                "have Aadhaar."
            ),
            "requirement": "conditional",
        },
    ],
    "Kisan Credit Card (KCC)": [
        {
            "name": (
                "Land record, tenancy certificate or equivalent "
                "certificate"
            ),
            "purpose": (
                "Taken once at the time of a fresh loan application, as "
                "per the bank's credit policy."
            ),
            "requirement": "mandatory",
        },
        {
            "name": "Certificate of crop cultivation",
            "purpose": (
                "For sharecroppers and oral lessees: issued by the local "
                "administration or panchayati raj institution."
            ),
            "requirement": "conditional",
        },
        {
            "name": "Affidavit of occupational status",
            "purpose": (
                "For sharecroppers and oral lessees who have difficulty "
                "getting certification, for loans up to Rs. 50,000. "
                "Gives details of land tilled and crops grown."
            ),
            "requirement": "conditional",
        },
    ],
}

PROGRAM_APPLICATION_STEP_SEEDS: dict[str, list[dict[str, object]]] = {
    (
        "Central Sector Scheme of Scholarship for College and "
        "University Students"
    ): [
        {
            "step_no": 1,
            "instruction": (
                "Complete One Time Registration (OTR) on the National "
                "Scholarship Portal, scholarships.gov.in."
            ),
        },
        {
            "step_no": 2,
            "instruction": (
                "Log in to NSP and start a fresh application for this "
                "scheme."
            ),
        },
        {
            "step_no": 3,
            "instruction": (
                "Fill in the form, upload the documents listed above, "
                "and submit."
            ),
        },
    ],
    "Top Class Education Scheme for SC Students": [
        {
            "step_no": 1,
            "instruction": (
                "Complete One Time Registration (OTR) on the National "
                "Scholarship Portal, scholarships.gov.in."
            ),
        },
        {
            "step_no": 2,
            "instruction": (
                "Log in to NSP and start a fresh application for this "
                "scheme."
            ),
        },
        {
            "step_no": 3,
            "instruction": (
                "Fill in the form, upload the documents listed above, "
                "and submit."
            ),
        },
        {
            "step_no": 4,
            "instruction": (
                "Your institute verifies the application and forwards "
                "it on NSP."
            ),
        },
    ],
    (
        "PM YASASVI Central Sector Scheme of Top Class Education in "
        "College for OBC, EBC and DNT Students"
    ): [
        {
            "step_no": 1,
            "instruction": (
                "Complete One Time Registration (OTR) on the National "
                "Scholarship Portal, scholarships.gov.in."
            ),
        },
        {
            "step_no": 2,
            "instruction": (
                "Log in to NSP and start a fresh application for this "
                "scheme."
            ),
        },
        {
            "step_no": 3,
            "instruction": (
                "Fill in the form, upload the documents listed above, "
                "and submit."
            ),
        },
        {
            "step_no": 4,
            "instruction": (
                "Your institute verifies the application on NSP and "
                "forwards it to the Ministry."
            ),
        },
    ],
    "PM-Vidyalaxmi": [
        {
            "step_no": 1,
            "instruction": (
                "Sign up on the PM-Vidyalaxmi portal "
                "(pmvidyalaxmi.co.in) and create a login."
            ),
        },
        {
            "step_no": 2,
            "instruction": (
                "Fill the education loan application form on the portal "
                "and declare your annual family income. No income "
                "certificate is uploaded at this stage."
            ),
        },
        {
            "step_no": 3,
            "instruction": (
                "If the Department of Higher Education informs you after "
                "your loan is sanctioned, apply for interest subvention "
                "on the same portal using your login and upload the "
                "documents listed above."
            ),
        },
    ],
    "Pradhan Mantri MUDRA Yojana": [
        {
            "step_no": 1,
            "instruction": (
                "Approach a branch of a lending institution (bank, small "
                "finance bank, NBFC or microfinance institution) and fill "
                "its application form for your loan category."
            ),
        },
        {
            "step_no": 2,
            "instruction": (
                "Submit the form with the documents listed above. Loan "
                "terms follow the lending institution's own policies."
            ),
        },
    ],
    "PM SVANidhi": [
        {
            "step_no": 1,
            "instruction": (
                "Get a Certificate of Vending, Identity Card or Letter of "
                "Recommendation. In statutory towns the Town Vending "
                "Committee or urban local body issues it; in census towns "
                "and peri-urban areas the Block Development Office issues "
                "the Letter of Recommendation."
            ),
        },
    ],
}

BENEFIT_VARIANT_SEEDS: dict[str, list[dict[str, object]]] = {
    "Pradhan Mantri MUDRA Yojana": [
        {
            "label": "Shishu",
            "amount_text": "Up to Rs 50,000",
            "conditions_json": {"loan_amount_max": 50000},
        },
        {
            "label": "Kishor",
            "amount_text": "Above Rs 50,000, up to Rs 5 lakh",
            "conditions_json": {
                "loan_amount_min_exclusive": 50000,
                "loan_amount_max": 500000,
            },
        },
        {
            "label": "Tarun",
            "amount_text": "Above Rs 5 lakh, up to Rs 10 lakh",
            "conditions_json": {
                "loan_amount_min_exclusive": 500000,
                "loan_amount_max": 1000000,
            },
        },
        {
            "label": "Tarun Plus",
            "amount_text": (
                "Above Rs 10 lakh, up to Rs 20 lakh. Only for borrowers who "
                "took and successfully repaid an earlier Tarun loan."
            ),
            "conditions_json": {
                "loan_amount_min_exclusive": 1000000,
                "loan_amount_max": 2000000,
                "requires_repaid_tarun_loan": True,
            },
        },
    ],
    "PM SVANidhi": [
        {
            "label": "First loan",
            "amount_text": "Rs 15,000",
            "conditions_json": {"loan_amount_max": 15000},
        },
        {
            "label": "Second loan",
            "amount_text": "Rs 25,000",
            "conditions_json": {
                "loan_amount_max": 25000,
                "requires_timely_repayment_of_previous_loan": True,
            },
        },
        {
            "label": "Third loan",
            "amount_text": "Rs 50,000",
            "conditions_json": {
                "loan_amount_max": 50000,
                "requires_timely_repayment_of_previous_loan": True,
            },
        },
    ],
    "PM-KISAN": [
        {
            "label": "Annual income support",
            "amount_text": (
                "Rs 6,000 per year in three equal instalments of Rs 2,000, "
                "transferred by Direct Benefit Transfer to Aadhaar-seeded "
                "bank accounts."
            ),
        },
    ],
    "PMFBY": [
        {
            "label": "Crop insurance",
            "amount_text": (
                "Crop insurance against drought, floods, cyclones, hailstorms, "
                "pests, diseases, prevented sowing and some post-harvest "
                "losses. Farmer premium: max 2% (Kharif), 1.5% (Rabi) for "
                "foodgrain and oilseeds; max 5% for commercial and "
                "horticultural crops."
            ),
        },
    ],
    "PM-Vidyalaxmi": [
        {
            "label": "Education loan",
            "amount_text": VIDYALAXMI_LOAN_AMOUNT_TEXT,
        },
        {
            "label": "3% interest subvention",
            "amount_text": (
                "3% interest subvention on education loans up to Rs 10 lakh "
                "for students with annual family income up to Rs 8 lakh."
            ),
            "conditions_json": {
                "annual_family_income_max": 800000,
                "loan_amount_max": 1000000,
            },
        },
        {
            "label": "Full interest subvention",
            "amount_text": (
                "Full interest subvention for students from families with "
                "annual income up to Rs 4.5 lakh."
            ),
            "conditions_json": {"annual_family_income_max": 450000},
        },
    ],
    "Kisan Credit Card (KCC)": [
        {
            "label": "Flexible limit for marginal farmers",
            "amount_text": (
                "Flexible limit of Rs 10,000 to Rs 50,000 for marginal "
                "farmers, fixed for a period of 5 years"
            ),
        },
        {
            "label": "Concessional interest on short-term crop loans",
            "amount_text": (
                "Short-term agri-loans up to Rs 3 lakh at 7% interest; "
                "additional 3% subvention for timely repayment, reducing the "
                "effective rate to 4%"
            ),
        },
        {
            "label": "Collateral-free credit",
            "amount_text": (
                "Loans up to Rs 2 lakh per borrower without collateral "
                "(raised from Rs 1.6 lakh, effective 1 January 2025)"
            ),
        },
    ],
    "Krishi Bhagya Yojane": [
        {
            "label": "Field bund and farm pond",
            "amount_text": "80% subsidy (General); 90% (SC/ST)",
        },
        {
            "label": "Polythene lining of the farm pond",
            "amount_text": (
                "80% subsidy, maximum Rs 70,000 (General); 90%, maximum "
                "Rs 80,000 (SC/ST)"
            ),
        },
        {
            "label": "Diesel, petrol or solar pump set (up to 10 HP)",
            "amount_text": (
                "80% subsidy (General); 90% (SC/ST); Rs 30,000 incentive for "
                "farmers using a solar pump set"
            ),
        },
        {
            "label": "GI wire fencing around the farm pond",
            "amount_text": "40% subsidy (General); 50% (SC/ST)",
        },
        {
            "label": "Micro irrigation (drip or sprinkler)",
            "amount_text": (
                "90% subsidy, through PM-RKVY-PDMC / Atal Bhu Jal guidelines"
            ),
        },
    ],
    "PM Vishwakarma": [
        {
            "label": "Initial Enterprise Development Loan",
            "amount_text": (
                "Up to Rs 1,00,000, collateral-free, for a tenure of 18 months"
            ),
            "conditions_json": {"loan_amount_max": 100000},
        },
        {
            "label": "Second loan tranche",
            "amount_text": (
                "Up to Rs 2,00,000 for skilled beneficiaries who maintain a "
                "standard loan account and use digital transactions or "
                "complete Advanced Skill Training"
            ),
        },
        {
            "label": "Toolkit incentive",
            "amount_text": "Up to Rs 15,000 at the start of Basic Training",
        },
        {
            "label": "Training stipend",
            "amount_text": "Rs 500 per day during training",
        },
        {
            "label": "Digital transaction incentive",
            "amount_text": (
                "Re 1 per transaction, up to 100 transactions per month, "
                "credited by Direct Benefit Transfer"
            ),
        },
    ],
}

ELIGIBILITY_RULE_SEEDS: dict[str, list[dict[str, object]]] = {
    "Pradhan Mantri MUDRA Yojana": [
        {
            "question_key": "business_sector",
            "operator": "in",
            "value_json": [
                "manufacturing", "trading", "services", "agri_allied",
            ],
            "source_section": "Loan categories and purpose",
            "description": (
                "Your business activity must be non-farm: manufacturing, "
                "trading, services, or allied activities such as dairy, "
                "poultry and beekeeping."
            ),
        },
        {
            "question_key": "loan_amount_needed",
            "operator": "lte",
            "value_json": 2000000,
            "source_section": "Loan categories and purpose",
            "description": "The loan you need must be up to Rs 20 lakh.",
        },
    ],
    "PM SVANidhi": [
        {
            "question_key": "business_sector",
            "operator": "in",
            "value_json": ["street_vending"],
            "source_section": "FAQ Q5",
            "description": (
                "Street vendor: sells goods or services to the public in a "
                "street, footpath or pavement, from a temporary structure or "
                "by moving from place to place (PIB FAQ Q5)."
            ),
        },
        {
            "question_key": "loan_amount_needed",
            "operator": "lte",
            "value_json": 50000,
            "source_section": "FAQ Q6",
            "description": "The loan you need must be up to Rs 50,000 (PIB FAQ Q6).",
        },
    ],
    "PM-KISAN": [
        {
            "question_key": "owns_agricultural_land",
            "operator": "in",
            "value_json": ["yes"],
            "source_section": "Guidelines Section 3",
            "description": (
                "Family must own cultivable agricultural land as per land "
                "records of the State/UT."
            ),
        },
    ],
    "PMFBY": [
        {
            "question_key": "farming_status",
            "operator": "in",
            "value_json": [
                "owner_cultivator", "tenant_or_sharecropper",
            ],
            "source_section": "PIB Backgrounder, Inclusive Coverage of Farmers",
            "description": (
                "You must farm the land as an owner, or as a tenant or "
                "sharecropper, and hold valid land documents, a tenure "
                "agreement or a sowing certificate as your State requires."
            ),
        },
    ],
    "PM-Vidyalaxmi": [
        {
            "question_key": "admitted_to_quality_institution",
            "operator": "in",
            "value_json": ["yes"],
            "source_section": "Scheme Key Details, Eligible Institute/College",
            "description": QUALITY_INSTITUTION_RULE_DESCRIPTION,
        },
    ],
    "Kisan Credit Card (KCC)": [
        {
            "question_key": "farming_status",
            "operator": "in",
            "value_json": [
                "owner_cultivator", "tenant_or_sharecropper",
            ],
            "description": (
                "Owner-cultivators, tenant farmers, oral lessees and "
                "sharecroppers are covered."
            ),
        },
    ],
    "Krishi Bhagya Yojane": [
        {
            "question_key": "farming_status",
            "operator": "in",
            "value_json": [
                "owner_cultivator", "tenant_or_sharecropper",
            ],
            "description": (
                "Guidelines accept applications from interested farmers; a "
                "cultivated land parcel (RTC/Pahani) is required."
            ),
        },
    ],
    "PM Vishwakarma": [
        {
            "question_key": "age",
            "operator": "gte",
            "value_json": 18,
            "source_section": "FAQ Q5",
            "description": (
                "The minimum age is 18 years on the date of registration."
            ),
        },
        {
            "question_key": "loan_amount_needed",
            "operator": "lte",
            "value_json": 100000,
            "source_section": "FAQ Q9",
            "description": (
                "The initial Enterprise Development Loan is up to Rs 1,00,000."
            ),
        },
    ],
    (
        "Central Sector Scheme of Scholarship for College and "
        "University Students"
    ): [
        {
            "question_key": "annual_family_income",
            "operator": "lte",
            "value_json": 450000,
            "source_section": "Guidelines page 2, point 5",
            "description": (
                "Your total annual family income must be up to Rs 4.5 lakh."
            ),
        },
    ],
    "Top Class Education Scheme for SC Students": [
        {
            "question_key": "social_category",
            "operator": "in",
            "value_json": ["sc"],
            "source_section": "Guidelines page 1, point 2.a",
            "description": (
                "Your social category must be Scheduled Caste (SC)."
            ),
        },
        {
            "question_key": "annual_family_income",
            "operator": "lte",
            "value_json": 800000,
            "source_section": "Guidelines page 1, point 2.a",
            "description": (
                "Your total annual family income must be up to Rs 8 lakh."
            ),
        },
    ],
    (
        "PM YASASVI Central Sector Scheme of Top Class Education in "
        "College for OBC, EBC and DNT Students"
    ): [
        {
            "question_key": "annual_family_income",
            "operator": "lte",
            "value_json": 250000,
            "source_section": "Guidelines page 1, point 3(i)",
            "description": (
                "Your total annual family income must be up to Rs 2.5 lakh."
            ),
        },
    ],
}


def assert_dev_database(session: Session) -> None:
    """Exit with code 2 unless the session is connected to jansahay_dev."""
    actual_name = session.execute(text("SELECT current_database()")).scalar_one()
    if actual_name != DEV_DATABASE_NAME:
        print(
            f"Refusing to seed: connected database is '{actual_name}', "
            f"expected '{DEV_DATABASE_NAME}'.",
            file=sys.stderr,
        )
        sys.exit(2)


def _require_category_id(session: Session, code: str) -> int:
    """Return the category id for a code, raising if it is missing."""
    category_id = session.scalar(select(Category.id).where(Category.code == code))
    if category_id is None:
        raise RuntimeError(f"category '{code}' not found; seed categories first")
    return category_id


def _require_program_id(session: Session, name: str) -> int:
    """Return the program id for a name, raising if it is missing."""
    program_id = session.scalar(select(Program.id).where(Program.name == name))
    if program_id is None:
        raise RuntimeError(f"program '{name}' not found after seeding")
    return program_id


def _require_question_id(session: Session, field_key: str) -> int:
    """Return the question id for a field key, raising if it is missing."""
    question_id = session.scalar(
        select(Question.id).where(Question.field_key == field_key)
    )
    if question_id is None:
        raise RuntimeError(
            f"question '{field_key}' not found; seed questions first"
        )
    return question_id


def seed_categories(session: Session) -> tuple[int, int]:
    """Insert missing categories; return (inserted, skipped)."""
    inserted = 0
    skipped = 0
    for code, name, display_order in CATEGORY_SEEDS:
        exists = session.scalar(select(Category.id).where(Category.code == code))
        if exists is not None:
            skipped += 1
            continue
        session.add(Category(code=code, name=name, display_order=display_order))
        inserted += 1
    session.flush()
    return inserted, skipped


def seed_questions(session: Session) -> tuple[int, int]:
    """Insert missing questions; return (inserted, skipped)."""
    inserted = 0
    skipped = 0
    seeds: list[tuple[str, str, str, str, int, str | None]] = [
        (field_key, answer_type, label, why_we_ask, display_order, None)
        for field_key, answer_type, label, why_we_ask, display_order
        in QUESTION_SEEDS
    ]
    seeds.extend(CATEGORY_QUESTION_SEEDS)
    for (
        field_key,
        answer_type,
        label,
        why_we_ask,
        display_order,
        category_code,
    ) in seeds:
        exists = session.scalar(
            select(Question.id).where(Question.field_key == field_key)
        )
        if exists is not None:
            skipped += 1
            continue
        session.add(
            Question(
                field_key=field_key,
                category_id=(
                    None
                    if category_code is None
                    else _require_category_id(session, category_code)
                ),
                label=label,
                why_we_ask=why_we_ask,
                answer_type=answer_type,
                options_json=QUESTION_OPTIONS.get(field_key),
                display_order=display_order,
            )
        )
        inserted += 1
    session.flush()
    return inserted, skipped


def seed_category_groups(session: Session) -> tuple[int, int, int]:
    """Ensure groups exist and assign mapped categories that are still NULL."""
    inserted = 0
    skipped = 0
    for code, name, display_order in CATEGORY_GROUP_SEEDS:
        exists = session.scalar(
            select(CategoryGroup.id).where(CategoryGroup.code == code)
        )
        if exists is not None:
            skipped += 1
            continue
        session.add(
            CategoryGroup(code=code, name=name, display_order=display_order)
        )
        inserted += 1
    session.flush()

    assigned = 0
    for category_code, group_code in CATEGORY_GROUP_ASSIGNMENTS.items():
        group_id = session.scalar(
            select(CategoryGroup.id).where(CategoryGroup.code == group_code)
        )
        if group_id is None:
            continue
        category = session.scalar(
            select(Category).where(Category.code == category_code)
        )
        if category is None or category.category_group_id is not None:
            continue
        category.category_group_id = group_id
        assigned += 1
    session.flush()
    return inserted, skipped, assigned


def update_common_question_order(session: Session) -> int:
    """Keep existing common questions in the seeded display order."""
    updated = 0
    for (
        field_key,
        _answer_type,
        _label,
        _why_we_ask,
        display_order,
    ) in QUESTION_SEEDS:
        question = session.scalar(
            select(Question).where(Question.field_key == field_key)
        )
        if question is not None and question.display_order != display_order:
            question.display_order = display_order
            updated += 1
    if updated:
        session.flush()
    return updated


def update_business_sector_option(session: Session) -> int:
    """Append the street_vending option to an existing row; return 1 if changed."""
    question = session.scalar(
        select(Question).where(Question.field_key == "business_sector")
    )
    if question is None:
        return 0
    options = list(question.options_json or [])
    if any(option.get("value") == "street_vending" for option in options):
        return 0
    street_vending = next(
        option
        for option in QUESTION_OPTIONS["business_sector"]
        if option["value"] == "street_vending"
    )
    question.options_json = options + [street_vending]
    session.flush()
    return 1


def update_user_visible_wording(session: Session) -> int:
    """Apply the current wording to the four changed seed fields.

    The seeder only inserts missing rows, so rows that already exist keep
    their old text. This step updates those four fields in place and is
    safe to run more than once: a second run finds nothing to change.
    """
    updated = 0

    question = session.scalar(
        select(Question).where(
            Question.field_key == "admitted_to_quality_institution"
        )
    )
    if question is not None and question.label != QUALITY_INSTITUTION_LABEL:
        question.label = QUALITY_INSTITUTION_LABEL
        updated += 1

    svanidhi = session.scalar(
        select(Program).where(Program.name == "PM SVANidhi")
    )
    if (
        svanidhi is not None
        and svanidhi.benefit_text != SVANIDHI_BENEFIT_TEXT
    ):
        svanidhi.benefit_text = SVANIDHI_BENEFIT_TEXT
        updated += 1

    vidyalaxmi = session.scalar(
        select(Program).where(Program.name == "PM-Vidyalaxmi")
    )
    if vidyalaxmi is not None:
        variant = session.scalar(
            select(BenefitVariant).where(
                BenefitVariant.program_id == vidyalaxmi.id,
                BenefitVariant.label == "Education loan",
            )
        )
        if (
            variant is not None
            and variant.amount_text != VIDYALAXMI_LOAN_AMOUNT_TEXT
        ):
            variant.amount_text = VIDYALAXMI_LOAN_AMOUNT_TEXT
            updated += 1

        if question is not None:
            rule = session.scalar(
                select(EligibilityRule).where(
                    EligibilityRule.program_id == vidyalaxmi.id,
                    EligibilityRule.question_id == question.id,
                )
            )
            if (
                rule is not None
                and rule.description
                != QUALITY_INSTITUTION_RULE_DESCRIPTION
            ):
                rule.description = QUALITY_INSTITUTION_RULE_DESCRIPTION
                updated += 1

    session.flush()
    return updated


def seed_programs(session: Session) -> tuple[int, int]:
    """Insert missing programs; return (inserted, skipped)."""
    inserted = 0
    skipped = 0
    for seed in PROGRAM_SEEDS:
        existing = session.scalar(
            select(Program.id).where(Program.name == str(seed["name"]))
        )
        if existing is not None:
            skipped += 1
            continue
        session.add(
            Program(
                category_id=_require_category_id(
                    session,
                    PROGRAM_CATEGORY_CODES.get(str(seed["name"]), "business"),
                ),
                **seed,
            )
        )
        inserted += 1
    session.flush()
    return inserted, skipped


def seed_program_sources(session: Session) -> tuple[int, int]:
    """Insert missing sources for every program; return counts."""
    inserted = 0
    skipped = 0
    for program_name, seeds in PROGRAM_SOURCE_SEEDS.items():
        program_id = _require_program_id(session, program_name)
        for seed in seeds:
            exists = session.scalar(
                select(ProgramSource.id).where(
                    ProgramSource.program_id == program_id,
                    ProgramSource.url == str(seed["url"]),
                )
            )
            if exists is not None:
                skipped += 1
                continue
            session.add(ProgramSource(program_id=program_id, **seed))
            inserted += 1
    session.flush()
    return inserted, skipped


def seed_program_documents(session: Session) -> tuple[int, int]:
    """Insert missing documents for every program; return counts."""
    inserted = 0
    skipped = 0
    for program_name, seeds in PROGRAM_DOCUMENT_SEEDS.items():
        program_id = _require_program_id(session, program_name)
        for seed in seeds:
            exists = session.scalar(
                select(Document.id).where(
                    Document.program_id == program_id,
                    Document.name == str(seed["name"]),
                )
            )
            if exists is not None:
                skipped += 1
                continue
            session.add(Document(program_id=program_id, **seed))
            inserted += 1
    session.flush()
    return inserted, skipped


def seed_program_application_steps(session: Session) -> tuple[int, int]:
    """Insert missing application steps for every program; return counts."""
    inserted = 0
    skipped = 0
    for program_name, seeds in PROGRAM_APPLICATION_STEP_SEEDS.items():
        program_id = _require_program_id(session, program_name)
        for seed in seeds:
            exists = session.scalar(
                select(ApplicationStep.id).where(
                    ApplicationStep.program_id == program_id,
                    ApplicationStep.step_no == int(seed["step_no"]),
                )
            )
            if exists is not None:
                skipped += 1
                continue
            session.add(ApplicationStep(program_id=program_id, **seed))
            inserted += 1
    session.flush()
    return inserted, skipped


def seed_benefit_variants(session: Session) -> tuple[int, int]:
    """Insert missing benefit variants for every program; return counts."""
    inserted = 0
    skipped = 0
    for program_name, seeds in BENEFIT_VARIANT_SEEDS.items():
        program_id = _require_program_id(session, program_name)
        for seed in seeds:
            exists = session.scalar(
                select(BenefitVariant.id).where(
                    BenefitVariant.program_id == program_id,
                    BenefitVariant.label == str(seed["label"]),
                )
            )
            if exists is not None:
                skipped += 1
                continue
            session.add(BenefitVariant(program_id=program_id, **seed))
            inserted += 1
    session.flush()
    return inserted, skipped


def seed_eligibility_rules(session: Session) -> tuple[int, int]:
    """Insert missing eligibility rules for every program; return counts."""
    inserted = 0
    skipped = 0
    for program_name, seeds in ELIGIBILITY_RULE_SEEDS.items():
        program_id = _require_program_id(session, program_name)
        for seed in seeds:
            question_id = _require_question_id(
                session, str(seed["question_key"])
            )
            exists = session.scalar(
                select(EligibilityRule.id).where(
                    EligibilityRule.program_id == program_id,
                    EligibilityRule.question_id == question_id,
                )
            )
            if exists is not None:
                skipped += 1
                continue
            session.add(
                EligibilityRule(
                    program_id=program_id,
                    question_id=question_id,
                    operator=str(seed["operator"]),
                    value_json=seed["value_json"],
                    is_mandatory=True,
                    is_exclusion=False,
                    applies_when_json=None,
                    description=str(seed["description"]),
                    source_section=seed.get("source_section"),
                    verification_status="verified",
                )
            )
            inserted += 1
    session.flush()
    return inserted, skipped


def main() -> None:
    """Seed reference data for the supported schemes in one transaction."""
    engine = create_engine(settings.DATABASE_URL, pool_pre_ping=True)
    try:
        with Session(engine) as session:
            assert_dev_database(session)
            try:
                counts: dict[str, tuple[int, int]] = {
                    "categories": seed_categories(session),
                }
                (
                    groups_inserted,
                    groups_skipped,
                    groups_assigned,
                ) = seed_category_groups(session)
                counts["questions"] = seed_questions(session)
                question_order_updated = update_common_question_order(session)
                questions_updated = update_business_sector_option(session)
                counts["programs"] = seed_programs(session)
                counts["program_sources"] = seed_program_sources(session)
                counts["documents"] = seed_program_documents(session)
                counts["application_steps"] = (
                    seed_program_application_steps(session)
                )
                counts["benefit_variants"] = seed_benefit_variants(session)
                counts["eligibility_rules"] = seed_eligibility_rules(session)
                wording_updated = update_user_visible_wording(session)
                session.commit()
            except Exception:
                session.rollback()
                raise
    finally:
        engine.dispose()

    for table in (
        "categories",
        "questions",
        "programs",
        "program_sources",
        "documents",
        "application_steps",
        "benefit_variants",
        "eligibility_rules",
    ):
        inserted, skipped = counts[table]
        if table == "questions":
            print(
                f"{table}: inserted {inserted}, skipped {skipped}, "
                f"updated {questions_updated}, "
                f"reordered {question_order_updated}"
            )
        else:
            print(f"{table}: inserted {inserted}, skipped {skipped}")
        if table == "categories":
            print(
                f"category_groups: inserted {groups_inserted}, "
                f"skipped {groups_skipped}, assigned {groups_assigned}"
            )

    print(f"user_visible_wording: updated {wording_updated}")


if __name__ == "__main__":
    main()
