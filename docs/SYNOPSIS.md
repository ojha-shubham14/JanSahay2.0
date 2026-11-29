JanSahay Synopsis

Markdown copy of the submitted synopsis (source of truth for scope). Figures 4.1, 4.2 and 6.1 are images in the original .docx and are not included here. Note: in Table 7.1 the Rule Engine start date "30/12/26" is a typo, probably 30/11/26.

Mini-project Group No:

Mini-project [BCS586] Synopsis on

JanSahay: A Rule-Based Platform for Government Financial Assistance Scheme Discovery and Eligibility Matching


Name of the Mini-project Guide with Designation: Rakshitha BT, Assistant Professor

Signature of the Mini-project Guide with Date:

Abstract

Government financial assistance schemes for education, business and agriculture are spread across several central and state portals, each with its own eligibility conditions, documents and application steps. As a result, many students, entrepreneurs and farmers fail to identify the schemes they qualify for and miss benefits meant for them. Existing platforms give users little visibility into why they are or are not eligible, and research systems that use language models to judge eligibility risk errors in conditions that are legally exact. This mini-project presents JanSahay, a platform that matches user profiles with Karnataka and central schemes using a transparent, rule-based and source-linked approach. The user selects a need and answers a short questionnaire, and a deterministic matching engine evaluates the answers against structured eligibility rules entered from official government sources. A rule-based design is used so that every result is explainable and reproducible. For each scheme, the platform shows which conditions were met or not met, along with benefits, required documents, application steps and official links, while a login-protected admin panel keeps the scheme data verified and auditable. The first version covers about five schemes per need across education, business and agriculture. It is built with React, TypeScript and Tailwind CSS, FastAPI and PostgreSQL, and matching correctness will be validated against test profiles with expected outcomes. Results are shown as “potentially eligible”, since final approval rests with the government. The rule schema is data-driven, so other states can be added with minimal code changes.

1. Introduction

Governments in India have long used financial assistance schemes to support education, small businesses and farming. Earlier, information about these schemes reached people mainly through government offices, notices and paper-based application processes. With the growth of e-governance and the Digital India programme, departments began publishing scheme details and accepting applications on their own online portals. In 2022, myScheme was launched as a national platform that brings together the schemes of the Centre and the States and Union Territories, to reduce the time and effort of searching many departmental websites. Today, citizens can find scheme information online, but the number of schemes and the variety of their eligibility conditions keep growing.

Existing systems include departmental portals, which hold information about their own schemes, and the myScheme platform, which brings central and state schemes together and supports eligibility checking. Researchers have also proposed recommendation systems that match user profiles to schemes using machine learning and language models. Some prototypes list explainable recommendations only as future work, some depend on language models whose answers about exact conditions can be inaccurate, and rule-based explainable checkers have so far been demonstrated for a limited set of scheme groups and the document formats of a single state. This makes it worthwhile to study a focused platform that shows the outcome of each eligibility condition together with its official source.

The problem addressed in this mini-project is the lack of a transparent, source-linked way to match a user’s answers against the eligibility conditions of Karnataka and central schemes. JanSahay is proposed as a web platform for education, business and agriculture schemes that evaluates a questionnaire with predefined deterministic rules and shows, for each scheme, the conditions met or not met, benefits, required documents, application steps and official links. Results are presented as “potentially eligible”, since the final decision rests with the government. By making each result traceable to an official source, the platform helps users understand and trust scheme information, and the design can be extended to other states later.

2. Literature Survey

Priyadarshini et al. (2026), in "AI-Based Government Scheme Recommender System using Artificial Intelligence for Personalized Welfare Assistance", present a React, Django REST Framework and PostgreSQL platform that matches user profiles with government scheme criteria [1]. However, explainable AI is listed as future work, with no measured accuracy reported. JanSahay provides rule-by-rule explanations using deterministic eligibility rules.
Sreejesh et al. (2026), in "CivicAI: AI-Based Government Scheme Eligibility Checker", propose a deterministic rule engine that evaluates eligibility parameters and generates a checklist, tested on 250 sample certificates [2]. However, its accuracy depends on stored rules and its coverage focuses on Tamil Nadu and Central Government schemes. JanSahay extends this approach to Karnataka and Central Government schemes with official source links and verification dates.
Sheriff et al. (2026), in "Government Schemes Recommendation with Multi-Language Chatbot Using RAG Vector Search and Conversational AI", combine semantic search, rule-based filtering and a language-model chatbot for scheme recommendations [3]. However, limited filtering attributes and potentially inaccurate generated guidance may affect eligibility information. JanSahay uses deterministic rules for all eligibility decisions, avoiding AI-generated eligibility judgments.
Said (2025), in "On Explaining Recommendations with Large Language Models: A Review", reviews six studies and highlights that language-model explanations provide perceived rather than technically verifiable transparency [4]. Since the studies focus on general recommendation domains, JanSahay provides traceable explanations directly from individual rule-evaluation outcomes for government scheme eligibility.
Sunny and Sivan-Sevilla (2026), in "A Neuro-Symbolic Framework for Legal Accountability in Public-Sector AI", present a framework using legally cited rules and a solver to verify explanations, evaluated on 50 California CalFresh cases [5]. However, it is task-specific and does not recommend schemes. JanSahay adopts source-cited eligibility rules for Indian government schemes, linking results to official sources.

3. Objectives

The objectives of the mini-project that need to be achieved are as follows:

Scheme Data Collection: Collect eligibility criteria, benefits, income limits and age conditions of Karnataka State and Central Government schemes from official sources.
Database Design: Design a structured database for schemes, eligibility rules, questions, required documents, application steps and official source links.
Dynamic Questionnaire: Develop a questionnaire that asks only relevant questions based on the user's selected need, avoiding unnecessary inputs.
Rule-Based Eligibility Engine: Implement a deterministic rule engine that evaluates user answers against predefined scheme rules without relying on AI-generated decisions.
Eligibility Classification: Classify schemes as potentially eligible, not eligible or more information needed based on user answers and predefined eligibility rules.
Explainable Results and Ranking: Provide rule-by-rule explanations for eligibility results and rank potentially eligible schemes using optional criteria, displaying relevant benefits and eligibility details.
User Interface and Admin Panel: Develop a user-friendly React and TypeScript interface to display scheme details, benefits, documents, application steps and official links. Provide a login-protected admin panel to manage scheme data and maintain an audit log of changes.
Testing and Validation: Test the rule engine and user interface using pytest and Vitest, including boundary cases, to verify eligibility results, input handling and classification accuracy.

4. Proposed Methodology

JanSahay follows a rule-based, layered approach in four steps, and the overall system is shown in Figure 4.1.

Step 1, scheme data collection. About five schemes per need (education, business and agriculture) are selected from central and Karnataka government sources. An admin enters each scheme with its eligibility conditions as separate rules, benefits, documents, steps, channels and sources, together with the access date and the date a person last verified the page. A scheme is published only after its rules are verified, and no live connection to government systems is used.

Step 2, data storage. Data is stored in PostgreSQL 16 through SQLAlchemy, with Alembic migrations. Programs, rules, the questions each rule checks, documents, steps, channels, sources and an admin audit log are kept in separate tables, so the questionnaire and the rule engine share the same field names.

<img src="media/image1.png" style="width:5.54096in;height:4.59686in" />

Figure 4.1: System architecture of JanSahay

Step 3, rule based matching. The user selects a need and answers the common and need-specific questions. The backend loads the published, active central and Karnataka schemes of that need and evaluates each rule, skipping rules that do not apply. A scheme is “not eligible” if a mandatory rule fails or an exclusion applies; otherwise “more information needed” if a mandatory answer is missing; otherwise “potentially eligible”. A failed rule is therefore never hidden by missing data. Potentially eligible schemes are ranked by the number of optional rules met, with alphabetical order used to break ties.

<img src="media/image4.png" style="width:5.85976in;height:2.92988in" alt="Rule-matching workflow of JanSahay 2.0" />

Figure 4.2: Rule-matching workflow of JanSahay

Step 4, presentation and testing. A React, TypeScript and Tailwind CSS interface shows results, reasons, benefits, documents, steps and official links, with a note that final approval rests with the government. A login-protected admin panel manages the data and records every change in an audit log. The rule engine is tested with boundary cases (pytest) and the interface with Vitest. Version 1 has no public login, stores no user answers and is English only.

5. Requirements

<span class="smallcaps">5.1.</span> Functional requirements<span class="smallcaps">:</span>

Let the user select a need (education, business or agriculture in version 1).
Ask common questions and need specific questions, showing conditional questions only when relevant.
Validate answers by type (number, text, yes/no, single or multiple choice).
Load only published, active central and Karnataka schemes of the chosen need.
Evaluate eligibility rules deterministically, including exclusion rules and rules that apply only in some cases.
Classify each scheme as not eligible, more information needed or potentially eligible, in that order of precedence.
Rank eligible schemes by optional rules met, with ties broken alphabetically.
Explain every result by showing each rule as met, not met or unknown in plain language.
Show benefits, required documents, application steps, application channels, official source links and the last verified date.
Hide the Apply button for schemes that have no direct application channel.
Provide admin login and management of schemes, rules, documents, steps, channels and sources.
Record every admin change in an append-only audit log.

<span class="smallcaps">5.2.</span> Non-functional requirements:

Determinism: the same answers always produce the same results.
Traceability: every published scheme has at least one official source with an access date.
Security: admin passwords stored only as hashes, admin routes protected and all inputs validated.
Privacy: user answers are not stored in version 1.
Performance (target, to be measured): results within about 2 seconds for the planned number of schemes.
Usability: plain language, a short “why we ask” line for questions and a layout that works on phones and desktops.
Maintainability: schema changes through migrations, rules stored as data and automated tests for the rule engine.
Honesty: results are always labelled “potentially eligible”, with a note that final approval rests with the government.

5.3. Software requirements:

Windows, Linux or macOS for development, with Git and a code editor.
Node.js with npm, Vite, React, TypeScript and Tailwind CSS.
Python with FastAPI and Pydantic, and an ASGI server to run the backend.
SQLAlchemy and Alembic.
PostgreSQL 16.
pytest for backend tests and Vitest for frontend tests.
A modern web browser, and dbFigure.io for the ER Figure.

5.4. Hardware requirements:

Internet connection for reading official sources.
For users: any device with a modern web browser.

5.5. Other requirements:

Access to official central and Karnataka government pages for scheme data.
Regular manual re-verification of scheme data, with the date recorded.

6. Deliverables and Use cases

6.1. Deliverables

The deliverables of the mini-project are listed below. As implementation is just starting, each is marked as in progress or planned.

Synopsis and literature survey (in progress): Synopsis with a survey of existing scheme recommendation and rule-based eligibility systems.
Requirements specification (in progress): Functional and non-functional requirements for Education, Business and Agriculture schemes of Karnataka and the central government.
Architecture and database design (planned): Three-tier design (React, FastAPI, PostgreSQL) with the data model and API flow.
Verified scheme dataset (planned): Scheme records compiled only from official government sources.
Rule-based eligibility engine (planned): Deterministic matching of user profiles to schemes, with explainable results.
Web frontend (planned): Responsive interface built with React, TypeScript, Tailwind CSS and Vite.
Backend REST API (planned): FastAPI services using SQLAlchemy and Alembic for scheme search and eligibility matching.
Test suite (planned): pytest for the backend and Vitest for the frontend.
Project report and final demonstration (planned): Final report and a working demo of the integrated system.

6.2. Use cases

JanSahay has two kinds of users. A public user finds schemes and reads the reasons behind each result, and an admin keeps the scheme data correct and verified. The use cases are described in Table 6.2 and shown in Figure 6.1.

Table 6.2: Description of use cases

ID	Use case	Actor	Description
UC1	Select a need	Public user	Chooses education, business or agriculture.
UC2	Answer questionnaire	Public user	Answers common and need specific questions,conditional questions appear only when relevant.
UC3	View eligibility results	Public user	Sees each scheme as potentially eligible, not eligible or more information needed, with rule-by-rule reasons.
UC4	View scheme details	Public user	Sees benefits, documents, steps, application channels, sources and the last verified date.
UC5	Log in	Admin	Signs in to the admin panel.
UC6	Manage schemes and rules	Admin	Adds or edits schemes, rules, documents, steps, channels and sources.
UC7	Verify, publish or archive	Admin	Marks rules as verified and publishes a scheme, or archives it.
UC8	View audit log	Admin	Reviews who changed which scheme and when.
<img src="media/image2.png" style="width:4.69792in;height:2.46099in" alt="Use case diagram of JanSahay 2.0" />

Figure 6.1: Use case Figure of JanSahay

Scenario 1 (public user). A student selects Education and answers the common and education questions. The platform shows each scheme as not eligible, more information needed or potentially eligible, with the conditions met or failed and the official links.

Scenario 2 (admin). An admin logs in, adds a scheme with its rules and sources, marks the rules as verified and publishes it. The change is recorded in the audit log.

7. Gantt Chart:

Table 7.1 lists the planned tasks and shows them on a timeline. Dates are expected dates in 2026 and may be preponed or postponed based on college requirements.

Table 7.1: Project schedule of JanSahay

Task	Start Date	End Date	Duration	Dependencies
Topic Selection and Problem Definition	06/10/26	13/10/26	8 Days	-
Literature Review	14/10/26	27/10/26	14 Days	Problem Definition & Identification
Synopsis and PPT Preparation	07/11/26	14/11/26	8 Days	Literature Review
Synopsis Presentation	16/11/26	20/11/26	5 Days	Synopsis and PPT Presentation
Requirement Finalization	21/11/26	23/11/26	3 Days	Synopsis Presentation
Data Collection and Rule Encoding	24/11/26	27/11/26	4 Days	Requirement Finalization
Architecture and Database Design	21/11/26	01/12/26	11 Days	Requirement Finalization
Frontend Development	24/11/26	27/11/26	4 Days	Requirement Finalization
Backend Development	28/11/26	09/12/26	12 Days	Architecture Database Design
Rule Engine Development	30/12/26	06/12/26	7 Days	Database Design, Data Collection
Frontend–Backend Integration	04/12/26	07/12/26	4 Days	Frontend, Backend, Rule Engine
Testing and Debugging	08/12/26	10/12/26	3 Days	Frontend-Backend Integration
Final Documentation	09/12/26	12/12/26	4 Days	Testing and Debugging
Final Review and Demonstration	13/12/26	13/12/26	1 Day	All Tasks
				

8. References

[1] A. S. Priyadarshini, B. V. Lipika, A. L. Manmohan, K. K. Mohit, and N. Pallavi, “AI-based government scheme recommender system using artificial intelligence for personalized welfare assistance,” Int. J. Eng. Res. Technol. (IJERT), vol. 15, no. 8, Aug. 2026, Paper ID IJERTV15IS080161.

[2] M. P. Sreejesh, M. P. Vishal Kumar, and K. Usha Rani, “CivicAI: AI-based government scheme eligibility checker,” Int. J. Innov. Res. Sci. Eng. Technol. (IJIRSET), vol. 15, no. 10, pp. 12842–12849, Oct. 2026, doi: 10.15680/IJIRSET.2026.1510058.

[3] F. A. Sheriff M., P. Varun, and V. Kavitha, “Government schemes recommendation with multi-language chatbot using RAG vector search and conversational AI,” Int. J. Multidiscip. Res. (IJFMR), vol. 8, no. 3, May–Jun. 2026, Paper ID IJFMR260379624.

[4] A. Said, “On explaining recommendations with large language models: A review,” Front. Big Data, vol. 7, Art. no. 1505284, Jan. 2025, doi: 10.3389/fdata.2024.1505284.

[5] A. D. Sunny and I. Sivan-Sevilla, “A neuro-symbolic framework for legal accountability in public-sector AI,” in Proc. ACM Conf. Fairness, Accountability, Transparency (FAccT’26), Montreal, QC, Canada, 2026, doi: 10.1145/3805689.3812335.

[6] National e-Governance Division, “myScheme”, NeGD, Ministry of Electronics and Information Technology, Government of India. [Online]. Available: https://negd.gov.in/our_projects/myscheme/. [Accessed: Nov. 14, 2026].