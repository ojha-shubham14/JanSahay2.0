# JanSahay Learning Handbook — Full Text Reference

> Source: `JanSahay Handbook (MAIN).pdf` (141 pages).
> This file contains the text extracted from all 141 pages, in original page order.
> Use the original PDF for visual layout, diagrams, screenshots, and exact page appearance.
> Page numbers below refer to the PDF page order.

## Contents

- Pages 1–141: Complete handbook text, including overview, foundations, all 34 implementation steps, exercises, knowledge checks, answer key, glossary, common errors, and resource index.

---

## PDF Page 1

JANSAHAY 2.0 | BCS586 MINI-PROJECT




JanSahay
Learning Handbook
Textbook-style, step-by-step, simple Hinglish mein


10 foundation chapters + 34 project steps + exercises, checks aur answer key




 01                 02                 03                 04                  05            06
 Overview           Foundations        Database           Backend             Frontend      Security




Prepared for Shubh | 29 Nov 2026
React + TypeScript + Tailwind | FastAPI + Pydantic | SQLAlchemy + Alembic | PostgreSQL 16


Tip: Contents ke links, left bookmarks aur har page ke tick-boxes use karo.

---

## PDF Page 2

JanSahay Learning Handbook                                                                            How to use this handbook




How to use this handbook
Ye handbook ek textbook + step-by-step tutorial + progress tracker hai. Maqsad: tum har roz ek hi task
padho, practice karo, aur agle task par badho - bina kho gaye. Har concept simple Hinglish mein hai:
pehle MySQL/C++ wali cheez se analogy, phir asli definition.



          1. UNDERSTAND                                   2. APPLY                                     3. MASTER
       Concept scratch se seekho                    Actual code mein dekho                       Docs padho, khud practice



                     Figure: Har task ke liye teen levels. Poora course khatam karke build mat shuru karo.


Har task ka same page structure
 #        Section                               Kya milega

 01       Kya seekhenge?                        Ek-do line mein goal

 02       Prerequisites                         Pehle kya aana chahiye (clickable links)

 03       Concept explanation                   Saral explanation, analogy, diagram

 04       Detailed code                         Asli code + line-by-line table

 05       JanSahay mein use                     Is project mein kahan lagta hai

 06       External resources                    Official docs ke links

 07       Practical exercise                    Khud karne wala chhota kaam

 08       Common mistakes                       Aam galtiyan

 09       Knowledge check                       3 sawaal; answers last mein

 10       Completion checklist                  5 tick-boxes (interactive)


  Padhne ke 4 niyam
  • Ek din, ek task. 30-60 minute: concept padho, code khud type karo, exercise karo.
  • 10 tutorials padhke shuru mat karo. Sirf wahi concept padho jo abhi ke task ko chahiye; gehra jaana ho to docs
      par wapas aao.
  • Samajhke likho. Bina samjhe copy-paste mat karo - tum project ko bina AI ke explain aur debug kar paoge tab hi
      panel mein safe ho.
  • Har task ke baad checklist tick karo. Progress tracker page par ek nazar mein dikhega.


  Interactive features
  Contents aur prerequisites ke links, left bookmarks, har page par 'Contents' link, clickable resource links, aur tick-boxes.
  Dhyan: tick-boxes (form fields) sab PDF readers mein save nahi hote; Adobe Acrobat ya kisi compatible reader mein
  test karo. Links aur bookmarks lagbhag har reader mein chalte hain.




                                                                                   Page 2                              Contents

---

## PDF Page 3

JanSahay Learning Handbook                                                 Contents




Contents
How to use this handbook                                                         2
Progress tracker                                                                 5
Part 01 - Project overview                                                       7
Part 02 - Foundations                                                           10
   F1. Python classes aur objects                                               11
   F2. Inheritance, modules aur imports                                         14
   F3. Type hints aur decorators                                                17
   F4. Exceptions (try / except)                                                20
   F5. venv, pip, requirements aur .env                                         22
   F6. SQL refresher: JOIN, FK, constraints, index, transaction                 24
   F7. HTTP, REST aur JSON                                                      27
   F8. Security basics: hashing, JWT, secrets                                   30
   F9. Git: branch, commit, merge                                               33
   F10. JavaScript aur TypeScript essentials                                    35
Part 03 - Database development                                                  38
   Step 1. Base: SQLAlchemy ki registry                                         40
   Step 2. Category model                                                       43
   Step 3. Program model                                                        46
   Step 4. Question model                                                       49
   Step 5. AdminUser model                                                      52
   Step 6. benefit_components aur benefit_variants                              55
   Step 7. eligibility_rules: engine jo padhta hai                              57
   Step 8. documents (tum khud likhoge)                                         60
   Step 9. application_steps aur application_channels                           62
   Step 10. program_sources aur audit_log                                       64
   Step 11. Alembic: migrations aur CHECK constraints                           66
   Step 12. Model tests (jansahay_test, rollback per test)                      69
   Step 13. Seed: categories aur questions                                      72
   Step 14. Seed: 9 verified schemes                                            74
Part 04 - Backend development                                                   76
   Step 15. Pydantic schemas                                                    77
   Step 16. Routes: categories aur programs                                     80
   Step 17. Questions endpoint, path params aur 404                             83
   Step 18. Program detail endpoint                                             85
   Step 19. Swagger check aur API tests                                         87
   Step 20. Rule format aur teen states                                         90
   Step 21. evaluate_rule aur evaluate_program                                  92
   Step 22. Precedence, ranking, explanations                                   95
   Step 23. POST /api/v1/match                                                  97
   Step 24. Engine unit tests                                                   99
Part 05 - Frontend development                                                 101
   Step 25. types/ aur typed API client                                        102
   Step 26. Need selection page                                                105
   Step 27. Questions form aur conditional fields                              108


                                                                  Page 3   Contents

---

## PDF Page 4

JanSahay Learning Handbook                                         Contents


   Step 28. Results page: labels aur reasons                           111
   Step 29. Detail page aur hidden Apply                               113
   Step 30. CORS wiring aur Vitest tests                               115
Part 06 - Security aur completion                                      118
   Step 31. Admin login (hashed password + JWT)                        119
   Step 32. Program CRUD aur publish rules                             122
   Step 33. Audit log: ek change, ek row                               124
   Step 34. README, Decisions.md, demo profiles, report                126
Answer key                                                             129
Glossary                                                               135
Common errors aur fixes                                                137
Resource index                                                         138




                                                          Page 4   Contents

---

## PDF Page 5

JanSahay Learning Handbook                                                                                       Progress tracker




Progress tracker
Jab ek task poora ho jaye (concept + code + exercise + checks), uska box tick karo. Naam par click karke seedha us page par
jao.

Part 02 - Foundations
 Task                                                                                     Time                          Done

 F1. Python classes aur objects                                                           30-40 min

 F2. Inheritance, modules aur imports                                                     40-50 min

 F3. Type hints aur decorators                                                            45-60 min

 F4. Exceptions (try / except)                                                            25-30 min

 F5. venv, pip, requirements aur .env                                                     40-50 min

 F6. SQL refresher: JOIN, FK, constraints, index, transaction                             60 min

 F7. HTTP, REST aur JSON                                                                  45 min

 F8. Security basics: hashing, JWT, secrets                                               40-50 min

 F9. Git: branch, commit, merge                                                           40 min

 F10. JavaScript aur TypeScript essentials                                                90 min


Part 03 - Database development
 Task                                                                                     Time                          Done

 Step 1. Base: SQLAlchemy ki registry                                                     30-45 min

 Step 2. Category model                                                                   40-50 min

 Step 3. Program model                                                                    50-60 min

 Step 4. Question model                                                                   50 min

 Step 5. AdminUser model                                                                  35-45 min

 Step 6. benefit_components aur benefit_variants                                          40 min

 Step 7. eligibility_rules: engine jo padhta hai                                          60 min

 Step 8. documents (tum khud likhoge)                                                     30-40 min

 Step 9. application_steps aur application_channels                                       45-55 min

 Step 10. program_sources aur audit_log                                                   45 min

 Step 11. Alembic: migrations aur CHECK constraints                                       90 min

 Step 12. Model tests (jansahay_test, rollback per test)                                  75 min

 Step 13. Seed: categories aur questions                                                  50 min

 Step 14. Seed: 9 verified schemes                                                        Multi-day (research)




                                                                                 Page 5                                Contents

---

## PDF Page 6

JanSahay Learning Handbook                                                    Progress tracker


Part 04 - Backend development
 Task                                                            Time                Done

 Step 15. Pydantic schemas                                       60 min

 Step 16. Routes: categories aur programs                        75 min

 Step 17. Questions endpoint, path params aur 404                60 min

 Step 18. Program detail endpoint                                75 min

 Step 19. Swagger check aur API tests                            75 min

 Step 20. Rule format aur teen states                            60 min

 Step 21. evaluate_rule aur evaluate_program                     90 min

 Step 22. Precedence, ranking, explanations                      75 min

 Step 23. POST /api/v1/match                                     75 min

 Step 24. Engine unit tests                                      90 min


Part 05 - Frontend development
 Task                                                            Time                Done

 Step 25. types/ aur typed API client                            60 min

 Step 26. Need selection page                                    75 min

 Step 27. Questions form aur conditional fields                  90 min

 Step 28. Results page: labels aur reasons                       75 min

 Step 29. Detail page aur hidden Apply                           75 min

 Step 30. CORS wiring aur Vitest tests                           75 min


Part 06 - Security aur completion
 Task                                                            Time                Done

 Step 31. Admin login (hashed password + JWT)                    Multi-hour

 Step 32. Program CRUD aur publish rules                         Multi-hour

 Step 33. Audit log: ek change, ek row                           60 min

 Step 34. README, Decisions.md, demo profiles, report            Multi-day




                                                        Page 6                      Contents

---

## PDF Page 7

JanSahay Learning Handbook                                                                             Part 01: Project overview


PART 01


Project overview
Big picture: JanSahay kya hai, kaise chalta hai, aur tum ise kaise banaoge.


JanSahay kya hai?
JanSahay ek need-first platform hai jo logon ko India mein sarkari financial madad (scholarships,
business loans/subsidies, farmer schemes) dhoondhne mein madad karta hai - bina scheme ka naam
jaane. User apni zaroorat chunta hai, kuch sawaalon ke jawab deta hai, aur system batata hai kaun si
schemes ke liye wo potentially eligible ho sakta hai.


          1. NEED                       2. QUESTIONS                       3. RESULTS                        4. DETAIL
    Education / Business /           common + need-specific               rule engine ka                 benefits, docs, steps,
         Agriculture                     + conditional                   explained verdict                channels, sources



                                    Figure: User flow - Need -> Questions -> Results -> Detail


Teen hard truths (kabhi mat todna)
 Truth                                        Matlab

 Kabhi approve / guarantee nahi               Result hamesha potentially eligible. Final decision government ka.

 Missing answer != eligible                   Jawab nahi diya to rule NEEDS_VERIFICATION banta hai.

 AI eligibility decide nahi karta             Sirf deterministic rule engine: same input, same output.



Scope: kya banega, kya nahi
 Scope mein (mini-project)                                              Frozen (build mat karo)

 3 needs: education, business, agriculture; pehle 9 schemes (har        User accounts, saved profiles, alerts
 need ki 3, kam se kam 1 central + 1 Karnataka)

 Common + need-specific + conditional questions                         Browse/search page, EMI calculator, recycling
                                                                        guide, civic-issue router

 Rule engine, ranking, rule-by-rule explanation                         Deployment, Hindi/Kannada, koi bhi AI feature

 Benefits, documents, steps, channels (Apply hide), sources,            Public login (answers store nahi hote)
 last-verified

 Minimal admin: login, add/publish, audit log

 pytest (backend) + Vitest (frontend); English only



Architecture




                                                                                     Page 7                              Contents

---

## PDF Page 8

JanSahay Learning Handbook                                                                                 Part 01: Project overview




                                                          React (browser)
                                                       user ko page dikhata hai

                   JSON over HTTP

                                                     FastAPI (Python server)
                                                   request leta hai, JSON deta hai

            Python objects (models)

                                                       SQLAlchemy (ORM)
                                                        Python class <-> table
                                                                                                                        metadata padhta hai

                           SQL text
                                                                                                                Alembic
                                                        psycopg 3 (driver)
                                                                                                            schema ka version
                                                Python se PostgreSQL tak connection
                                                                                                             control (git jaisa)
           network (localhost:5432)

                                                   PostgreSQL 16 (database)
                                                  tables + rows yahin store hote hain
                                                                                                                        tables badalta hai


                   Figure: Poora backend stack. Request upar se neeche jaati hai, data neeche se upar aata hai.

Project ka folder layout
 JanSahay/
   docs/er-diagram.dbml       <- DB ka single source of truth (12 tables)
   backend/
     app/{routers,schemas,services,matching,models,core}
     tests/
     migrations/              <- Alembic (abhi configure nahi hua)
   frontend/
     src/{pages,components,api,types,hooks}


Stack aur conventions (fixed)
 Layer                    Choice

 Frontend                 React 19 + TypeScript (strict, no any) + Tailwind v4 + Vite; Vitest + React Testing Library

 Backend                  Python 3.14, FastAPI, Pydantic v2, SQLAlchemy 2.1, Alembic 1.20, psycopg 3

 Database                 PostgreSQL 16

 Rules                    API prefix /api/v1; error body {error:{code,message,fields}}; type hints everywhere; sab SQL
                          SQLAlchemy se; secrets sirf .env mein; har schema change ka Alembic migration




         Part 02                      Part 03                       Part 04                 Part 05                    Part 06
    Foundations                 Database (1-14)             Backend + Engine (15-24)    Frontend (25-30)        Security + Done (31-34)




                              yahan ho abhi (F3)           dil ka kaam: engine


                               Figure: Poora raasta. Abhi tum Part 03 (Database) ke beech mein ho.




                                                                                         Page 8                               Contents

---

## PDF Page 9

JanSahay Learning Handbook                                                                       Part 01: Project overview



  Abhi tum kahan ho?
  Done: FastAPI skeleton (health route + 1 test), React + TS + Tailwind + Vitest scaffold (+ 1 test), aur 4 models
  (Category, AdminUser, Question, Program). Baaki: 8 models, Alembic + migration, DB tests, rule engine, routers,
  schemas, frontend pages, seed data. docs/er-diagram.dbml hi database ka source of truth hai (purani F3-plan.md
  ignore karo).




                                                                              Page 9                            Contents

---

## PDF Page 10

JanSahay Learning Handbook                                                            Part 02: Foundations


PART 02



Foundations
Python, SQL, HTTP, security, Git, JS/TS - jo jaanna zaroori hai


Is part ke 10 chapters wo basics hain jo aage ke har step mein kaam aate hain. Tumhe C++, basic Python
aur basic MySQL aate hain - isliye har chapter wahin se shuru hota hai. Chapters ko jaldi mein mat
nikalna: F3 (type hints, decorators), F6 (SQL) aur F8 (security) khaas zaroori hain.

Is part ke chapters
 • Chapter F1: Python classes aur objects - 30-40 min
 • Chapter F2: Inheritance, modules aur imports - 40-50 min
 • Chapter F3: Type hints aur decorators - 45-60 min
 • Chapter F4: Exceptions (try / except) - 25-30 min
 • Chapter F5: venv, pip, requirements aur .env - 40-50 min
 • Chapter F6: SQL refresher: JOIN, FK, constraints, index, transaction - 60 min
 • Chapter F7: HTTP, REST aur JSON - 45 min
 • Chapter F8: Security basics: hashing, JWT, secrets - 40-50 min
 • Chapter F9: Git: branch, commit, merge - 40 min
 • Chapter F10: JavaScript aur TypeScript essentials - 90 min




                                                                      Page 10                   Contents

---

## PDF Page 11

JanSahay Learning Handbook                                                                            Part 02: Foundations


FOUNDATIONS - CHAPTER F1


Python classes aur objects
Estimated study time: 30-40 min


01 Kya seekhenge? (What are we learning?)
Class kya hoti hai, object kaise banta hai, __init__ aur self ka matlab. SQLAlchemy ke saare models
isi idea pe khade hain.

02 Prerequisites
 • C++ classes/structs (tumhe aata hai) (tumhe aata hai)

03 Concept explanation
Class ek blueprint hai (naksha), aur object us naksha se bana asli ghar. Class Scheme likhne se kuch
nahi banta; Scheme(...) likhne se ek object banta hai jisme apna data hota hai.

C++ mein tum fields pehle declare karte ho (int age;). Python mein fields declare nahi hote - jab tum
self.age = 18 likhte ho tab wo object ke andar ban jaata hai. Isliye Python mein __init__
(constructor) mein saari fields set karna ek achhi aadat hai.

self C++ ke this jaisa hai, bas Python mein tumhe use har method ke pehle parameter ke roop mein
khud likhna padta hai. s.label() likhne par Python andar se Scheme.label(s) chalata hai - isi liye
self milta hai.

Python mein private/public keywords nahi hain. Convention: jo naam _ se shuru ho, usse 'andar ki
cheez' maano.


           class Scheme                        Scheme('Demo', 'central')                   Scheme('Other', 'state')
                blueprint                               object #1                                  object #2




  Picture it:
  Class = Maruti ka design drawing. Object = showroom mein khadi ek asli gaadi, jiska apna number plate (data) hai.
  Drawing ek hai, gaadiyan kai.



04 Detailed code
scheme_demo.py

  class Scheme:
      def __init__(self, name: str, level: str) -> None:
          self.name = name
          self.level = level

       def label(self) -> str:
           return f"{self.name} ({self.level})"



  s = Scheme("Demo scheme", "central")
  print(s.name)      # Demo scheme
  print(s.label())   # Demo scheme (central)




Chapter F1: Python classes aur objects                                        Page 11                           Contents

---

## PDF Page 12

JanSahay Learning Handbook                                                                               Part 02: Foundations


Line-by-line explanation
 Code                                                 Matlab (Hinglish mein)

 class Scheme:                                        Naya type banaya. C++ ka class Scheme { ... };.

 def __init__(self, name, level)                      Constructor. Object bante hi apne aap chalta hai. self = ye naya
                                                      object.

 self.name = name                                     Object ke andar field name bana di aur value rakh di.

 def label(self) -> str:                              Method. -> str = type hint: ye string wapas dega (F3 mein detail).

 s = Scheme("Demo scheme", "central")                 Object banaya. Andar __init__ chala.

 print(s.label())                                     Method call. self khud pass ho jaata hai.



05 JanSahay mein ye kaise use hota hai
Jab aage tum Category(code='education', name='Education') likhoge, wo bhi ek aisa hi object
hoga - bas uske fields database table ke columns se jude honge.

06 External learning resources
 • Python Tutorial - Classes
    https://docs.python.org/3/tutorial/classes.html

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Ek class Rule banao jisme field_key aur operator ho, aur ek method describe() jo 'age gte' jaisa text return
  kare. Do object banao aur dono print karo.



08 Common mistakes

  Dhyan rakho:
  • self likhna bhool jaana: def label(): likhne par TypeError aata hai.
  • s.label likh diya (bina bracket) - method print hota hai, call nahi hota.
  • Class aur object mix karna: Scheme.name nahi, s.name (object ka field).



09 Knowledge check
 1. self kisse milta-julta hai C++ mein?
 2. Python mein fields kahan banti hain?
 3. Class aur object mein fark?
Answers dekho (Answer key, page 129)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya


Chapter F1: Python classes aur objects                                           Page 12                           Contents

---

## PDF Page 13

JanSahay Learning Handbook                                                     Part 02: Foundations



     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Chapter F1: Python classes aur objects                               Page 13             Contents

---

## PDF Page 14

JanSahay Learning Handbook                                                                                 Part 02: Foundations


FOUNDATIONS - CHAPTER F2


Inheritance, modules aur imports
Estimated study time: 40-50 min


01 Kya seekhenge? (What are we learning?)
Ek class dusri se kaise inherit karti hai, files ke beech import kaise chalta hai, __init__.py kya karta
hai.

02 Prerequisites
 • Python classes aur objects (page 11)

03 Concept explanation
Inheritance = child class ko parent ki cheezein free mein milti hain. C++ ka class B : public A
Python mein class B(A): hai. Tumhare project mein Category(Base), Program(Base) sab Base se
inherit karte hain - isi se SQLAlchemy ko pata chalta hai ki ye models hain.

Module = ek .py file. Package = folder jisme __init__.py ho. #include ki jagah Python mein import
hota hai, aur header/source ka alag jhanjhat nahi: ek hi file mein definition hoti hai.

from app.models.base import Base ka matlab: folder app -> models -> file base.py kholo aur
usme se Base naam utha lo. Ye isliye chalta hai kyunki tum backend folder se Python chalate ho (aur
pytest.ini mein pythonpath = . likha hai).

models/__init__.py ek 'dukaan ka counter' hai: wo sab models import karke __all__ mein list kar
deta hai, taaki dusri jagah se bas from app.models import Base, Category likhna pade. Bonus:
is import se saare models register bhi ho jaate hain (Step 1 mein dekhoge).

  Picture it:
  Package = file cabinet, module = ek file folder, import = 'wo folder cabinet se nikalo'. Circular import = do log ek dusre
  ka form bharne ka wait kar rahe hain, koi shuru hi nahi kar paata.



04 Detailed code
inheritance_demo.py

  class Base:
      def hello(self) -> str:
          return "common code"



  class Category(Base):                   # Category ko Base ki cheezein mil gayi
      pass



  c = Category()
  print(c.hello())                        # common code
  print(isinstance(c, Base))              # True




Chapter F2: Inheritance, modules aur imports                                       Page 14                            Contents

---

## PDF Page 15

JanSahay Learning Handbook                                                                                   Part 02: Foundations


Line-by-line explanation
 Code                                                         Matlab (Hinglish mein)

 class Base:                                                  Parent class. Common kaam yahan.

 class Category(Base):                                        Child class - bracket mein parent ka naam.

 c.hello()                                                    Category mein hello nahi likha, par Base se mil gaya.

 isinstance(c, Base)                                          Check: kya c Base ka bhi ek roop hai? True.



05 JanSahay mein ye kaise use hota hai
Project mein actual imports: from app.models.base import Base (category.py mein) aur from
app.models import Base, Category, ... (jahan sab chahiye). Aage ke chapters me yahi pattern
baar-baar milega.

06 External learning resources
 • Python Tutorial - Modules
    https://docs.python.org/3/tutorial/modules.html
 • Python Tutorial - Classes (Inheritance)
    https://docs.python.org/3/tutorial/classes.html#inheritance

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Ek folder demo/ banao, usme __init__.py, a.py (class A) aur b.py (class B(A)) rakho. Bahar se from demo.b
  import B chalao. Phir __init__.py hata ke dekho kya hota hai.



08 Common mistakes

  Dhyan rakho:
  • Python ko galat folder se chalana: ModuleNotFoundError: app. Hamesha backend se chalao.
  • Do files ka ek dusre ko import karna (circular import). Hal: common cheez teesri file (jaise base.py) mein rakho.
  • Model file bana li par __init__.py mein import nahi kiya - metadata mein table nahi aati.



09 Knowledge check
 1. C++ ke #include ki jagah Python mein kya?
 2. __init__.py ka kaam?
 3. class Category(Base) mein bracket ka matlab?
Answers dekho (Answer key, page 129)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki


Chapter F2: Inheritance, modules aur imports                                            Page 15                        Contents

---

## PDF Page 16

JanSahay Learning Handbook                                                     Part 02: Foundations



     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Chapter F2: Inheritance, modules aur imports                         Page 16             Contents

---

## PDF Page 17

JanSahay Learning Handbook                                                                                Part 02: Foundations


FOUNDATIONS - CHAPTER F3


Type hints aur decorators
Estimated study time: 45-60 min


01 Kya seekhenge? (What are we learning?)
int, str | None, list[int] jaise hints kya hain aur kaun inhe padhta hai; decorator (@app.get) kya
hota hai.

02 Prerequisites
 • Python classes aur objects (page 11)

03 Concept explanation
Type hint = variable ya function ke saath likha 'type ka ishara': age: int = 18, def f(x: str) ->
bool. C++ mein compiler galat type pe error deta hai; Python mein runtime pe kuch nahi hota. Tum
age: int = 'abc' likh sakte ho aur Python chup rahega.

Phir hint ka fayda? Dusre tools use padhte hain: VS Code (warning dikhata hai), Pydantic (input validate
karta hai), FastAPI (request/response samajhta hai), aur SQLAlchemy (Mapped[str | None] padhkar
column ka NULL-hona samajhta hai). Isliye is project mein 'type hints everywhere' rule hai.

str | None = 'string ya None' (C++ std::optional<std::string>). list[str] = strings ki list.
dict[str, str] = key-value dono string (jaise health route ka return type).

Decorator = function ke upar @naam likhna. Matlab: 'is function ko ek aur function se lapet do'. Macro ki
tarah text replace nahi hota - runtime pe function ko wrap ya register kiya jaata hai. @app.get('/path')
function ko FastAPI ke routing table mein jod deta hai.


     @app.get('/api/v1/health')                    FastAPI routing table                         GET /api/v1/health
                decorator                                mein entry                              aaye to function chale




  Picture it:
  Decorator = gift wrapping. Andar ka gift (function) wahi hai, par upar se wrapper (extra kaam) chipka diya: ya to extra
  kaam kar do, ya kisi register mein naam likh do.



04 Detailed code
decorator_demo.py

  def shout(func):
      def wrapper():
          print("before")
          func()
          print("after")
      return wrapper



  @shout
  def hello():
      print("hello")



  hello()


Chapter F3: Type hints aur decorators                                            Page 17                              Contents

---

## PDF Page 18

JanSahay Learning Handbook                                                                             Part 02: Foundations


  # before
  # hello
  # after


Line-by-line explanation
 Code                                                Matlab (Hinglish mein)

 def shout(func):                                    Ek function jo dusra function (func) leta hai.

 def wrapper():                                      Andar ek naya function jo purane ke aage-peeche kaam jodta hai.

 return wrapper                                      Naya (lapeta hua) function wapas.

 @shout                                              Ye hello = shout(hello) ke barabar hai.

 hello()                                             Ab asli hello nahi, wrapper chalta hai.



05 JanSahay mein ye kaise use hota hai
Project ki main.py mein: @app.get("/api/v1/health") ke neeche def health_check() ->
dict[str, str]. Decorator route register karta hai; type hint FastAPI ko response ka shape batata hai.

06 External learning resources
 • Python typing - docs
    https://docs.python.org/3/library/typing.html
 • FastAPI - Python Types Intro
    https://fastapi.tiangolo.com/python-types/

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Ek decorator log_call likho jo function chalne se pehle uska naam print kare (func.__name__). Do functions pe
  lagao. Phir ek function mein galat type ka argument pass karke dekho - Python rokta hai?



08 Common mistakes

  Dhyan rakho:
  • Sochna ki type hint Python enforce karta hai - nahi karta; Pydantic/SQLAlchemy/FastAPI karte hain.
  • Optional hint likhna par default ya nullable na dena - dono jagah baat saaf rakho.
  • Decorator ke baad function ko khud call karna (app.get(...)(f)()) - zaroorat nahi, FastAPI call karta hai.



09 Knowledge check
 1. Kya Python runtime pe type hint check karta hai?
 2. str | None ka matlab?
 3. @app.get(...) kya karta hai?
Answers dekho (Answer key, page 129)


10 Completion checklist
     Maine concept samajh liya

Chapter F3: Type hints aur decorators                                           Page 18                           Contents

---

## PDF Page 19

JanSahay Learning Handbook                                                     Part 02: Foundations



     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Chapter F3: Type hints aur decorators                                Page 19             Contents

---

## PDF Page 20

JanSahay Learning Handbook                                                                                Part 02: Foundations


FOUNDATIONS - CHAPTER F4


Exceptions (try / except)
Estimated study time: 25-30 min


01 Kya seekhenge? (What are we learning?)
Error aane par program band hone ke bajaye use sambhalna. API mein galat input par sahi error dene ka
base.

02 Prerequisites
 • C++ try/catch (tumhe aata hai) (tumhe aata hai)

03 Concept explanation
Exception = runtime pe aaya error object. C++ ka try { } catch (...) { } Python mein try: ...
except ValueError: ... hai. throw ki jagah raise likhte hain.

Common exceptions: ValueError (galat value), KeyError (dict mein key nahi), TypeError (galat type),
ZeroDivisionError. finally block hamesha chalta hai - connection band karne jaisa kaam yahin
hota hai.

Rule: sirf wahi exception pakdo jo tum sambhal sakte ho. except: (sab pakadna) bug chhupa deta hai.
Aage FastAPI mein tum HTTPException raise karoge jo user ko 404 ya 422 jaisa saaf response dega.

  Picture it:
  Exception = railway mein 'signal red'. Train (program) ruk jaati hai; except wo stationmaster hai jo tay karta hai ki ab
  kya karna hai.



04 Detailed code
errors_demo.py

  def to_age(text: str) -> int:
      try:
           return int(text)
      except ValueError:
           raise ValueError(f"age number hona chahiye, mila: {text!r}")



  print(to_age("21"))             # 21
  print(to_age("abc"))            # ValueError aayega


Line-by-line explanation
 Code                                                 Matlab (Hinglish mein)

 try:                                                 Yahan wala code 'risky' hai.

 return int(text)                                     Agar text number nahi hai to ValueError uthega.

 except ValueError:                                   Sirf ValueError pakdo.

 raise ValueError(...)                                Saaf message ke saath dobara uthao.

 {text!r}                                             f-string mein value ko quotes ke saath dikhata hai - debug mein
                                                      kaam aata hai.




Chapter F4: Exceptions (try / except)                                             Page 20                            Contents

---

## PDF Page 21

JanSahay Learning Handbook                                                                                Part 02: Foundations



05 JanSahay mein ye kaise use hota hai
Missing answer ko engine mein exception se nahi, state (NEEDS_VERIFICATION) se handle karoge -
exception 'program ki galti' ke liye hota hai, 'user ne jawab nahi diya' ke liye nahi.

06 External learning resources
 • Python Tutorial - Errors and Exceptions
    https://docs.python.org/3/tutorial/errors.html

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  to_age ko badlo: agar age 0 se kam ho to ValueError uthao. Teen inputs ('21', '-1', 'x') ke saath try/except mein
  chalao aur message print karo.



08 Common mistakes

  Dhyan rakho:
  • Bare except: likhna - har cheez nigal leta hai, asli bug dikhta hi nahi.
  • Exception ko pakad ke chup rehna (pass) - kam se kam message do.
  • Business situation ko exception bana dena (jaise 'jawab missing') - wo normal case hai, error nahi.



09 Knowledge check
 1. C++ throw ke barabar Python mein?
 2. finally kab chalta hai?
 3. Bare except: kyun kharab hai?
Answers dekho (Answer key, page 129)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Chapter F4: Exceptions (try / except)                                           Page 21                             Contents

---

## PDF Page 22

JanSahay Learning Handbook                                                                                   Part 02: Foundations


FOUNDATIONS - CHAPTER F5


venv, pip, requirements aur .env
Estimated study time: 40-50 min


01 Kya seekhenge? (What are we learning?)
Project ka apna Python environment, packages install karna, aur secrets ko code se bahar rakhna.

02 Prerequisites
 • Python modules aur imports (page 14)

03 Concept explanation
Virtual environment (venv) = project ke liye alag Python 'dibba'. Is dibbe mein jo packages install karoge
wo sirf is project ke, taaki dusre projects ke versions na takraayein. Tumhara backend/venv already hai.

pip = package installer. requirements.txt = packages ki list (versions ke saath) jisse koi bhi wahi
environment dobara bana sake. pip install -r requirements.txt sab install kar deta hai.

Environment variable = program ke bahar rakhi hui setting (jaise DATABASE_URL). .env file = in settings
ka text file. config.py mein Settings class (pydantic-settings) .env padhkar values deti hai. Secret
(password, URL) kabhi code mein ya git mein nahi; .env git-ignored hai, aur .env.example mein sirf
nakli values hoti hain.

Tumhari .env.example mein DATABASE_URL do baar hai - Python jaisa hi, aakhri wali jeetti hai.
Cleanup baaki hai. Driver naam bhi dhyan do: SQLAlchemy ko postgresql+psycopg:// chahiye
(psycopg 3 ke liye); sirf postgresql:// likhne par wo purane driver psycopg2 ko dhoondhta hai.

  Picture it:
  venv = alag tiffin box har project ke liye. .env = tijori ki chaabi: ghar ke naksha (code) mein chaabi ka pata nahi likhte.



04 Detailed code
PowerShell (backend folder se)

  .\venv\Scripts\Activate.ps1                     # venv chalu (prompt ke aage (venv) dikhega)
  python --version                               # venv wala Python
  pip install -r requirements.txt                # packages (sirf jab approval ho)
  pip list                                       # kya-kya installed hai
  deactivate                                     # venv band


Line-by-line explanation
 Code                                                  Matlab (Hinglish mein)

 .\venv\Scripts\Activate.ps1                           Windows PowerShell mein venv ON karne ki script. Agar 'running
                                                       scripts is disabled' aaye to ye PowerShell ki execution policy hai -
                                                       pehle search karke samjho, phir hi badlo.

 pip install -r requirements.txt                       List se sab packages. Bina poochhe mat chalana (tumhara rule).

 pip list                                              Safe, sirf padhta hai.

 deactivate                                            venv se bahar.



05 JanSahay mein ye kaise use hota hai

Chapter F5: venv, pip, requirements aur .env                                        Page 22                             Contents

---

## PDF Page 23

JanSahay Learning Handbook                                                                             Part 02: Foundations


config.py ki Settings class: APP_ENV, DATABASE_URL, FRONTEND_ORIGIN - teeno .env se aate
hain; extra='ignore' ka matlab .env mein extra keys error nahi dengi.

06 External learning resources
 • Python docs - venv
    https://docs.python.org/3/library/venv.html
 • Pydantic - Settings management
    https://docs.pydantic.dev/latest/concepts/pydantic_settings/

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Apni requirements.txt padho: 4 packages ke naam batao jinse tum parichit ho (fastapi, SQLAlchemy, alembic,
  psycopg) aur ek line mein likho ki har ek kya karta hai.



08 Common mistakes

  Dhyan rakho:
  • venv activate kiye bina pip install - package system Python mein chala jaata hai.
  • .env kholna/print karna/chat mein paste karna - real secrets leak ho sakte hain.
  • .env.example mein asli password likh dena.



09 Knowledge check
 1. venv kyun?
 2. requirements.txt ka kaam?
 3. Secret kahan rakhte hain?
Answers dekho (Answer key, page 129)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Chapter F5: venv, pip, requirements aur .env                                    Page 23                           Contents

---

## PDF Page 24

JanSahay Learning Handbook                                                                             Part 02: Foundations


FOUNDATIONS - CHAPTER F6


SQL refresher: JOIN, FK, constraints,
index, transaction
Estimated study time: 60 min


01 Kya seekhenge? (What are we learning?)
MySQL ke jo concepts aate hain unhe PostgreSQL ke saath jodna: JOIN, foreign key, constraints, index,
transaction, aur psql ke basic commands.

02 Prerequisites
 • MySQL basics (tumhe aata hai) (tumhe aata hai)

03 Concept explanation
JOIN: do tables ko ek common column se jodna. Ek program ki category ka naam chahiye?
programs.category_id = categories.id pe join. INNER JOIN sirf match wali rows deta hai; LEFT
JOIN baayi table ki saari rows deta hai, match na mile to NULL.

Foreign key: ek column jo dusri table ke primary key ko point karta hai. Isse database khud rokta hai ki
tum aisi category_id daalo jo exist hi nahi karti. ON DELETE RESTRICT = child hai to parent delete nahi
hoga; CASCADE = parent ke saath child bhi delete.

Constraints = database ke rules: PRIMARY KEY, UNIQUE, NOT NULL, FOREIGN KEY, CHECK (jaise
status sirf 'draft', 'published' ya 'archived' ho). Tumhari dbml mein allowed values notes mein hain; unhe
CHECK se enforce karna Step 11 mein hai.

Index = kitaab ka index page: search tez, par insert thoda dheema aur jagah zyada. Composite index =
kai columns ka. Transaction = kaam ka 'sab ya kuch nahi' packet: BEGIN, kaam, COMMIT (pakka) ya
ROLLBACK (sab undo). Tests mein hum isi se har test ke baad data saaf karenge.

PostgreSQL vs MySQL: AUTO_INCREMENT ki jagah SERIAL/identity, JSON ki jagah JSONB (binary,
indexable), aur client psql hai. Handy psql commands: \dt (tables), \d tablename (structure), \q
(bahar).


                BEGIN                                  INSERT / UPDATE                              COMMIT
           transaction shuru                                  kaam                                    pakka




  Picture it:
  Foreign key = school ka rule 'admission form pe wahi class likho jo school mein hai'. Transaction = ATM: paise nikalna
  aur balance kam hona dono hon, ya dono na hon.



04 Detailed code
sql_refresher.sql

  -- JOIN: har program ke saath uski category ka naam
  SELECT p.name, c.name AS category
  FROM programs p
  JOIN categories c ON c.id = p.category_id;




Chapter F6: SQL refresher: JOIN, FK, constraints, index, transaction           Page 24                            Contents

---

## PDF Page 25

JanSahay Learning Handbook                                                                                        Part 02: Foundations


  -- LEFT JOIN: saari categories, chahe unki koi program na ho
  SELECT c.name, p.name
  FROM categories c
  LEFT JOIN programs p ON p.category_id = c.id;

  -- Transaction
  BEGIN;
  UPDATE programs SET status = 'archived' WHERE id = 1;
  ROLLBACK;   -- sab undo (COMMIT likhte to pakka hota)


Line-by-line explanation
 Code                                                         Matlab (Hinglish mein)

 JOIN categories c ON c.id =                                  p aur c chhote naam (alias). Dono tables ko FK se jodta hai.
 p.category_id

 LEFT JOIN                                                    Categories ki saari rows aayengi; program na ho to p.name NULL.

 BEGIN; ... ROLLBACK;                                         Beech ka UPDATE database mein pakka nahi hua.

 p.status = 'archived'                                        Sirf misaal. Asli data tab hi badlo jab tumhe pata ho kya kar rahe ho.



05 JanSahay mein ye kaise use hota hai
Tumhari 12 tables ek-dusre se FK se jude hain (ER diagram Part 03 mein). Result page ki query 'published
programs + category' actually ek JOIN hogi, jise SQLAlchemy tumhare liye banayega.

06 External learning resources
 • PostgreSQL Tutorial (postgresqltutorial.com)
    https://www.postgresqltutorial.com/
 • PostgreSQL docs - Constraints
    https://www.postgresql.org/docs/16/ddl-constraints.html
 • PostgreSQL docs - Indexes
    https://www.postgresql.org/docs/16/indexes.html
 • PostgreSQL docs - Transactions (tutorial)
    https://www.postgresql.org/docs/16/tutorial-transactions.html

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Kagaz pe likho: programs aur categories ke FK ko ek INNER JOIN query mein likho, phir socho kaun si category
  LEFT JOIN mein NULL program ke saath aayegi.



08 Common mistakes

  Dhyan rakho:
  • JOIN mein ON condition bhool jaana - har row har row se mil jaati hai (cartesian product).
  • Sochna ki index free hai - har insert pe index bhi update hota hai.
  • Transaction khula chhod dena (na COMMIT, na ROLLBACK) - locks ruk jaate hain.



09 Knowledge check

Chapter F6: SQL refresher: JOIN, FK, constraints, index, transaction                     Page 25                             Contents

---

## PDF Page 26

JanSahay Learning Handbook                                                       Part 02: Foundations


 1. INNER aur LEFT JOIN mein fark?
 2. RESTRICT aur CASCADE?
 3. ROLLBACK kya karta hai?
Answers dekho (Answer key, page 129)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Chapter F6: SQL refresher: JOIN, FK, constraints, index, transaction   Page 26             Contents

---

## PDF Page 27

JanSahay Learning Handbook                                                                            Part 02: Foundations


FOUNDATIONS - CHAPTER F7


HTTP, REST aur JSON
Estimated study time: 45 min


01 Kya seekhenge? (What are we learning?)
Browser aur server ke beech baat-cheet ka format: request, response, methods, status codes, headers,
JSON, aur REST ke naam rakhne ke rules.

02 Prerequisites
• Python dictionaries (tumhe aata hai) (tumhe aata hai)

03 Concept explanation
HTTP = client aur server ki bhasha. Client request bhejta hai (method + URL + headers + kabhi body),
server response deta hai (status code + headers + body).

Methods: GET = padhna (kuch badalta nahi), POST = naya data bhejna/banana, PUT/PATCH = badalna,
DELETE = hatana. JanSahay ke public routes zyadatar GET hain; POST /api/v1/match answers bhejta
hai.

Status codes: 200 theek, 201 ban gaya, 400/422 tumhara input galat (FastAPI validation error 422 deta
hai), 401 login nahi, 403 permission nahi, 404 mila nahi, 500 server ki galti.

JSON = text format: {"key": value}. Types: string, number, true/false, null, list [...], object {...}.
Python dict se bahut milta hai, par true/false/null chhote letters mein.

REST naming: cheez ka naam (noun), kaam method se batao: GET /api/v1/programs/5 (program 5
do), GET /api/v1/programs?category=education (filter query parameter se). Tumhara error format
fixed hai: {"error": {"code", "message", "fields"}}.


                Request                             Server (FastAPI)                              Response
          GET /api/v1/health                        function chalta hai                         200 + JSON body




  Picture it:
  HTTP = restaurant ka order. Method = 'kya karna hai' (menu dikhao / order do), URL = 'kaun si cheez', status code =
  waiter ka jawab ('mil gaya', 'item nahi hai', 'order galat hai').



04 Detailed code
health response (tumhare project ka asli route)

  GET /api/v1/health HTTP/1.1
  Host: localhost:8000

  HTTP/1.1 200 OK
  Content-Type: application/json

  {"status": "ok"}




Chapter F7: HTTP, REST aur JSON                                                Page 27                            Contents

---

## PDF Page 28

JanSahay Learning Handbook                                                                                   Part 02: Foundations


Line-by-line explanation
 Code                                                   Matlab (Hinglish mein)

 GET /api/v1/health                                     Method + path. Prefix /api/v1 project ka rule hai.

 200 OK                                                 Status code.

 Content-Type: application/json                         Header: body JSON hai.

 {"status": "ok"}                                       Body. Ye health_check() ka return dict hai jo FastAPI JSON
                                                        bana deta hai.



05 JanSahay mein ye kaise use hota hai
Frontend ki App.tsx isi route ko fetch se call karti hai aur status === 'ok' dekhkar 'Backend: ok'
dikhati hai. Poora Need -> Questions -> Results -> Detail flow isi tarah ke GET/POST calls hain.

06 External learning resources
• MDN - An overview of HTTP
   https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview
• MDN - HTTP response status codes
   https://developer.mozilla.org/en-US/docs/Web/HTTP/Status
• MDN - Working with JSON
   https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/JSON

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Backend chalu karke browser mein http://localhost:8000/api/v1/health kholo (backend run karna tumhare
  control mein hai). Phir /docs kholo - FastAPI ka Swagger page. Teen cheezein likho jo dikhi.



08 Common mistakes

  Dhyan rakho:
  • GET se data badalne ki koshish - GET sirf padhne ke liye hota hai.
  • JSON mein single quotes ya trailing comma - JSON mein invalid hai.
  • 422 ko server ka bug samajhna - ye tumhare bheje input ki validation error hai.



09 Knowledge check
1. 422 ka matlab?
2. GET aur POST mein fark?
3. JSON mein None kya hota hai?
Answers dekho (Answer key, page 129)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon


Chapter F7: HTTP, REST aur JSON                                                         Page 28                        Contents

---

## PDF Page 29

JanSahay Learning Handbook                                                    Part 02: Foundations



    Maine exercise complete kiya
    Maine documentation check ki
    Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Chapter F7: HTTP, REST aur JSON                                     Page 29             Contents

---

## PDF Page 30

JanSahay Learning Handbook                                                                          Part 02: Foundations


FOUNDATIONS - CHAPTER F8


Security basics: hashing, JWT, secrets
Estimated study time: 40-50 min


01 Kya seekhenge? (What are we learning?)
Password ko hash kyun karte hain, hash bhi kaise toot sakta hai, authentication vs authorization, secrets
aur SQL injection ki basics.

02 Prerequisites
 • venv, pip aur .env (page 22)
 • HTTP, REST aur JSON (page 27)

03 Concept explanation
Hashing = data ko ek-tarfa scramble karna: password -> lamba random-sa text. Wapas password nahi
nikalta. Encryption do-tarfa hai (chaabi se wapas khol sakte ho) - passwords ke liye encryption nahi,
hashing use hoti hai.

Hash bhi bilkul safe nahi: attacker common passwords ki badi list ka hash bana ke match karta hai
(dictionary / brute-force guessing). Isliye: (1) slow password-hashing algorithm (bcrypt, argon2) jo
jaanbujh ke dheema ho, (2) har password ke saath unique salt (random extra data), (3) strong
password, (4) login pe rate limiting. Plain SHA-256/MD5 password ke liye galat hain, kyunki wo bahut tez
hain.

Rule: apna crypto khud mat likho; tested library use karo. (Is project mein library ka chunav Step 31 pe
hoga aur requirements.txt mein abhi nahi hai - add karne se pehle approval.)

Authentication = 'tum kaun ho?' (login). Authorization = 'tumhe ye karne ki ijazat hai?' (admin hi program
publish kare). JWT = login ke baad server ka diya hua signed token; client har request mein bhejta hai,
server signature se verify karta hai.

Secrets sirf .env mein. SQL injection = user ke input se SQL badal dena; bachav: saari SQL
SQLAlchemy ke through (parameters bind hote hain), kabhi string jodke SQL mat banao. Server pe
validate karo - frontend ki checking pe bharosa nahi.

  Picture it:
  Hash = mixer-grinder ka juice: aam se juice bana, juice se aam nahi. Par attacker sab common aamon ka juice pehle se
  bana ke rakhta hai - isliye salt (har aam mein alag masala) aur dheema grinder (slow hash) chahiye.



04 Detailed code
secure login ka flow (concept)

  Register:     password + random salt --(slow hash)--> password_hash (DB mein)
  Login:        user ka password + same salt --(slow hash)--> naya hash
                naya hash == DB wala hash ? -> haan: login, nahi: reject




Chapter F8: Security basics: hashing, JWT, secrets                           Page 30                           Contents

---

## PDF Page 31

JanSahay Learning Handbook                                                                                  Part 02: Foundations


Line-by-line explanation
 Code                                                     Matlab (Hinglish mein)

 password_hash                                            Tumhare admin_users table ka column - kabhi plain password
                                                          nahi.

 slow hash                                                Dheema hona feature hai: attacker ke liye lakhon guess mehnge ho
                                                          jaate hain.

 salt                                                     Do admins ka password same ho to bhi hash alag.



05 JanSahay mein ye kaise use hota hai
Step 5 (AdminUser) mein password_hash column, Step 31 mein admin login + JWT, Step 33 mein audit
log (kisne kya badla) - sab isi chapter pe khade hain.

06 External learning resources
 • OWASP - Password Storage Cheat Sheet
    https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
 • OWASP - Authorization Cheat Sheet
    https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
 • FastAPI - Security intro
    https://fastapi.tiangolo.com/tutorial/security/

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Kagaz pe 3 line mein likho: kaun si 3 cheezein password store karne mein galat hain (plain text, plain SHA-256, bina
  salt) aur har ek ka risk kya hai.



08 Common mistakes

  Dhyan rakho:
  • 'Hash hai to 100% safe' sochna - weak password ko guess karke toda ja sakta hai.
  • Password ya token ko logs mein print karna.
  • SQL string jodke banana - injection ka darwaza.



09 Knowledge check
 1. Hashing aur encryption mein fark?
 2. Salt kyun?
 3. Authentication vs authorization?
Answers dekho (Answer key, page 129)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya

Chapter F8: Security basics: hashing, JWT, secrets                                     Page 31                        Contents

---

## PDF Page 32

JanSahay Learning Handbook                                                     Part 02: Foundations



     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Chapter F8: Security basics: hashing, JWT, secrets                   Page 32             Contents

---

## PDF Page 33

JanSahay Learning Handbook                                                                         Part 02: Foundations


FOUNDATIONS - CHAPTER F9


Git: branch, commit, merge
Estimated study time: 40 min


01 Kya seekhenge? (What are we learning?)
Git ka daily workflow aur branches ka mental model, tumhare commit-message format ke saath.

02 Prerequisites
 • Git ki basic samajh (tumhe aata hai)

03 Concept explanation
Commit = code ka ek snapshot jiske saath message hota hai. Branch = commits ki alag line; main stable
rehti hai, naya kaam feature/... branch pe hota hai (tumhari abhi feature/f3-models hai). Merge =
branch ko wapas main mein milana.

Daily flow: git status (kya badla) -> git diff (kya exactly badla) -> git add (stage) -> git commit
-m "type(scope): summary". Tumhara format: feat(models): add benefit component.

.gitignore mein .env, venv/, node_modules/ rehte hain - ye kabhi commit nahi hote. Rule:
commit/push tab hi, jab tum bolo.

  Picture it:
  Branch = ek notebook ki photocopy jisme tum experiment karte ho. Merge = achha laga to original notebook mein
  chipka diya.



04 Detailed code
branch diagram (text)

  main      o----o----o-------------------o           (stable)
                       \                   /
  feature/f3-models      o---o---o---o---o               (naya kaam yahan)


Line-by-line explanation
 Code                                             Matlab (Hinglish mein)

 git status                                       Kaun si files badli/untracked hain (safe).

 git diff                                         Line-by-line badlav (safe).

 git log --oneline                                Purane commits ki chhoti list (safe).

 git switch -c feature/x                          Nayi branch banao aur uspe jao (tum chaho tab hi).



05 JanSahay mein ye kaise use hota hai
Har step ke baad tum diff dekhoge, samjhoge, phir (apni marzi se) ek chhota commit karoge. Isse agar
kuch bigde to pichle snapshot pe wapas ja sakte ho.

06 External learning resources
 • Pro Git book (git-scm.com)
    https://git-scm.com/book/en/v2


Chapter F9: Git: branch, commit, merge                                          Page 33                      Contents

---

## PDF Page 34

JanSahay Learning Handbook                                                                             Part 02: Foundations


Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  git log --oneline chalao aur apne 3 commits padho. Phir git diff se dekho abhi kaun si 4 model files modified
  hain.



08 Common mistakes

  Dhyan rakho:
  • git add . se galti se .env add kar dena (isliye .gitignore zaroori).
  • Ek bade commit mein sab kuch daalna - chhote, ek-kaam wale commits behtar.
  • Branch badalne se pehle uncommitted kaam ko dhyan se dekhna.



09 Knowledge check
 1. Commit aur branch mein fark?
 2. git diff kya dikhata hai?
 3. Kaun si files kabhi commit nahi hoti?
Answers dekho (Answer key, page 130)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Chapter F9: Git: branch, commit, merge                                          Page 34                           Contents

---

## PDF Page 35

JanSahay Learning Handbook                                                                          Part 02: Foundations


FOUNDATIONS - CHAPTER F10


JavaScript aur TypeScript essentials
Estimated study time: 90 min


01 Kya seekhenge? (What are we learning?)
Frontend padhne se pehle wo JS/TS cheezein jo har React file mein milti hain: const/let, arrow functions,
arrays, async/await, types, union types.

02 Prerequisites
 • Python basics (tumhe aata hai) (tumhe aata hai)
 • HTTP aur JSON (page 27)

03 Concept explanation
TypeScript = JavaScript + types. Browser sirf JavaScript samajhta hai; TypeScript build ke waqt check
hoke JS ban jaata hai. Isliye JS ki basics zaroori hain - .tsx likhne se JS skip nahi hoti.

Variables: const (badalta nahi - zyadatar yahi), let (badal sakta hai). Functions: function f(x) {
} ya arrow (x) => x * 2. Template string: `Hello ${name}` (Python f-string jaisa).

Arrays: arr.map(fn) (har item badlo), arr.filter(fn) (kuch rakho), arr.find(fn) (pehla match).
Objects: { id: 1, name: 'x' } (Python dict jaisa). Destructuring: const { id, name } = obj.

Async: fetch(url) turant result nahi deta, ek Promise deta hai ('baad mein aaunga'). await use 'ruko
jab tak aa na jaye' kehta hai (async function ke andar). Ya .then(...) chain. try/catch se error
pakdo.

TypeScript types: string, number, boolean, null; interface Category { id: number;
name: string } (C++ struct jaisa); union type 'ok' | 'not reachable' | null = in teen mein se
ek; string | null = Python ka str | None. Tumhare project mein strict mode on hai aur any
allowed nahi - jo type pata nahi uske liye unknown use karke check karo.

  Picture it:
  Promise = restaurant ka token number. Khana (data) abhi nahi aaya, par token mil gaya; await = 'jab tak mera number
  na bole, main yahin ruka hoon'.



04 Detailed code
tumhare App.tsx se (asli code ka hissa)

  const [backendStatus, setBackendStatus] =
    useState<'ok' | 'not reachable' | null>(null)

  fetch(`${baseUrl}/health`)
    .then((res) => {
       if (!res.ok) {
         throw new Error('Health check failed')
       }
       return res.json()
    })
    .then((data: { status?: string }) => {
       setBackendStatus(data.status === 'ok' ? 'ok' : 'not reachable')
    })
    .catch(() => {
       setBackendStatus('not reachable')


Chapter F10: JavaScript aur TypeScript essentials                            Page 35                          Contents

---

## PDF Page 36

JanSahay Learning Handbook                                                                                           Part 02: Foundations


       })


Line-by-line explanation
 Code                                                         Matlab (Hinglish mein)

 useState<'ok' | 'not reachable' |                            State ka type: teen mein se ek; shuru mein null (abhi pata nahi).
 null>(null)

 fetch(`${baseUrl}/health`)                                   Template string se URL; fetch ek Promise deta hai.

 .then((res) => { ... return res.json()                       Response aane par: ok nahi to error, warna JSON padho (wo bhi
 })                                                           Promise).

 .then((data: { status?: string }) => .                       JSON mil gaya; status optional (?) string. 'ok' ho to state 'ok'.
 ..)

 .catch(() => ...)                                            Koi bhi error (network ya throw) to 'not reachable'.



05 JanSahay mein ye kaise use hota hai
Ye poora tumhare existing App.tsx ka hissa hai. Isme const, arrow functions, template string, Promise
chain aur union type - sab ek saath. Isko line-by-line samajh gaye to aadhi frontend samajh gaye.

06 External learning resources
 • MDN - JavaScript Guide
      https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide
 • MDN - Using the Fetch API
      https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch
 • TypeScript Handbook - Everyday Types
      https://www.typescriptlang.org/docs/handbook/2/everyday-types.html
 • TypeScript for the New Programmer
      https://www.typescriptlang.org/docs/handbook/typescript-from-scratch.html

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Browser console (F12) mein chalao: const nums = [1, 2, 3]; nums.map((n) => n * 2), phir
  nums.filter((n) => n > 1). Phir ek chhota interface Rule { field_key: string; operator:
  string } likh ke ek object banao.



08 Common mistakes

  Dhyan rakho:
  •    const variable ko dobara assign karna.
  •    await bina async function ke.
  •    any likh dena shortcut ke liye - is project mein allowed nahi.
  •    == ki jagah === use karna bhool jaana (strict equality).



09 Knowledge check
 1. map aur filter mein fark?


Chapter F10: JavaScript aur TypeScript essentials                                         Page 36                              Contents

---

## PDF Page 37

JanSahay Learning Handbook                                                     Part 02: Foundations


 2. Promise kya hai?
 3. Union type 'a' | 'b' ka matlab?
Answers dekho (Answer key, page 130)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Chapter F10: JavaScript aur TypeScript essentials                    Page 37             Contents

---

## PDF Page 38

JanSahay Learning Handbook                                                                                     Part 03: Database development


PART 03



Database development
Steps 1-14: SQLAlchemy models, Alembic, tests, seed


Yahan tum 12 tables ka poora database banaoge. Neeche ER diagram me dekho sab tables kaise jude
hain. Ek model ek baar mein: pehle spec, phir code, phir check.


                                                                                                                benefit_components
           categories



                                                                                                                  benefit_variants




                                                                                                                  eligibility_rules
           questions



                                                                                                                    documents
                                                              programs



                                                                                                                 application_steps




                                                                                                               application_channels


         admin_users

                                                             audit_log                                           program_sources




 Teer: 'ye table us table ko FK se point karti hai'.
 Hara = CASCADE (parent delete -> child bhi delete). Laal = RESTRICT (child hai to parent delete nahi hoga).

                    Figure: Saari 12 tables. Orange table (eligibility_rules) wahi hai jise rule engine padhta hai.

Is part ke chapters
 • Step 1: Base: SQLAlchemy ki registry - 30-45 min
 • Step 2: Category model - 40-50 min
 • Step 3: Program model - 50-60 min
 • Step 4: Question model - 50 min
 • Step 5: AdminUser model - 35-45 min
 • Step 6: benefit_components aur benefit_variants - 40 min
 • Step 7: eligibility_rules: engine jo padhta hai - 60 min
 • Step 8: documents (tum khud likhoge) - 30-40 min
 • Step 9: application_steps aur application_channels - 45-55 min
 • Step 10: program_sources aur audit_log - 45 min
 • Step 11: Alembic: migrations aur CHECK constraints - 90 min
 • Step 12: Model tests (jansahay_test, rollback per test) - 75 min
 • Step 13: Seed: categories aur questions - 50 min

Chapter F10: JavaScript aur TypeScript essentials                                            Page 38                                  Contents

---

## PDF Page 39

JanSahay Learning Handbook                                              Part 03: Database development


 • Step 14: Seed: 9 verified schemes - Multi-day (research)




Chapter F10: JavaScript aur TypeScript essentials             Page 39                       Contents

---

## PDF Page 40

JanSahay Learning Handbook                                                                  Part 03: Database development


DATABASE - STEP 01


Base: SQLAlchemy ki registry
Estimated study time: 30-45 min


01 Kya seekhenge? (What are we learning?)
Base kya hai (aur kya nahi), DeclarativeBase, aur Base.metadata teen kaam kaise karta hai.

02 Prerequisites
 • Python classes (page 11)
 • Inheritance (page 14)
 • Modules aur imports (page 14)

03 Concept explanation
SQLAlchemy ORM mein har table ek Python class hoti hai. In sab classes ko ek 'register-book' chahiye
jisme wo apna naam likhwayein. Wo register-book hai Base. Technically wo DeclarativeBase se bani
ek class hai.

Base database table nahi hai. Uska kaam ek registry hona hai. Jab bhi koi class class
Category(Base) likhi jaati hai, SQLAlchemy us class se ek Table object banata hai aur use
Base.metadata mein darj kar deta hai. 'Darj hona' tabhi hota hai jab wo class ki file import ho (Python
class body tabhi chalti hai).

Base.metadata teen jagah kaam aata hai: (1) Alembic isse padhkar migrations banata hai, (2)
ForeignKey("categories.id") jaise string references isi se resolve hote hain, (3) create_all()
isse saari tables banata hai.

Sirf ek hi Base hona chahiye. Do alag Base = do alag register-books; ek ko dusre ke tables ka pata nahi,
to FK aur migration toot jaate hain.


       class Category(Base)                      Table object banta hai                       Alembic / create_all
            (file import hui)                       Base.metadata mein                        metadata padhte hain




  Picture it:
  Base = school ka admission register. Har student (model) us register mein naam likhwata hai. Alembic aur create_all()
  usi register ko padhte hain.



04 Detailed code
backend/app/models/base.py (tumhara asli code)

  from sqlalchemy.orm import DeclarativeBase



  class Base(DeclarativeBase):
      pass




Step 1: Base: SQLAlchemy ki registry                                           Page 40                           Contents

---

## PDF Page 41

JanSahay Learning Handbook                                                                            Part 03: Database development


Line-by-line explanation
 Code                                                          Matlab (Hinglish mein)

 from sqlalchemy.orm import                                    SQLAlchemy ki wo base class jo 'declarative' tarike se models
 DeclarativeBase                                               banane deti hai.

 class Base(DeclarativeBase):                                  Tumhari apni shared base class. Isko inherit karne wale sab models
                                                               ek hi registry mein aate hain.

 pass                                                          Koi extra kaam nahi; registry ka kaam DeclarativeBase already
                                                               kar deti hai.



05 JanSahay mein ye kaise use hota hai
Category, AdminUser, Question, Program sab Base se inherit karte hain. models/__init__.py in
sabko import karta hai taaki Base.metadata mein 4 tables dikhein. Jo 8 models abhi baaki hain, unhe bhi
__init__.py mein import karna hoga warna Alembic unhe nahi dekhega.

06 External learning resources
 • SQLAlchemy - Declarative Mapping (ORM)
    https://docs.sqlalchemy.org/en/20/orm/declarative_mapping.html
 • SQLAlchemy - Working with Database Metadata
    https://docs.sqlalchemy.org/en/20/tutorial/metadata.html
 • Python Tutorial - Classes
    https://docs.python.org/3/tutorial/classes.html

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Backend folder se (venv ON): python -c "from app.models import Base;
  print(list(Base.metadata.tables))". 4 naam dikhne chahiye. Phir dimaag mein Program ka import hata do -
  kya dikhega?



08 Common mistakes

  Dhyan rakho:
  • Do alag Base classes banana (jaise har model file mein apni).
  • Model file likh li par __init__.py mein import nahi kiya - table metadata mein nahi aayegi.
  • Base ko table samajhna aur uska table database mein dhoondhna.



09 Knowledge check
 1. Kya Base ek PostgreSQL table hai? Uska asli kaam?
 2. Agar Program kahin import na ho to metadata mein 'programs' hoga?
 3. ForeignKey string kyun leta hai ("categories.id")?
Answers dekho (Answer key, page 130)


10 Completion checklist


Step 1: Base: SQLAlchemy ki registry                                                     Page 41                           Contents

---

## PDF Page 42

JanSahay Learning Handbook                                                     Part 03: Database development



     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 1: Base: SQLAlchemy ki registry                                 Page 42                       Contents

---

## PDF Page 43

JanSahay Learning Handbook                                                                    Part 03: Database development


DATABASE - STEP 02


Category model
Estimated study time: 40-50 min


01 Kya seekhenge? (What are we learning?)
Ek poora model line-by-line: Mapped, mapped_column, primary key, unique, nullable, aur default vs
server_default ki pehli jhalak.

02 Prerequisites
• Type hints (page 17)
• Base (Step 1) (page 40)
• SQL constraints (page 24)

03 Concept explanation
Category wo 'need' hai jo user sabse pehle chunta hai (education, business, agriculture). Ye ek chhoti
lookup table hai. dbml mein: code (unique machine naam), name, description, display_order.

Har column ki ek line: naam: Mapped[type] = mapped_column(...). Left side (Mapped[str])
Python ka type hint hai. Right side (mapped_column(...)) database ki details: VARCHAR kitna lamba,
NULL allowed ya nahi, UNIQUE ya nahi.

Mapped[str | None] + nullable=True = 'ye column khali bhi ho sakta hai'. SQLAlchemy hint se
NULL-hona samajh sakta hai, par saaf rakhne ke liye tum dono likhte ho.

display_order mein default=0 (Python side) aur server_default=text("0") (database side)
dono hain - iska poora matlab Step 2 ke baad ke 'default vs server_default' box mein.

  Picture it:
  Category table = restaurant ka menu section ('Starters', 'Main course'). Har section ka ek chhota code, ek display naam,
  aur screen pe kis order mein dikhna hai.



04 Detailed code
backend/app/models/category.py (tumhara asli code)

  from sqlalchemy import Integer, String, Text, text
  from sqlalchemy.orm import Mapped, mapped_column

  from app.models.base import Base



  class Category(Base):
      __tablename__ = "categories"
      id: Mapped[int] = mapped_column(primary_key=True)
      code: Mapped[str] = mapped_column(String(40), unique=True, nullable=False)
      name: Mapped[str] = mapped_column(String(100), nullable=False)
      description: Mapped[str | None] = mapped_column(Text, nullable=True)
      display_order: Mapped[int] = mapped_column(
          Integer, nullable=False, default=0, server_default=text("0")
      )




Step 2: Category model                                                          Page 43                           Contents

---

## PDF Page 44

JanSahay Learning Handbook                                                                       Part 03: Database development


Line-by-line explanation
 Code                                                      Matlab (Hinglish mein)

 from sqlalchemy import Integer, String,                   Column types (String = VARCHAR, Text = TEXT) aur text() =
 Text, text                                                raw SQL ka tukda.

 from sqlalchemy.orm import Mapped,                        Mapped = type-hint wrapper; mapped_column = column ki settings.
 mapped_column

 __tablename__ = "categories"                              Database mein table ka naam.

 id: Mapped[int] = mapped_column(primary_                  Primary key: har row ka unique, NOT NULL, auto-increasing number.
 key=True)

 code: ... String(40), unique=True,                        VARCHAR(40), duplicate nahi, khali nahi.
 nullable=False

 description: Mapped[str | None] ...                       TEXT, khali ho sakta hai.
 nullable=True

 display_order ... default=0,                              Dono defaults. text("0") = 'ye SQL hai, quotes mat lagao'.
 server_default=text("0")



05 JanSahay mein ye kaise use hota hai
Category 'ek' hai aur Program/Question 'bahut'. Aage programs.category_id aur
questions.category_id is table ke id ko point karenge: Category (1) ---- (many) Program.

06 External learning resources
• SQLAlchemy - ORM Quick Start
   https://docs.sqlalchemy.org/en/20/orm/quickstart.html
• SQLAlchemy - Declarative Table with mapped_column
   https://docs.sqlalchemy.org/en/20/orm/declarative_tables.html

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Is code ka DDL print karo (sirf print, DB pe kuch nahi chalta):
  CreateTable(Category.__table__).compile(dialect=postgresql.dialect()) (PowerShell command
  Section 13 jaisa). Dekho UNIQUE (code) aur DEFAULT 0 dikh rahe hain ya nahi.



08 Common mistakes

  Dhyan rakho:
  • nullable=False likhna par seed/test mein us column ki value na dena - NOT NULL error.
  • text("0") ki jagah "0" likhna - string ban jaata hai.
  • String ki length bhoolna (String(40) likho, sirf String nahi).



09 Knowledge check
1. description mein str | None aur nullable=True dono kyun?
2. unique=True kya rokta hai?
3. primary_key=True se aur kya milta hai?


Step 2: Category model                                                                 Page 44                          Contents

---

## PDF Page 45

JanSahay Learning Handbook                                                     Part 03: Database development


Answers dekho (Answer key, page 130)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 2: Category model                                               Page 45                       Contents

---

## PDF Page 46

JanSahay Learning Handbook                                                                    Part 03: Database development


DATABASE - STEP 03


Program model
Estimated study time: 50-60 min


01 Kya seekhenge? (What are we learning?)
Foreign keys, Numeric(14,2), composite index, aur do alag 'status' columns ka fark.

02 Prerequisites
• Category (Step 2) (page 43)
• Foreign keys (page 24)
• Indexes (page 24)

03 Concept explanation
Program = ek government scheme. Ye project ki central table hai: documents, steps, rules sab iske child
tables hain. Is table mein columns ke 5 groups hain: pehchaan (name, category_id), kya hai
(govt_level, primary_type), paisa (amount_min/max), lifecycle (status, operational_status),
trust (last_verified_on).

Foreign key: ForeignKey("categories.id", ondelete="RESTRICT"). Ye database level rule
hai: category delete nahi hogi jab tak uske programs hain. Is project mein relationship() objects nahi
hain - sirf FK columns (dbml aisa hi kehta hai).

Numeric(14,2) = DECIMAL: 14 digits total, 2 decimal ke baad. Python mein ye Decimal hota hai, float
nahi, kyunki paise ke liye float rounding galat deta hai (0.1 + 0.2 exactly 0.3 nahi hota). Amount sirf tab
bharo jab official source mein likha ho; warna NULL.

Do status: operational_status = kya scheme asli duniya mein chal rahi hai (active / unclear /
suspended / discontinued; unclear kabhi publish nahi). status = hamara record kis haal mein hai (draft /
published / archived). Scheme discontinued ho sakti hai jabki hamara record abhi published ho - dono alag
sawal hain.

Composite index (status, category_id, govt_level, state_code): result page ki query
'published + is category + central/state' ke liye. updated_at mein onupdate=func.now() ORM se
update par time dobara lagata hai (raw SQL pe nahi).

  Picture it:
  Program = library ki ek kitaab ka catalogue card. Card pe category (shelf), kaun lekar aaya (created_by), kitaab ka haal
  (operational) aur catalogue mein entry ka haal (status) - ye dono alag baatein hain.



04 Detailed code
backend/app/models/program.py (excerpt - baaki columns isi pattern pe)

  class Program(Base):
      __tablename__ = "programs"
      __table_args__ = (
          Index(
              "ix_programs_status_category_govt_state",
              "status", "category_id", "govt_level", "state_code",
          ),
      )
      id: Mapped[int] = mapped_column(primary_key=True)


Step 3: Program model                                                           Page 46                            Contents

---

## PDF Page 47

JanSahay Learning Handbook                                                                             Part 03: Database development


        category_id: Mapped[int] = mapped_column(
            ForeignKey("categories.id", ondelete="RESTRICT"), nullable=False
        )
        created_by: Mapped[int | None] = mapped_column(
            ForeignKey("admin_users.id", ondelete="RESTRICT"), nullable=True
        )
        name: Mapped[str] = mapped_column(String(255), nullable=False)
        amount_min: Mapped[Decimal | None] = mapped_column(Numeric(14, 2), nullable=True)
        operational_status: Mapped[str] = mapped_column(
            String(20), nullable=False, default="unclear", server_default="unclear"
        )
        status: Mapped[str] = mapped_column(
            String(20), nullable=False, default="draft", server_default="draft"
        )
        updated_at: Mapped[datetime] = mapped_column(
            DateTime, nullable=False, server_default=func.now(), onupdate=func.now()
        )


Line-by-line explanation
 Code                                                        Matlab (Hinglish mein)

 __table_args__ = ( Index(...), )                            Table-level extras. Aakhir ka comma zaroori: usse ye tuple banta
                                                             hai.

 ForeignKey("categories.id",                                 Category delete tabhi jab uska koi program na ho.
 ondelete="RESTRICT")

 created_by: Mapped[int | None] ...                          Admin NULL ho sakta hai taaki seed data admin banne se pehle load
 nullable=True                                               ho sake.

 amount_min: Mapped[Decimal | None] ...                      Exact decimal; NULL = source mein amount nahi likha.
 Numeric(14, 2)

 operational_status ... default="unclear"                    Safe default: pata na ho to 'unclear' (jo publish nahi hota).

 status ... default="draft"                                  Naya record pehle draft rehta hai.

 updated_at ... onupdate=func.now()                          ORM update pe time dobara lagta hai.



05 JanSahay mein ye kaise use hota hai
Program ke saath benefit_components, eligibility_rules, documents, application_steps,
application_channels, program_sources CASCADE se jude hain. Par audit_log.program_id
RESTRICT hai - isliye jis program ka audit row hai use delete nahi, sirf archive karte hain.

06 External learning resources
• SQLAlchemy - Constraints and Indexes
   https://docs.sqlalchemy.org/en/20/core/constraints.html
• PostgreSQL docs - Numeric Types
   https://www.postgresql.org/docs/16/datatype-numeric.html
• PostgreSQL docs - Indexes
   https://www.postgresql.org/docs/16/indexes.html

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise




Step 3: Program model                                                                    Page 47                             Contents

---

## PDF Page 48

JanSahay Learning Handbook                                                              Part 03: Database development



  Khud karo:
  Kagaz pe likho: ek aisi scheme ka example jisme operational_status='discontinued' par
  status='published' ho. Phir socho - kya hamara system use user ko dikhana chahiye? (Hint: 'unclear' kabhi
  publish nahi.)



08 Common mistakes

  Dhyan rakho:
  •   operational_status aur status ko ek samajhna.
  •   Paise ke liye Float use karna.
  •   __table_args__ mein comma bhoolna - tuple nahi banta, error aata hai.
  •   relationship() add kar dena - is project mein approval ke bina nahi.



09 Knowledge check
1. operational_status vs status?
2. Numeric/Decimal kyun, float kyun nahi?
3. Kaunsa program delete nahi ho sakta?
Answers dekho (Answer key, page 130)


10 Completion checklist
      Maine concept samajh liya
      Main code explain kar sakta/sakti hoon
      Maine exercise complete kiya
      Maine documentation check ki
      Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 3: Program model                                                         Page 48                       Contents

---

## PDF Page 49

JanSahay Learning Handbook                                                                  Part 03: Database development


DATABASE - STEP 04


Question model
Estimated study time: 50 min


01 Kya seekhenge? (What are we learning?)
JSONB, nullable foreign key, composite index, aur conditional questions (depends_on_key).

02 Prerequisites
• Category (Step 2) (page 43)
• JSON (page 27)
• Indexes (page 24)

03 Concept explanation
Question table mein questionnaire database se aata hai - code mein hard-coded nahi. Ye ek field
dictionary bhi hai: eligibility rules isi table ke question_id ko point karenge, yani 'rule kis answer ko
check karta hai'.

category_id NULL ho sakta hai: NULL ka matlab common question (har category mein pucha jaata
hai, jaise age ya state). Non-NULL ka matlab sirf us category ka question.

field_key = machine naam (jaise age, annual_family_income, state), unique. Engine isi se jawab
dhundta hai. answer_type: number, text, boolean, single_choice, multi_choice.

JSONB: options_json mein single/multi choice ke options ki list. MySQL ke JSON jaisa, par
PostgreSQL ka binary version jo indexable hai. Python mein ye list/dict ban jaata hai.

Conditional question: depends_on_key + depends_on_value = 'ye sawaal tabhi dikhao jab dusre
sawaal ka jawab ye ho'. Example (sirf samajhne ke liye): depends_on_key = occupation,
depends_on_value = farmer.


           occupation?                               jawab = farmer                          land-related question
            (single choice)                     matches depends_on_value                           ab dikhao




  Picture it:
  Conditional question = form mein 'Agar aap shaadishuda hain to aage bharein'. Pehle jawab pe nirbhar karta hai ki agla
  sawaal dikhe ya nahi.



04 Detailed code
backend/app/models/question.py (tumhara asli code)

  class Question(Base):
      __tablename__ = "questions"
      __table_args__ = (
          Index("ix_questions_category_id_display_order", "category_id", "display_order"),
      )
      id: Mapped[int] = mapped_column(primary_key=True)
      category_id: Mapped[int | None] = mapped_column(
          ForeignKey("categories.id", ondelete="RESTRICT"), nullable=True
      )
      field_key: Mapped[str] = mapped_column(String(60), unique=True, nullable=False)


Step 4: Question model                                                         Page 49                           Contents

---

## PDF Page 50

JanSahay Learning Handbook                                                                           Part 03: Database development


        label: Mapped[str] = mapped_column(String(255), nullable=False)
        answer_type: Mapped[str] = mapped_column(String(20), nullable=False)
        options_json: Mapped[list | None] = mapped_column(JSONB, nullable=True)
        depends_on_key: Mapped[str | None] = mapped_column(String(60), nullable=True)
        depends_on_value: Mapped[str | None] = mapped_column(String(100), nullable=True)


Line-by-line explanation
 Code                                                        Matlab (Hinglish mein)

 Index("ix_questions_category_id_display_                    Composite index: 'is category ke questions order mein do' query tez.
 order", "category_id", "display_order")

 category_id: Mapped[int | None] ...                         NULL = common question.
 nullable=True

 field_key ... unique=True                                   Har question ka alag machine naam.

 options_json: Mapped[list | None] ...                       Choices ki list; number/text question mein NULL.
 JSONB

 depends_on_key / depends_on_value                           Conditional-question ki shart.



05 JanSahay mein ye kaise use hota hai
Step 17 ka endpoint GET /api/v1/categories/{id}/questions common (NULL) + us category ke
questions order mein dega. Frontend conditional questions ko tabhi dikhayega jab depends_on_key ka
answer depends_on_value se mile. (Excerpt mein help_text, why_we_ask, display_order bhi
hain - poori file tumhare project mein hai.)

06 External learning resources
• PostgreSQL docs - JSON Types
   https://www.postgresql.org/docs/16/datatype-json.html
• SQLAlchemy - PostgreSQL dialect JSONB
   https://docs.sqlalchemy.org/en/20/dialects/postgresql.html#sqlalchemy.dialects.postgresql.JSONB
• SQLAlchemy - Constraints and Indexes
   https://docs.sqlalchemy.org/en/20/core/constraints.html

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Kagaz pe 3 questions design karo (sirf example): ek common (category_id=NULL), ek category-specific, ek
  conditional. Har ke liye field_key, answer_type aur (agar zaroori ho) depends_on_* likho.



08 Common mistakes

  Dhyan rakho:
  • category_id ko NOT NULL bana dena - phir common question store nahi ho paayega.
  • Index(...) ke baad comma bhoolna.
  • options_json mein plain text daalna - wo JSON (list) hona chahiye.



09 Knowledge check


Step 4: Question model                                                                  Page 50                           Contents

---

## PDF Page 51

JanSahay Learning Handbook                                                     Part 03: Database development


1. category_id NULL ka matlab?
2. JSONB kya hai?
3. Conditional question kaise kaam karta hai?
Answers dekho (Answer key, page 130)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 4: Question model                                               Page 51                       Contents

---

## PDF Page 52

JanSahay Learning Handbook                                                                      Part 03: Database development


DATABASE - STEP 05


AdminUser model
Estimated study time: 35-45 min


01 Kya seekhenge? (What are we learning?)
Password hash kyun, is_active vs delete, aur func.now() se timestamp.

02 Prerequisites
• Security basics (page 30)
• Category (Step 2) (page 43)

03 Concept explanation
AdminUser sirf admin ke liye hai (schemes add/publish karne wala). Public users ka login is project mein
nahi hai, isliye ye table alag aur chhoti hai.

password_hash: password kabhi store nahi hota, uska slow hash hota hai (F8 dekho). Column ka
naam password nahi hai taaki galti se plain password rakhne ka mann na kare.

role abhi sirf 'admin'. is_active boolean switch hai: admin ko delete nahi, deactivate karte hain.
Wajah: audit_log.admin_id RESTRICT hai - jis admin ne history banayi use hatane se history toot
jaati.

created_at mein server_default=func.now(): func.now() SQL ka NOW() hai, yani time
database khud bharta hai (Python ki clock pe nirbhar nahi).

  Picture it:
  Admin table = office ka staff register. Naukri chhodne wale ka naam register se kaatte nahi, bas 'ab active nahi' likh dete
  hain, kyunki purane records mein uska naam hai.



04 Detailed code
backend/app/models/admin_user.py (tumhara asli code)

  class AdminUser(Base):
      __tablename__ = "admin_users"
      id: Mapped[int] = mapped_column(primary_key=True)
      email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
      password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
      role: Mapped[str] = mapped_column(
          String(20), nullable=False, default="admin", server_default="admin"
      )
      is_active: Mapped[bool] = mapped_column(
          Boolean, nullable=False, default=True, server_default=text("true")
      )
      created_at: Mapped[datetime] = mapped_column(
          DateTime, nullable=False, server_default=func.now()
      )




Step 5: AdminUser model                                                           Page 52                            Contents

---

## PDF Page 53

JanSahay Learning Handbook                                                                                 Part 03: Database development


Line-by-line explanation
 Code                                                      Matlab (Hinglish mein)

 email ... unique=True                                     Ek email se ek hi admin.

 password_hash ... String(255)                             Hash ke liye kaafi lamba; plain password nahi.

 role ... default="admin",                                 Text default ke liye plain string chalti hai.
 server_default="admin"

 is_active ... server_default=text("true")                 Boolean ka SQL value true hai, isliye text("true").

 created_at ... server_default=func.now()                  Insert pe DB ka time.



05 JanSahay mein ye kaise use hota hai
Step 31 mein login: email se admin dhoondhna, is_active check karna, password ko hash se verify
karna. Step 33 mein har change pe audit_log mein admin_id likhna.

06 External learning resources
• OWASP - Password Storage Cheat Sheet
   https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
• SQLAlchemy - func.now() / SQL expressions
   https://docs.sqlalchemy.org/en/20/core/functions.html

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Kagaz pe likho: ek admin ne 5 programs publish kiye hain. Usne naukri chhod di. Agar hum row delete kar den to
  audit_log ke saath kya hoga? is_active=false se kya bachta hai?



08 Common mistakes

  Dhyan rakho:
  • Plain password password_hash column mein daal dena.
  • Admin ko delete karne ki koshish - RESTRICT error aayega.
  • server_default="true" likhna (string) ki jagah text("true").



09 Knowledge check
1. Column ka naam password_hash kyun?
2. Admin delete karne ke bajaye is_active=false kyun?
3. func.now() kaun chalata hai?
Answers dekho (Answer key, page 130)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya


Step 5: AdminUser model                                                                  Page 53                               Contents

---

## PDF Page 54

JanSahay Learning Handbook                                                    Part 03: Database development



    Maine documentation check ki
    Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 5: AdminUser model                                             Page 54                       Contents

---

## PDF Page 55

JanSahay Learning Handbook                                                                     Part 03: Database development


DATABASE - STEP 06


benefit_components aur benefit_variants
Estimated study time: 40 min


01 Kya seekhenge? (What are we learning?)
Child table pattern: ek parent (program) ke kai child rows, CASCADE delete, aur conditions ke liye JSONB.

02 Prerequisites
 • Program (Step 3) (page 46)
 • Foreign keys (page 24)

03 Concept explanation
Ek scheme ka benefit kabhi ek line mein nahi hota. programs mein ek primary_type (loan/subsidy/...)
hai; extra parts benefit_components mein jaate hain (jaise bank_loan, margin_money_subsidy,
interest_subvention). Ek program ke kai components - one-to-many.

benefit_variants: jab amount condition ke hisaab se badalta hai (region, category, income band).
conditions_json (JSONB) condition rakhta hai aur amount_text user ko dikhane ka text. Sirf display
ke liye; eligibility mein kabhi use nahi hota.

Dono tables program_id pe ON DELETE CASCADE se jude hain: program hata to uske
components/variants bhi chale jaate hain. Ye 'extras' hain (cut order mein pehle yahi kategori aati hai agar
time kam pade).

  Picture it:
  Parent program = thali. Components = thali ki alag katoriyaan; variants = 'shehar ke hisaab se katori ka size alag'.



04 Detailed code
REFERENCE SKETCH (dbml se nikla pattern - file tum khud likhoge)

  class BenefitComponent(Base):
      __tablename__ = "benefit_components"
      id: Mapped[int] = mapped_column(primary_key=True)
      program_id: Mapped[int] = mapped_column(
          ForeignKey("programs.id", ondelete="CASCADE"), nullable=False
      )
      component_type: Mapped[str] = mapped_column(String(30), nullable=False)
      description: Mapped[str | None] = mapped_column(Text, nullable=True)


Line-by-line explanation
 Code                                                 Matlab (Hinglish mein)

 ForeignKey("programs.id",                            Parent delete to child bhi delete.
 ondelete="CASCADE")

 component_type String(30)                            dbml: e.g. bank_loan, margin_money_subsidy, interest_subvention.

 description Text, nullable                           Optional detail.



05 JanSahay mein ye kaise use hota hai



Step 6: benefit_components aur benefit_variants                                   Page 55                           Contents

---

## PDF Page 56

JanSahay Learning Handbook                                                                   Part 03: Database development


Detail page (Step 18) component aur variant dikhayega. benefit_variants mein label
String(100) NOT NULL, conditions_json JSONB, amount_text String(255) hai - exact spec
dbml mein dekho aur wahi pattern follow karo. Workflow: pehle diff dikhao, approval lo, phir ek file likho,
phir __init__.py update.

06 External learning resources
 • SQLAlchemy - Constraints (ForeignKey, ondelete)
    https://docs.sqlalchemy.org/en/20/core/constraints.html
 • PostgreSQL docs - JSON Types
    https://www.postgresql.org/docs/16/datatype-json.html

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  benefit_variant.py khud likho (dbml dekhkar): 4 columns ke alawa program_id FK CASCADE. Phir
  models/__init__.py mein import jodo aur Base.metadata.tables check karo.



08 Common mistakes

  Dhyan rakho:
  • models/__init__.py update na karna.
  • Variant ko eligibility mein use karna - wo sirf display ke liye hai.
  • CASCADE ki jagah RESTRICT lagana ya ulta.



09 Knowledge check
 1. CASCADE ka matlab?
 2. benefit_variants eligibility mein kyun use nahi hota?
 3. Ye table kis group (cut order) mein aati hai?
Answers dekho (Answer key, page 131)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 6: benefit_components aur benefit_variants                                 Page 56                           Contents

---

## PDF Page 57

JanSahay Learning Handbook                                                                        Part 03: Database development


DATABASE - STEP 07


eligibility_rules: engine jo padhta hai
Estimated study time: 60 min


01 Kya seekhenge? (What are we learning?)
Ek row = ek condition: operator, value_json, is_mandatory, is_exclusion,
applies_when_json.

02 Prerequisites
 • Question (Step 4) (page 49)
 • Program (Step 3) (page 46)
 • JSONB (page 49)

03 Concept explanation
eligibility_rules project ka dil hai: har scheme ki har shart ek row. Rule engine (Part 04) inhe padhta hai.
Har row program_id (kis scheme ki) aur question_id (kis jawab pe) se jud ti hai - free-text field_key
ki jagah FK, taaki typo na ho.

operator: eq, neq, in, not_in, gt, gte, lt, lte, between, is_true, is_false. value_json: compare ki value -
18, ["SC","ST"], [18,40]; is_true/is_false mein NULL.

is_mandatory = True: zaroori rule. False: optional, sirf ranking ko asar karta hai. is_exclusion =
True: agar condition meet ho gayi to scheme fail. applies_when_json: rule sirf kuch cases mein lage
(jaise {"occupation":"farmer"}).

description = user ko dikhne wali saaf line. source_section = official page ka kaunsa hissa.
verification_status (verified / unverified, default 'unverified') = kisi insaan ne official page se match
kiya ya nahi.

Kabhi mat bhoolo: rule ka jawab missing ho to wo eligible nahi hota - engine use
NEEDS_VERIFICATION banata hai. Ye database nahi, engine ka kaam hai (Step 20).

   Picture it:
   Rule row = checklist ki ek line: 'umar 18 se kam na ho'. Mandatory = 'zaroori tick', optional = 'bonus tick', exclusion =
   'agar ye ho to seedha reject'.



04 Detailed code
REFERENCE SKETCH (dbml se nikla - file tum khud likhoge)

  class EligibilityRule(Base):
      __tablename__ = "eligibility_rules"
      __table_args__ = (Index("ix_eligibility_rules_program_id", "program_id"),)
      id: Mapped[int] = mapped_column(primary_key=True)
      program_id: Mapped[int] = mapped_column(
          ForeignKey("programs.id", ondelete="CASCADE"), nullable=False
      )
      question_id: Mapped[int] = mapped_column(
          ForeignKey("questions.id", ondelete="RESTRICT"), nullable=False
      )
      operator: Mapped[str] = mapped_column(String(10), nullable=False)
      value_json: Mapped[dict | list | int | None] = mapped_column(JSONB, nullable=True)
      is_mandatory: Mapped[bool] = mapped_column(


Step 7: eligibility_rules: engine jo padhta hai                                     Page 57                             Contents

---

## PDF Page 58

JanSahay Learning Handbook                                                                             Part 03: Database development


            Boolean, nullable=False, default=True, server_default=text("true")
        )
        # is_exclusion, applies_when_json, description, source_section,
        # verification_status: dbml dekhkar isi pattern pe


Line-by-line explanation
 Code                                                         Matlab (Hinglish mein)

 question_id ... ondelete="RESTRICT"                          Question tabhi delete ho jab koi rule use na kar raha ho.

 operator String(10)                                          Allowed values CHECK constraint se Step 11 mein enforce hongi.

 value_json ... JSONB                                         Number, string ya list - isliye JSONB. Type hint tum apni file mein
                                                              sochke likhna.

 is_mandatory ... server_default=text("tr                     Default zaroori rule.
 ue")



05 JanSahay mein ye kaise use hota hai
Step 21 ka evaluate_rule() ek row padhta hai: operator, value_json, aur user ka answer. Rule
'age gte 18' = operator='gte', value_json=18, question_id = age wale question ki id.

06 External learning resources
 • PostgreSQL docs - JSON Types
    https://www.postgresql.org/docs/16/datatype-json.html
 • SQLAlchemy - Constraints and Indexes
    https://docs.sqlalchemy.org/en/20/core/constraints.html

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

   Khud karo:
   3 rules kagaz pe likho (sirf demo): (1) mandatory, (2) optional, (3) exclusion. Har ke liye operator, value_json,
   description likho. Phir socho: user ne wo question skip kiya to kya state banegi?



08 Common mistakes

   Dhyan rakho:
   • Exclusion aur mandatory ko ulat dena: exclusion = 'meet hui to FAIL'.
   • value_json ko text column bana dena - list/number JSON hi rakho.
   • Rule ko free-text field_key se jodna - dbml mein question_id FK hai.



09 Knowledge check
 1. Optional rule kisko asar karta hai?
 2. is_exclusion=True ka matlab?
 3. question_id FK kyun, text field_key kyun nahi?
Answers dekho (Answer key, page 131)


10 Completion checklist


Step 7: eligibility_rules: engine jo padhta hai                                          Page 58                            Contents

---

## PDF Page 59

JanSahay Learning Handbook                                                     Part 03: Database development



     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 7: eligibility_rules: engine jo padhta hai                      Page 59                       Contents

---

## PDF Page 60

JanSahay Learning Handbook                                                                     Part 03: Database development


DATABASE - STEP 08


documents (tum khud likhoge)
Estimated study time: 30-40 min


01 Kya seekhenge? (What are we learning?)
Ek chhota table khud banana: spec padhna, model likhna, __init__.py mein jodna - bina kisi sample
code ke.

02 Prerequisites
 • Steps 2-6 (page 43)

03 Concept explanation
Ye step tumhara solo exercise hai. Is file (document.py) ko AI nahi likhta - tum likhte ho, taaki tum bina
madad ke ek model banane ka confidence paao. Is page par sirf spec hai, code nahi.

Kya store hota hai: scheme ke liye zaroori documents ki list (jaise 'Aadhaar'), kyun chahiye (purpose),
aur requirement: mandatory / conditional / lender_specific.

Plan: dbml padho -> apne shabdon mein columns ki list likho -> Step 2-6 ka pattern copy karne ke bajaye
samajh ke likho -> __init__.py mein jodo -> Base.metadata.tables se check karo -> mentor/AI se
diff review karwao.

  Picture it:
  Ye driving test ka solo round hai: ab tak instructor saath tha, ab tum akele gaadi chalate ho aur baad mein instructor
  review karta hai.



04 Spec aur checklist
 Column                                    Type (dbml)                    Rule

 id                                        int, pk, increment             primary key

 program_id                                int                            NOT NULL, FK programs.id, ON DELETE
                                                                          CASCADE, index

 name                                      varchar(255)                   NOT NULL

 purpose                                   varchar(255)                   nullable

 requirement                               varchar(20)                    NOT NULL, default 'mandatory'; values:
                                                                          mandatory, conditional, lender_specific



05 JanSahay mein ye kaise use hota hai
Detail page (Step 18) in documents ko 'kya-kya le ke jaana hai' list mein dikhayega. Bina samjhe copy
karoge to Step 12 ke tests mein pakda jaoge, isliye khud likho.

06 External learning resources
 • SQLAlchemy - ORM Quick Start
      https://docs.sqlalchemy.org/en/20/orm/quickstart.html
 • SQLAlchemy - Constraints and Indexes
      https://docs.sqlalchemy.org/en/20/core/constraints.html


Step 8: documents (tum khud likhoge)                                             Page 60                            Contents

---

## PDF Page 61

JanSahay Learning Handbook                                                                   Part 03: Database development


Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Exercise = poora step. backend/app/models/document.py likho. Check karo: (1) requirement ka default
  Python aur database dono mein hai? (2) program_id pe index hai? (3) FK ka ondelete sahi hai? Phir DDL print
  karke dbml se match karo.



08 Common mistakes

  Dhyan rakho:
  • server_default bhool jaana (sirf default likhna).
  • ondelete="CASCADE" ki jagah RESTRICT.
  • Index bhool jaana ya __init__.py update na karna.



09 Knowledge check
 1. Is table ka parent kaun hai aur delete rule kya?
 2. requirement ki allowed values?
 3. Model likhne ke baad pehla check kya?
Answers dekho (Answer key, page 131)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 8: documents (tum khud likhoge)                                            Page 61                           Contents

---

## PDF Page 62

JanSahay Learning Handbook                                                                  Part 03: Database development


DATABASE - STEP 09


application_steps aur
application_channels
Estimated study time: 45-55 min


01 Kya seekhenge? (What are we learning?)
Composite unique constraint (program_id, step_no), channel types, aur nakli 'Apply' button
chhupana.

02 Prerequisites
 • Program (Step 3) (page 46)
 • Constraints (page 24)

03 Concept explanation
application_steps: scheme apply karne ke ordered steps. step_no ke saath instruction.
(program_id, step_no) unique: ek program ke do 'step 2' nahi ho sakte - ye composite unique
constraint hai (do columns ka combination unique).

application_channels: scheme kahan se apply hoti hai - portal, bank, agency, office, list_based,
project_based, lender_based, local_body. Fields: name, url, contact_info, verification_status,
verified_on. verification_status = verified tabhi jab us scheme ka official page actually
reach hua ho.

Apply button ka rule (product truth): agar scheme ka koi direct application channel nahi to Apply button
chhupa do. dbml kehta hai ki list_based aur 'similar' types UI ko nakli Apply button chhupane ka signal
dete hain; kaun-kaun se types exactly hide karte hain wo tumhe Decisions.md mein tay karna hai.

Dono tables program_id pe CASCADE hain; channels pe program_id index bhi hai.

  Picture it:
  Steps = recipe ke numbered steps (step 1, 2, 3; do 'step 2' nahi chalenge). Channel = 'khana kahan se milega': dukaan,
  online, ya sirf list mein naam aane par ghar tak.



04 Detailed code
REFERENCE SKETCH (composite unique ka pattern)

  class ApplicationStep(Base):
      __tablename__ = "application_steps"
      __table_args__ = (
          UniqueConstraint(
              "program_id", "step_no",
              name="uq_application_steps_program_id_step_no",
          ),
      )
      id: Mapped[int] = mapped_column(primary_key=True)
      program_id: Mapped[int] = mapped_column(
          ForeignKey("programs.id", ondelete="CASCADE"), nullable=False
      )
      step_no: Mapped[int] = mapped_column(Integer, nullable=False)
      instruction: Mapped[str] = mapped_column(Text, nullable=False)




Step 9: application_steps aur application_channels                             Page 62                           Contents

---

## PDF Page 63

JanSahay Learning Handbook                                                                                Part 03: Database development


Line-by-line explanation
 Code                                                         Matlab (Hinglish mein)

 UniqueConstraint("program_id", "                             Dono columns ka jod unique. Name dena achha hai taaki migration
 step_no", name=...)                                          mein pehchaan rahe.

 instruction ... Text, nullable=False                         Step ka text khali nahi ho sakta.

 (application_channels)                                       Default 'unverified'; 'verified' tabhi jab official page reach hua.
 verification_status



05 JanSahay mein ye kaise use hota hai
Step 18 ka detail endpoint steps ko step_no order mein deta hai aur channels list se decide hota hai ki
frontend pe Apply button dikhega ya nahi (Step 29).

06 External learning resources
 • SQLAlchemy - UniqueConstraint
    https://docs.sqlalchemy.org/en/20/core/constraints.html#unique-constraint
 • PostgreSQL docs - Constraints
    https://www.postgresql.org/docs/16/ddl-constraints.html

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Kagaz pe ek program ke 3 demo steps likho. Ab 'step 2' dobara likhne ki koshish karo - kaunsa constraint rokega? Phir
  socho agar step_no ke bina sirf program_id unique hota to kya galat hota?



08 Common mistakes

  Dhyan rakho:
  • program_id ko akela unique bana dena - tab ek program ka sirf ek step ho paata.
  • Channel ko 'verified' maan lena bina official page dekhe.
  • Channel nahi hai phir bhi Apply button dikhana - product rule todna.



09 Knowledge check
 1. (program_id, step_no) unique kyun?
 2. Channel 'verified' kab?
 3. Koi channel nahi to UI ko kya karna chahiye?
Answers dekho (Answer key, page 131)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon

Step 9: application_steps aur application_channels                                         Page 63                                  Contents

---

## PDF Page 64

JanSahay Learning Handbook                                                                   Part 03: Database development


DATABASE - STEP 10


program_sources aur audit_log
Estimated study time: 45 min


01 Kya seekhenge? (What are we learning?)
Trust fields (official source links) aur append-only audit log ka design.

02 Prerequisites
 • Program (Step 3) (page 46)
 • AdminUser (Step 5) (page 52)

03 Concept explanation
program_sources: har program ke official source links: source_level (O1, O2, B, N, T - 'kitna official'),
title, url, section, date_accessed (wo din jab tumne padha). 'Source level' ki exact definition
tumhare Decisions.md/SYNOPSIS.md mein hai (mere paas nahi).

audit_log: har admin change ek row: admin_id (NOT NULL, RESTRICT), program_id (nullable,
RESTRICT), action (create, edit, publish, archive, verify), details_json (kya badla), created_at.

Append-only = sirf rows jodo; kabhi edit/delete nahi. Isse history par bharosa rehta hai. Is project mein ye
app-level discipline hai: code mein audit_log ke liye UPDATE/DELETE likhna hi nahi.

Consequence: audit_log.program_id RESTRICT hai, isliye jis program ka audit row ban gaya wo
kabhi delete nahi hoga, sirf archived hoga.


      Admin publish karta hai                                 audit_log mein                  row kabhi edit/delete
                program                                         ek naya row                          nahi hota




  Picture it:
  Audit log = bank passbook: nayi entry aati hai, purani entry pe whitener nahi lagta. Sources = kitaab ke peeche ka
  bibliography: 'ye jaankari yahan se aayi, is din padhi'.



04 JanSahay mein ye kaise use hota hai
Step 33: har create/edit/publish/archive/verify ke saath ek audit row likhna. Detail page (Step 29)
program_sources ke links aur last_verified_on dikhata hai - ye dono 'never cut' list mein hain.

05 External learning resources
 • OWASP - Logging Cheat Sheet
    https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
 • PostgreSQL docs - Constraints
    https://www.postgresql.org/docs/16/ddl-constraints.html

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


06 Practical exercise



Step 10: program_sources aur audit_log                                          Page 64                           Contents

---

## PDF Page 65

JanSahay Learning Handbook                                                                  Part 03: Database development



  Khud karo:
  dbml se do tables ki columns list apne notebook mein likho, phir har column ke aage likho NULL ho sakta hai ya nahi.
  Phir apne shabdon mein samjhao: audit row ke baad program delete kyun nahi ho sakta?



07 Common mistakes

  Dhyan rakho:
  • audit_log row ko 'galti sudharne ke liye' edit kar dena.
  • date_accessed mein scheme ki date likhna - ye tumne page kab padha wo date hai.
  • details_json mein password ya secret daal dena.



08 Knowledge check
 1. Append-only ka matlab?
 2. date_accessed kya hai?
 3. Program archive hi kyun hota hai, delete kyun nahi?
Answers dekho (Answer key, page 131)


09 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 10: program_sources aur audit_log                                         Page 65                           Contents

---

## PDF Page 66

JanSahay Learning Handbook                                                                  Part 03: Database development


DATABASE - STEP 11


Alembic: migrations aur CHECK
constraints
Estimated study time: 90 min


01 Kya seekhenge? (What are we learning?)
Migration kya hai, revision history, upgrade head/downgrade base, hand-written CHECK constraints,
aur downgrade mein data kyun ud sakta hai.

02 Prerequisites
 • Base.metadata (Step 1) (page 40)
 • Constraints (page 24)
 • venv aur .env (page 22)

03 Concept explanation
Alembic = database schema ka version control. Har badlav ek migration file hai jisme upgrade() (aage
badho) aur downgrade() (peeche jao) functions hote hain. Har file ka ek revision id aur ek
down_revision (pichli file) hota hai - isse ek chain (history) banti hai, git ke commits ki tarah.

Setup (tumhare approval ke baad): backend se alembic init migrations alembic.ini aur
migrations/ folder banata hai. Phir env.py mein do cheezein jodni hain: database URL
(settings.DATABASE_URL se - secrets alembic.ini mein nahi) aur target_metadata =
Base.metadata (aur saare models import hone chahiye, warna Alembic ko tables dikhengi hi nahi).

Autogenerate: alembic revision --autogenerate -m "..." metadata aur database ko compare
karke migration likhta hai. Ye perfect nahi hai: CHECK constraints autogenerate nahi hote, kuch badlav
miss ho sakte hain. Isliye generated file ko hamesha khud padho aur CHECK constraints hand-write karo
(op.create_check_constraint).

Commands: alembic upgrade head (sab lagao), alembic downgrade base (sab undo), alembic
current (abhi kahan), alembic history (chain dekho). Downgrade khatarnak ho sakta hai:
drop_table/drop_column data hamesha ke liye hata deta hai. Dev DB pe chalate ho to theek, par asli
data pe nahi.

Tumhare rule: Alembic, database banana, install - sab bina approval ke nahi. Har schema change = ek
migration.


       models badle                revision --autogenerate        tum review + CHECK                 upgrade head
          (Python)                       migration file               hand-write karo                 DB mein lagao




  Picture it:
  Migration = ghar ke renovation ke dated blueprints. Har naya blueprint pichle pe chalta hai. downgrade = purana
  blueprint wapas, par agar deewar tod di thi to uska saman bhi gaya.



04 Detailed code
migrations/versions/xxxx_create_tables.py (SKETCH - structure samajhne ke liye)



Step 11: Alembic: migrations aur CHECK constraints                              Page 66                             Contents

---

## PDF Page 67

JanSahay Learning Handbook                                                                        Part 03: Database development


  revision = "a1b2c3d4e5f6"              # is migration ka id
  down_revision = None                    # pehli migration, koi parent nahi



  def upgrade() -> None:
      op.create_table("categories",
          sa.Column("id", sa.Integer(), primary_key=True),
          sa.Column("code", sa.String(40), nullable=False),
          sa.UniqueConstraint("code"),
      )
      # CHECK constraints autogenerate nahi hote - hand-write:
      op.create_check_constraint(
          "ck_programs_status", "programs",
          "status IN ('draft', 'published', 'archived')",
      )



  def downgrade() -> None:
      op.drop_table("categories")             # DATA bhi gaya!


Line-by-line explanation
 Code                                                Matlab (Hinglish mein)

 revision / down_revision                            Chain ki link: kaun si migration kiske baad aati hai.

 op.create_table(...)                                Alembic ka 'CREATE TABLE'. Parent tables pehle, child baad mein.

 op.create_check_constraint(...)                     Allowed values database level pe enforce - tumhari dbml notes ke
                                                     hisaab se.

 downgrade(): op.drop_table                          Table hatate hi uski saari rows bhi chali jaati hain.


CHECK constraints jo dbml notes se aayenge (tum verify karke likhna)
 Table.column                                   Allowed values (dbml se)

 programs.status                                draft, published, archived

 programs.operational_status                    active, unclear, suspended, discontinued

 programs.govt_level                            central, state

 programs.primary_type                          loan, subsidy, grant, scholarship, guarantee, rental, recognition, other

 questions.answer_type                          number, text, boolean, single_choice, multi_choice

 eligibility_rules.operator                     eq, neq, in, not_in, gt, gte, lt, lte, between, is_true, is_false

 eligibility_rules.verification_status /        verified, unverified
 application_channels.verification_status

 documents.requirement                          mandatory, conditional, lender_specific

 application_channels.channel_type              portal, bank, agency, office, list_based, project_based, lender_based,
                                                local_body

 audit_log.action                               create, edit, publish, archive, verify



05 JanSahay mein ye kaise use hota hai
Ye step Phase 1 ka pull hai: iske baad tables asli mein database mein banti hain. Pehle jansahay_dev
pe, approval ke saath. Revision chain alembic history se dekh sakte ho.

06 External learning resources

Step 11: Alembic: migrations aur CHECK constraints                                 Page 67                            Contents

---

## PDF Page 68

JanSahay Learning Handbook                                                                   Part 03: Database development


 • Alembic - Tutorial
      https://alembic.sqlalchemy.org/en/latest/tutorial.html
 • Alembic - Auto Generating Migrations
      https://alembic.sqlalchemy.org/en/latest/autogenerate.html
 • Alembic - Operation Reference
      https://alembic.sqlalchemy.org/en/latest/ops.html

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Kagaz pe likho: 3 migrations ki chain draw karo (A -> B -> C) aur down_revision likho. Phir socho: C ka downgrade
  chalane se kaun sa data ud sakta hai agar C ne ek column add kiya tha?



08 Common mistakes

  Dhyan rakho:
  •    Autogenerate ki file bina padhe upgrade chala dena.
  •    env.py mein models import na karna - 'no changes detected'.
  •    CHECK constraints bhool jaana - Alembic nahi likhta.
  •    Password mein % ho aur set_main_option mein bina %% likhe URL dena (configparser error).



09 Knowledge check
 1. down_revision kya hai?
 2. Autogenerate kaunsi cheez nahi likhta?
 3. Downgrade data kyun kho sakta hai?
Answers dekho (Answer key, page 131)


10 Completion checklist
       Maine concept samajh liya
       Main code explain kar sakta/sakti hoon
       Maine exercise complete kiya
       Maine documentation check ki
       Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 11: Alembic: migrations aur CHECK constraints                              Page 68                           Contents

---

## PDF Page 69

JanSahay Learning Handbook                                                                    Part 03: Database development


DATABASE - STEP 12


Model tests (jansahay_test, rollback per
test)
Estimated study time: 75 min


01 Kya seekhenge? (What are we learning?)
pytest fixtures, alag test database, aur har test ke baad data rollback.

02 Prerequisites
 • Exceptions (page 20)
 • Transactions (page 24)
 • Alembic (Step 11) (page 66)

03 Concept explanation
Test = script jo khud check kare ki output sahi hai. pytest test_ se shuru hone wale functions chalata
hai; assert fail to test fail.

Test database alag: tests hamesha jansahay_test pe, kabhi jansahay_dev pe nahi.
jansahay_test abhi exist nahi karta; banana tumhare approval ka open item hai (command tum
chalaoge: CREATE DATABASE jansahay_test; psql mein). Safety ke liye test setup mein ek assert
rakho ki connect hone wala database ka naam jansahay_test hi hai.

Fixture = test ke liye taiyaar cheez (jaise database session). Rollback per test: har test ek transaction ke
andar chalta hai aur end mein rollback - to ek test ka data dusre ko nahi dikhta aur database saaf rehta
hai.

4 model tests ke suggested ideas (tum final tay karna): duplicate categories.code par error; NOT
NULL todne par error; programs.category_id RESTRICT (category delete na ho); server_default
kaam kare (bina value diye status 'draft').

  Picture it:
  Rollback = pencil se likhna, test khatam hote hi rubber se saaf. Real database pe pen se test nahi karte.



04 Detailed code
tests/conftest.py (SKETCH - pattern samajhne ke liye)

  import pytest
  from sqlalchemy import create_engine
  from sqlalchemy.orm import Session

  engine = create_engine("postgresql+psycopg://USER:PASSWORD@localhost:5432/jansahay_test")



  @pytest.fixture
  def db_session():
      connection = engine.connect()
      transaction = connection.begin()
      session = Session(bind=connection, join_transaction_mode="create_savepoint")
      yield session            # test yahan chalta hai
      session.close()
      transaction.rollback()   # sab undo


Step 12: Model tests (jansahay_test, rollback per test)                         Page 69                           Contents

---

## PDF Page 70

JanSahay Learning Handbook                                                                                  Part 03: Database development


        connection.close()


Line-by-line explanation
 Code                                                        Matlab (Hinglish mein)

 @pytest.fixture                                             Is function ko fixture banata hai (decorator, F3).

 connection.begin()                                          Bahar ka transaction jo kabhi COMMIT nahi hoga.

 join_transaction_mode="create_savepoint"                    Test ke andar session.commit() bhi ho to bahar wala rollback
                                                             sab saaf kar de.

 yield session                                               Test ko session do; test ke baad neeche ka cleanup chalta hai.

 transaction.rollback()                                      Test ka saara data hat gaya.



05 JanSahay mein ye kaise use hota hai
Ye 4 tests 'never cut' list mein hain (DB tests). Real URL kabhi code mein nahi - sketch mein
USER/PASSWORD nakli hain; asli URL .env se aayega. Tables test DB mein pehle Alembic upgrade
head se bani honi chahiye.

06 External learning resources
 • pytest - Getting Started
    https://docs.pytest.org/en/stable/getting-started.html
 • pytest - Fixtures
    https://docs.pytest.org/en/stable/how-to/fixtures.html
 • SQLAlchemy - Joining a Session into an External Transaction
    https://docs.sqlalchemy.org/en/20/orm/session_transaction.html#joining-a-session-into-an-external-transaction-such-as-for-test-suites

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Ek test kagaz pe design karo: 'duplicate category code'. Arrange (do rows), Act (flush), Assert (IntegrityError
  aaya). Phir socho: test ke baad rollback na ho to kya galat hoga?



08 Common mistakes

  Dhyan rakho:
  • Tests jansahay_dev pe chala dena.
  • Fixture mein rollback bhool jaana - tests ek-dusre ko bigaadte hain.
  • Test DB mein tables na hona - pehle migration.



09 Knowledge check
 1. Test DB alag kyun?
 2. Rollback per test se kya hota hai?
 3. assert fail ho to?
Answers dekho (Answer key, page 131)




Step 12: Model tests (jansahay_test, rollback per test)                                     Page 70                                Contents

---

## PDF Page 71

JanSahay Learning Handbook                                                     Part 03: Database development



10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 12: Model tests (jansahay_test, rollback per test)              Page 71                       Contents

---

## PDF Page 72

JanSahay Learning Handbook                                                              Part 03: Database development


DATABASE - STEP 13


Seed: categories aur questions
Estimated study time: 50 min


01 Kya seekhenge? (What are we learning?)
Seed script, idempotent (baar-baar chalane par duplicate nahi), aur 'sirf static data' ka rule.

02 Prerequisites
 • Category (Step 2) (page 43)
 • Question (Step 4) (page 49)
 • Migration (Step 11) (page 66)

03 Concept explanation
Seed = database ko shuruaati data se bharna. Is step mein sirf static, scheme-free data: 3 categories
(education, business, agriculture) aur unke questions. Koi scheme fact nahi - wo Step 14 mein official
pages se aayega.

Idempotent = baar-baar chalao to bhi same result. Seed ko aisa likho ki row pehle se ho to dobara na jode
(jaise code se dhoondh kar). Isse script do baar chalane par UNIQUE error nahi aata.

Questions ka source: wo cheezein jo rules ko chahiye. dbml ke example field_key: age,
annual_family_income, state. Poori questions list tum scheme rules se design karoge (sirf wohi
poocho jo kisi rule ko chahiye) - main koi list invent nahi kar raha.

Categories ke display_order aur question ke depends_on_* bhi yahin set hote hain.

  Picture it:
  Seed = nayi dukaan mein pehle din ki shelves lagana. Rozana naya saman (schemes) alag se aata hai; shelves ek
  baar lagti hain aur dobara lagane se doosri shelf nahi banti.



04 Detailed code
scripts/seed_categories.py (SKETCH - pattern)

  from sqlalchemy import select

  CATEGORIES = [
      ("education", "Education", 1),
      ("business", "Business", 2),
      ("agriculture", "Agriculture", 3),
  ]

  for code, name, order in CATEGORIES:
      exists = db.scalar(select(Category).where(Category.code == code))
      if exists is None:                 # idempotent
          db.add(Category(code=code, name=name, display_order=order))
  db.commit()




Step 13: Seed: categories aur questions                                    Page 72                          Contents

---

## PDF Page 73

JanSahay Learning Handbook                                                                            Part 03: Database development


Line-by-line explanation
 Code                                                         Matlab (Hinglish mein)

 CATEGORIES = [...]                                           Static data ek jagah, saaf.

 db.scalar(select(Category).where(...))                       Pehle dhoondho ki ye code pehle se hai ya nahi.

 if exists is None:                                           Nahi hai tabhi add karo.

 db.commit()                                                  Ab pakka. (Test DB pe nahi, dev pe approval ke saath.)



05 JanSahay mein ye kaise use hota hai
Step 16-17 ke endpoints (categories, questions) seed ke bina khaali list dete. Frontend ka need-selection
page (Step 26) in 3 categories se bharta hai.

06 External learning resources
 • SQLAlchemy - Using INSERT Statements
    https://docs.sqlalchemy.org/en/20/tutorial/data_insert.html
 • SQLAlchemy - Session Basics
    https://docs.sqlalchemy.org/en/20/orm/session_basics.html

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Kagaz pe 5 questions ke field_key likho jo 3 needs ke liye common honge aur 2 jo sirf ek need ke honge. Har ke liye
  answer_type bhi likho. (Ye sirf practice hai; final list scheme rules se banegi.)



08 Common mistakes

  Dhyan rakho:
  • Seed ko non-idempotent likhna - dusre run pe UNIQUE error.
  • Seed mein scheme data daal dena - ye Step 14 ka kaam hai, aur sirf official source se.
  • Seed script seedha jansahay_dev pe bina approval chalana.



09 Knowledge check
 1. Idempotent seed kya?
 2. Is step mein scheme data kyun nahi?
 3. Questions kis basis pe tay hote hain?
Answers dekho (Answer key, page 131)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon

Step 13: Seed: categories aur questions                                                     Page 73                       Contents

---

## PDF Page 74

JanSahay Learning Handbook                                                                      Part 03: Database development


DATABASE - STEP 14


Seed: 9 verified schemes
Estimated study time: Multi-day (research)


01 Kya seekhenge? (What are we learning?)
Official government pages se data nikalna, 'unknown stays NULL', source/verified/date fields bharna.

02 Prerequisites
 • Program (Step 3) (page 46)
 • eligibility_rules (Step 7) (page 57)
 • Steps 9-10 (page 62)

03 Concept explanation
Lock 9 schemes: har need (education, business, agriculture) ki 3, jisme kam se kam 1 central + 1
Karnataka. Pehle sirf 9. Baki 6 tabhi jab time bache.

Product truth: scheme ka naam, URL, amount, date, document list, eligibility conditions - sab sirf official
government pages se. Page mein nahi likha to NULL. Andaza ya 'shayad' kabhi nahi. Is handbook mein
bhi koi scheme data nahi diya gaya.

Har scheme ke liye kya bharna hai: programs ki row, benefit_* (agar page mein ho),
eligibility_rules (har rule ke saath source_section), documents, application_steps,
application_channels (verified tabhi jab official page reach hua), program_sources (link +
date_accessed), aur last_verified_on (jis din insaan ne page padha).

Quality gate: kisi aur insaan ya tum khud, official page ke saamne, har field dobara match karo.
operational_status='unclear' wali scheme publish nahi hoti. Publishing se pehle
verification_status sach hona chahiye.

  Picture it:
  Ye journalism jaisa hai: har claim ke saath source aur date. 'Sunne mein aaya' nahi chalta.



04 Spec aur checklist
 Per-scheme checklist                                                                               Done?

 Official page(s) mile; URL aur date_accessed note kiya

 programs row: sirf wohi fields jo page mein likhi hain; baaki NULL

 eligibility_rules: har rule ke saath description + source_section

 documents aur application_steps page se, bina badle

 application_channels: direct channel nahi to NULL/list_based type, Apply hide

 program_sources aur last_verified_on bhare

 operational_status sahi (unclear nahi ho to hi publish)

 Dobara match kiya: har field official page ke saamne



05 JanSahay mein ye kaise use hota hai

Step 14: Seed: 9 verified schemes                                                Page 74                            Contents

---

## PDF Page 75

JanSahay Learning Handbook                                                                    Part 03: Database development


Ye data demo ki jaan hai. Rule engine ke tests (Step 24) aur results page ke 'potentially eligible' labels isi
data pe chalte hain. Cut order mein 9 se zyada schemes pehle cut hote hain, 9 nahi.

06 External learning resources
 • PostgreSQL docs - DATE/TIME types (last_verified_on, date_accessed)
      https://www.postgresql.org/docs/16/datatype-datetime.html

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Ek scheme chuno aur uska official page khol ke sirf kagaz pe upar wali checklist ke 5 points pe mile/nahi mile likho. Jo
  nahi mila uske aage 'NULL' likho.



08 Common mistakes

  Dhyan rakho:
  •    Blog ya news site ko 'official' maan lena.
  •    Amount ya date andaze se bhar dena.
  •    Channel 'verified' likhna bina official page reach kiye.
  •    last_verified_on mein purani date copy karna.



09 Knowledge check
 1. Page mein jaankari na ho to column mein kya?
 2. Kaun si schemes pehle?
 3. last_verified_on kya hai?
Answers dekho (Answer key, page 132)


10 Completion checklist
       Maine concept samajh liya
       Main code explain kar sakta/sakti hoon
       Maine exercise complete kiya
       Maine documentation check ki
       Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 14: Seed: 9 verified schemes                                               Page 75                           Contents

---

## PDF Page 76

JanSahay Learning Handbook                                                                             Part 04: Backend development


PART 04



Backend development
Steps 15-24: Pydantic, FastAPI endpoints, matching engine, tests


Pehle API (Steps 15-19), phir matching engine (Steps 20-24) - project ka dil. Engine pure Python hai; koi
AI nahi. Neeche precedence ka diagram hai.


                     1. NOT ELIGIBLE                                                                  Rule: NOT_SATISFIED
             ek bhi mandatory fail / exclusion meet                                                        condition fail



                                                                       priority ghatti hai
            2. MORE INFORMATION NEEDED                                                             Rule: NEEDS_VERIFICATION
                 koi jawab missing / unverified                        (upar wala jeeta)                 answer nahi mila



               3. POTENTIALLY ELIGIBLE                                                                  Rule: SATISFIED
                 sab mandatory rules satisfied                                                            condition pass


                                    Figure: Rule ke 3 states (right) se scheme ke 3 results (left).

Is part ke chapters
 • Step 15: Pydantic schemas - 60 min
 • Step 16: Routes: categories aur programs - 75 min
 • Step 17: Questions endpoint, path params aur 404 - 60 min
 • Step 18: Program detail endpoint - 75 min
 • Step 19: Swagger check aur API tests - 75 min
 • Step 20: Rule format aur teen states - 60 min
 • Step 21: evaluate_rule aur evaluate_program - 90 min
 • Step 22: Precedence, ranking, explanations - 75 min
 • Step 23: POST /api/v1/match - 75 min
 • Step 24: Engine unit tests - 90 min




Step 14: Seed: 9 verified schemes                                                        Page 76                            Contents

---

## PDF Page 77

JanSahay Learning Handbook                                                               Part 04: Backend development


BACKEND - STEP 15


Pydantic schemas
Estimated study time: 60 min


01 Kya seekhenge? (What are we learning?)
Schema vs model, validation, from_attributes, aur kyun database model seedha API se nahi bheja
jaata.

02 Prerequisites
• Type hints (page 17)
• HTTP aur JSON (page 27)
• Category model (page 43)

03 Concept explanation
Pydantic ek library hai jo type hints padhkar data validate karti hai. Schema = API ke input/output ka
shape (Pydantic class). Model = database table ka Python roop (SQLAlchemy class). Dono alag cheezein
hain.

Alag kyun? Model mein password_hash jaise andar ke fields ho sakte hain jo bahar nahi jaane chahiye;
schema tay karta hai ki bahar sirf kya jaaye. Aur schema input validate karta hai - galat data par FastAPI
khud 422 deta hai.

model_config = ConfigDict(from_attributes=True) kehta hai: 'mujhe SQLAlchemy object se
bhi bhar sakte ho' (attributes padhkar). Isse route se model return karne par Pydantic use schema mein
badal deta hai.

Folder: backend/app/schemas/. Server pe validate karna rule hai - frontend ki checking pe bharosa
nahi.

  Picture it:
  Model = ghar ke andar ka poora samaan. Schema = shop-window: sirf wo dikhao jo bahar jaana chahiye, aur shop
  mein aane wale saman ki bhi jaanch karo.



04 Detailed code
backend/app/schemas/category.py (SKETCH)

  from pydantic import BaseModel, ConfigDict



  class CategoryOut(BaseModel):
      model_config = ConfigDict(from_attributes=True)

       id: int
       code: str
       name: str
       description: str | None = None
       display_order: int




Step 15: Pydantic schemas                                                  Page 77                          Contents

---

## PDF Page 78

JanSahay Learning Handbook                                                                         Part 04: Backend development


Line-by-line explanation
 Code                                                      Matlab (Hinglish mein)

 class CategoryOut(BaseModel):                             Pydantic schema; Out = response ka shape.

 ConfigDict(from_attributes=True)                          SQLAlchemy object se fields padhne ki ijazat.

 description: str | None = None                            Optional field, default None.

 id: int                                                   Pydantic type check: "abc" aaya to ValidationError.



05 JanSahay mein ye kaise use hota hai
Categories, questions, program summary/detail, match request/response - sab ke schemas yahin
banenge. Password hash kisi schema mein nahi hoga.

06 External learning resources
• Pydantic - Models
   https://docs.pydantic.dev/latest/concepts/models/
• Pydantic - Fields
   https://docs.pydantic.dev/latest/concepts/fields/
• FastAPI - Response Model
   https://fastapi.tiangolo.com/tutorial/response-model/

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Ek schema QuestionOut kagaz pe likho (field_key, label, answer_type, options_json, depends_on_*). Socho
  options_json ka type kya hoga aur kaun se fields optional honge.



08 Common mistakes

  Dhyan rakho:
  • Database model ko seedha response mein bhejna - andar ke fields leak.
  • from_attributes bhool jaana - 'object is not iterable' jaisa error.
  • Server-side validation hata ke frontend pe chhod dena.



09 Knowledge check
1. Schema aur model mein fark?
2. Galat type aane par kya hota hai?
3. from_attributes kyun?
Answers dekho (Answer key, page 132)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya


Step 15: Pydantic schemas                                                              Page 78                        Contents

---

## PDF Page 79

JanSahay Learning Handbook                                                     Part 04: Backend development



     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 15: Pydantic schemas                                            Page 79                      Contents

---

## PDF Page 80

JanSahay Learning Handbook                                                                  Part 04: Backend development


BACKEND - STEP 16


Routes: categories aur programs
Estimated study time: 75 min


01 Kya seekhenge? (What are we learning?)
Router, DB session dependency (Depends), query parameter filter, aur response model.

02 Prerequisites
 • Decorators (page 17)
 • Pydantic schemas (Step 15) (page 77)
 • HTTP (page 27)
 • Seed (Step 13) (page 72)

03 Concept explanation
FastAPI Python functions ko HTTP routes mein badalta hai. @router.get("") = 'GET request aaye to
ye function chalao'. Return kiya hua object response_model schema ke through JSON ban jaata hai.
Prefix /api/v1 project ka fixed rule hai.

Database session: SQLAlchemy mein Session = database se baat karne ka ek 'seating'. Har request ko
apna session chahiye jo kaam ke baad band ho. FastAPI ka dependency injection yeh karta hai: db:
Session = Depends(get_db) likhne par FastAPI pehle get_db() chalata hai aur session function ko
deta hai.

Query parameter: GET /api/v1/programs?category=education - ? ke baad filter. Function
parameter category: str se aata hai. Public routes sirf published programs dikhate hain.

Dhyan: DATABASE_URL ka driver postgresql+psycopg:// hona chahiye (psycopg 3). Tumhare
config.py ka default sirf postgresql:// hai - wo SQLAlchemy ko purane driver ki taraf le jaata hai.
Real URL .env se aata hai, par ye farak yaad rakho. app/core/ folder abhi exist nahi karta - session
wahin banega.

Async/await is project mein nahi lagega: routes plain def hain (jaise health_check).


  GET /api/v1/categories             Depends(get_db)               select(Category)                  CategoryOut
          request                      session milta hai              SQLAlchemy                     JSON response




  Picture it:
  Dependency injection = hotel ka room service. Tum 'chai' maangte ho (db), kaun banata hai aur kaise aata hai ye hotel
  (FastAPI) sambhalta hai, aur kaam ke baad cup wapas le jaata hai.



04 Detailed code
app/core/db.py + routers/categories.py (SKETCH)

  # core/db.py
  engine = create_engine(settings.DATABASE_URL)
  SessionLocal = sessionmaker(bind=engine)

  def get_db() -> Iterator[Session]:
      with SessionLocal() as db:


Step 16: Routes: categories aur programs                                      Page 80                           Contents

---

## PDF Page 81

JanSahay Learning Handbook                                                                            Part 04: Backend development


              yield db                                     # request ke baad session band



  # routers/categories.py
  router = APIRouter(prefix="/categories", tags=["categories"])

  @router.get("", response_model=list[CategoryOut])
  def list_categories(db: Session = Depends(get_db)) -> list[Category]:
      stmt = select(Category).order_by(Category.display_order)
      return list(db.scalars(stmt))


Line-by-line explanation
 Code                                                         Matlab (Hinglish mein)

 get_db() ... yield db                                        Generator dependency: yield tak setup, uske baad cleanup.

 APIRouter(prefix="/categories")                              Routes ka group; main app mein /api/v1 prefix ke saath judega.

 response_model=list[CategoryOut]                             Output ka shape; Swagger mein bhi dikhega.

 db.scalars(select(...))                                      SQLAlchemy 2 ka tarika: select statement chalao, model objects lo.



05 JanSahay mein ye kaise use hota hai
Ye pehla endpoint hai jo Need page (Step 26) ko categories dega. GET
/api/v1/programs?category= bhi isi tarah: select(Program).where(Program.status ==
"published") aur category filter.

06 External learning resources
 • FastAPI - First Steps
    https://fastapi.tiangolo.com/tutorial/first-steps/
 • FastAPI - Query Parameters
    https://fastapi.tiangolo.com/tutorial/query-params/
 • FastAPI - Dependencies
    https://fastapi.tiangolo.com/tutorial/dependencies/
 • SQLAlchemy - Using SELECT Statements
    https://docs.sqlalchemy.org/en/20/tutorial/data_select.html

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Backend chalu karke /docs (Swagger) kholo. Health route 'Try it out' se chalao aur response dekho. Phir kagaz pe
  likho: categories route ke liye request-response ka JSON kaisa dikhega.



08 Common mistakes

  Dhyan rakho:
  • Draft ya archived programs ko public route mein dena.
  • URL mein +psycopg bhool jaana - driver not found error.
  • Router banake main.py mein include_router bhool jaana - 404.




Step 16: Routes: categories aur programs                                                Page 81                           Contents

---

## PDF Page 82

JanSahay Learning Handbook                                                     Part 04: Backend development



09 Knowledge check
 1. Depends(get_db) kya karta hai?
 2. Public routes mein kaun se programs?
 3. Query parameter aur path parameter mein fark?
Answers dekho (Answer key, page 132)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 16: Routes: categories aur programs                             Page 82                      Contents

---

## PDF Page 83

JanSahay Learning Handbook                                                                    Part 04: Backend development


BACKEND - STEP 17


Questions endpoint, path params aur 404
Estimated study time: 60 min


01 Kya seekhenge? (What are we learning?)
Path parameter, 404, common + category questions, aur project ka error-body shape.

02 Prerequisites
 • Routes (Step 16) (page 80)
 • Exceptions (page 20)
 • Question model (Step 4) (page 49)

03 Concept explanation
Path parameter: GET /api/v1/categories/{id}/questions mein {id} URL ka hissa hai.
Function mein category_id: int likhne par FastAPI khud number mein badalta hai (galat ho to 422).

Kaun se questions: wo jinke category_id NULL ho (common) aur jinke equals diya hua id,
display_order ke hisaab se. Conditional questions bhi list mein aate hain (depends_on_* ke saath);
kaun dikhega ye frontend decide karta hai.

404: category hi nahi mili to HTTPException(status_code=404) uthao. Ye chapter F4 ka exception
idea hai.

Error body ka fixed shape: {"error": {"code", "message", "fields"}}. FastAPI ka default
{"detail": ...} hota hai, isliye tumhe exception handlers likhne honge jo HTTPException aur
validation error ko is shape mein badlein. (Ek hi jagah, ek baar.)

  Picture it:
  404 = library mein 'ye kitaab yahan nahi hai'. 422 = 'tumne form galat bhara'. Dono ka jawab ek hi saaf format mein
  aana chahiye.



04 Detailed code
routers/questions.py (SKETCH)

  @router.get("/{category_id}/questions", response_model=list[QuestionOut])
  def list_questions(category_id: int, db: Session = Depends(get_db)) -> list[Question]:
      category = db.get(Category, category_id)
      if category is None:
          raise HTTPException(status_code=404, detail="category not found")
      stmt = (
          select(Question)
          .where(or_(Question.category_id.is_(None), Question.category_id == category_id))
          .order_by(Question.display_order)
      )
      return list(db.scalars(stmt))




Step 17: Questions endpoint, path params aur 404                                Page 83                           Contents

---

## PDF Page 84

JanSahay Learning Handbook                                                                               Part 04: Backend development


Line-by-line explanation
 Code                                                        Matlab (Hinglish mein)

 category_id: int                                            Path parameter; type hint se auto-convert + validate.

 db.get(Category, category_id)                               Primary key se ek row; nahi mili to None.

 raise HTTPException(404, ...)                               Request yahin ruk gayi; 404 response.

 or_(... .is_(None), ... == category_id)                     Common (NULL) ya is category ke.



05 JanSahay mein ye kaise use hota hai
Frontend ka questions form (Step 27) isi endpoint se bharta hai. Wahan conditional questions chhupane ki
logic hogi.

06 External learning resources
 • FastAPI - Path Parameters
    https://fastapi.tiangolo.com/tutorial/path-params/
 • FastAPI - Handling Errors
    https://fastapi.tiangolo.com/tutorial/handling-errors/

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Kagaz pe teen requests ke expected responses likho: valid id, id jo exist nahi karti, /categories/abc/questions.
  Status code aur body ka shape (project ke error format mein) likho.



08 Common mistakes

  Dhyan rakho:
  • == None likhna; SQLAlchemy mein .is_(None) likhte hain.
  • Common questions bhool jaana (sirf == category_id filter).
  • Error ko default detail shape mein chhod dena.



09 Knowledge check
 1. Common questions ki pehchaan?
 2. Category na mile to?
 3. category_id: int pe 'abc' aaya?
Answers dekho (Answer key, page 132)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon

Step 17: Questions endpoint, path params aur 404                                        Page 84                             Contents

---

## PDF Page 85

JanSahay Learning Handbook                                                                        Part 04: Backend development


BACKEND - STEP 18


Program detail endpoint
Estimated study time: 75 min


01 Kya seekhenge? (What are we learning?)
Ek program ke saath uske saare child rows jodna (bina relationship()), nested schema, aur 'no
channel = no Apply'.

02 Prerequisites
 • Program (Step 3) (page 46)
 • Steps 6-10 (page 55)
 • Pydantic (Step 15) (page 77)

03 Concept explanation
GET /api/v1/programs/{id} ek scheme ki poori detail deta hai: benefits, documents, steps,
channels, sources, aur last_verified_on.

Is project mein relationship() nahi hai (dbml sirf FK deta hai), isliye service function har child table ko
alag select se laata hai aur ek nested response mein jodta hai. Folder: app/services/ (query logic)
aur routers/ (HTTP).

Sirf published program dikhe: draft/archived ya missing id par 404.

Apply button ka rule: response mein channels ki list hoti hai; agar koi direct application channel nahi to
frontend Apply button chhupata hai. API sach batati hai, UI nakli button nahi banata.

  Picture it:
  Detail endpoint = hospital ka discharge file: ek patient (program) ke saath uski saari reports (child tables) ek folder mein.



04 Detailed code
services/program_detail.py (SKETCH)

  def get_program_detail(db: Session, program_id: int) -> dict[str, object] | None:
      program = db.get(Program, program_id)
      if program is None or program.status != "published":
          return None
      documents = db.scalars(
          select(Document).where(Document.program_id == program_id)
      ).all()
      steps = db.scalars(
          select(ApplicationStep)
          .where(ApplicationStep.program_id == program_id)
          .order_by(ApplicationStep.step_no)
      ).all()
      return {"program": program, "documents": documents, "steps": steps}




Step 18: Program detail endpoint                                                   Page 85                             Contents

---

## PDF Page 86

JanSahay Learning Handbook                                                                            Part 04: Backend development


Line-by-line explanation
 Code                                                         Matlab (Hinglish mein)

 program.status != "published"                                Draft/archived public nahi.

 select(Document).where(...)                                  Child table ki alag query, FK se.

 .order_by(ApplicationStep.step_no)                           Steps sahi order mein.

 return None                                                  Router 404 banayega.



05 JanSahay mein ye kaise use hota hai
Frontend ka Detail page (Step 29) isi se banta hai. Yahan last_verified_on aur sources hamesha
response mein jaane chahiye - ye 'never cut' list mein hain.

06 External learning resources
 • FastAPI - Response Model
    https://fastapi.tiangolo.com/tutorial/response-model/
 • SQLAlchemy - Using SELECT Statements
    https://docs.sqlalchemy.org/en/20/tutorial/data_select.html

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Kagaz pe is endpoint ke response ka JSON ka structure draw karo (keys ke naam, list ya object). Fir batao: kaun si list
  khaali ho to UI ko kya karna chahiye?



08 Common mistakes

  Dhyan rakho:
  • N+1 queries: ek loop ke andar har child ke liye alag query.
  • Draft program bhi return kar dena.
  • last_verified_on response mein bhool jaana.



09 Knowledge check
 1. Child rows kaise aati hain jab relationship() nahi?
 2. Draft program ka detail maango to?
 3. Channels khaali ho to?
Answers dekho (Answer key, page 132)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon

Step 18: Program detail endpoint                                                            Page 86                      Contents

---

## PDF Page 87

JanSahay Learning Handbook                                                                     Part 04: Backend development


BACKEND - STEP 19


Swagger check aur API tests
Estimated study time: 75 min


01 Kya seekhenge? (What are we learning?)
/docs se endpoints test karna, TestClient, dependency override, aur status code assertions.

02 Prerequisites
 • pytest basics (Step 12) (page 69)
 • Routes (Steps 16-18) (page 80)

03 Concept explanation
Swagger UI (/docs) FastAPI khud banata hai: har route, uska input/output schema, aur 'Try it out' button.
Isse tum bina frontend ke API chala sakte ho. OpenAPI = us documentation ka machine-readable format.

API test: TestClient server chalaye bina request bhejta hai. Tumhara existing test_health.py yahi
karta hai.

Dependency override: test mein get_db ko test database ke session se badal do:
app.dependency_overrides[get_db] = .... Isse API test bhi jansahay_test pe chalte hain aur
rollback fixture kaam karta hai.

Kya check karna hai: status code (200/404/422), JSON ka shape, published filter, aur error body ka
project format.

  Picture it:
  TestClient = nakli grahak jo dukaan mein aake order deta hai. Dependency override = nakli grahak ko asli tijori nahi,
  practice tijori deta hain.



04 Detailed code
tests/test_health.py (tumhara asli code)

  from fastapi.testclient import TestClient

  from app.main import app

  client = TestClient(app)



  def test_health_check() -> None:
      response = client.get("/api/v1/health")
      assert response.status_code == 200
      assert response.json() == {"status": "ok"}




Step 19: Swagger check aur API tests                                            Page 87                            Contents

---

## PDF Page 88

JanSahay Learning Handbook                                                                         Part 04: Backend development


Line-by-line explanation
 Code                                                       Matlab (Hinglish mein)

 client = TestClient(app)                                   App ko memory mein chalane wala nakli client.

 client.get("/api/v1/health")                               Nakli GET request.

 assert response.status_code == 200                         Status theek?

 assert response.json() == {"status": "                     Body bilkul wahi?
 ok"}



05 JanSahay mein ye kaise use hota hai
Isi pattern pe categories/questions/program-detail ke tests banenge, ek unknown id (404) aur invalid id
(422) ke saath.

06 External learning resources
 • FastAPI - Testing
    https://fastapi.tiangolo.com/tutorial/testing/
 • FastAPI - Testing Dependencies with Overrides
    https://fastapi.tiangolo.com/advanced/testing-dependencies/

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Existing test chalao (python -m pytest). Phir test ke andar jaanbujh ke 200 ko 201 kar ke fail karwao aur pytest ka
  message padho. Wapas sahi kar do.



08 Common mistakes

  Dhyan rakho:
  • Tests ko dev database pe chalana.
  • Sirf happy path test karna (404/422 chhod dena).
  • Override ke baad dependency_overrides.clear() na karna.



09 Knowledge check
 1. Swagger UI kaun banata hai?
 2. dependency_overrides kyun?
 3. API test mein kya assert karte hain?
Answers dekho (Answer key, page 132)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki


Step 19: Swagger check aur API tests                                                 Page 88                          Contents

---

## PDF Page 89

JanSahay Learning Handbook                                                     Part 04: Backend development



     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 19: Swagger check aur API tests                                 Page 89                      Contents

---

## PDF Page 90

JanSahay Learning Handbook                                                                    Part 04: Backend development


ENGINE - STEP 20


Rule format aur teen states
Estimated study time: 60 min


01 Kya seekhenge? (What are we learning?)
Rule-based vs AI, deterministic ka matlab, aur teen states (SATISFIED / NOT_SATISFIED /
NEEDS_VERIFICATION).

02 Prerequisites
 • eligibility_rules (Step 7) (page 57)
 • Python enum (is step mein samjhaya) (tumhe aata hai)

03 Concept explanation
Deterministic = same input par hamesha same output. Eligibility engine isi tarah hai: sirf rules aur user ke
answers; koi AI/guess nahi. Isse har result ko 'kyun' se explain kiya ja sakta hai - panel ke liye sabse
bada argument.

Teen states: SATISFIED (condition pass), NOT_SATISFIED (fail), NEEDS_VERIFICATION (answer nahi
diya, ya verify nahi ho sakta). Missing answer kabhi eligible nahi hota - wo NEEDS_VERIFICATION
banta hai.

Python Enum: naam wale fixed values ka set. String likhne ki jagah RuleState.SATISFIED - typo ka
khatra nahi.

Kahan rakhna hai: backend/app/matching/. Engine pure functions hoga: na DB import, na FastAPI
import. DB se rules lana router/service ka kaam hai; engine sirf data lekar jawab deta hai.

  Picture it:
  Engine = referee jiske paas rulebook hai, mood nahi. Same khel, same decision. AI = referee jo 'mujhe lagta hai' bolta
  hai - panel ye nahi chahta.



04 Detailed code
matching/states.py (SKETCH)

  from enum import Enum



  class RuleState(str, Enum):
      SATISFIED = "satisfied"
      NOT_SATISFIED = "not_satisfied"
      NEEDS_VERIFICATION = "needs_verification"



  class ProgramState(str, Enum):
      NOT_ELIGIBLE = "not_eligible"
      MORE_INFORMATION_NEEDED = "more_information_needed"
      POTENTIALLY_ELIGIBLE = "potentially_eligible"




Step 20: Rule format aur teen states                                            Page 90                           Contents

---

## PDF Page 91

JanSahay Learning Handbook                                                                            Part 04: Backend development


Line-by-line explanation
 Code                                                        Matlab (Hinglish mein)

 class RuleState(str, Enum)                                  Fixed values ka set; str mixin se JSON mein seedha string.

 NEEDS_VERIFICATION                                          Missing/unknown answer yahin jaata hai, eligible nahi.

 ProgramState                                                Scheme-level result: 3 hi allowed.



05 JanSahay mein ye kaise use hota hai
Step 21 mein har rule ek RuleState deta hai; Step 22 saare rule states ko ek ProgramState mein badalta
hai. Frontend inhi ko 'Potentially eligible' jaise labels mein dikhata hai - kabhi 'Approved' nahi.

06 External learning resources
 • Python - enum
    https://docs.python.org/3/library/enum.html
 • Python Tutorial - Data Structures
    https://docs.python.org/3/tutorial/datastructures.html

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  5 demo rules kagaz pe likho aur ek imaginary user ke answers do (ek answer missing). Har rule ka state likho. Check:
  koi bhi missing answer 'SATISFIED' to nahi bana?



08 Common mistakes

  Dhyan rakho:
  • Missing answer ko 'eligible' ya 'not eligible' maan lena.
  • Engine mein DB/FastAPI import kar dena.
  • States ko plain strings se compare karna (typo).



09 Knowledge check
 1. Deterministic ka matlab?
 2. Missing answer ka state?
 3. Engine mein DB import kyun nahi?
Answers dekho (Answer key, page 132)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon



Step 20: Rule format aur teen states                                                    Page 91                           Contents

---

## PDF Page 92

JanSahay Learning Handbook                                                                     Part 04: Backend development


ENGINE - STEP 21


evaluate_rule aur evaluate_program
Estimated study time: 90 min


01 Kya seekhenge? (What are we learning?)
Ek rule ko ek answer ke against evaluate karna; operators; boundary values; applies_when.

02 Prerequisites
 • Rule format (Step 20) (page 90)
 • Python control flow (page 11)

03 Concept explanation
evaluate_rule(operator, rule_value, answer) ek rule ke liye ek RuleState deta hai. Pehli
check hamesha: answer is None -> NEEDS_VERIFICATION.

Operators: eq/neq (barabar), gt/gte/lt/lte (compare), in/not_in (list mein), between ([low, high]
- dono sire shamil, ye tumhe decide karke Decisions.md mein likhna hai), is_true/is_false (boolean).

Boundary: 'age gte 18' mein 18 satisfied hai, 17 nahi - yahi sabse zyada galtiyan hoti hain. Har operator
ke boundary values test karne hain.

evaluate_program(rules, answers) sab rules par chalta hai. applies_when: agar rule ki shart
(jaise occupation=farmer) answers mein match nahi karti to wo rule laagu hi nahi hota (skip). Exclusion
rule mein condition satisfied ho jaye to scheme fail; missing ho to NEEDS_VERIFICATION.

  Picture it:
  evaluate_rule = ek line ki jaanch ('umar kam se kam 18?'). evaluate_program = poori checklist, jisme kuch lines sirf
  kuch logon par laagu hoti hain.



04 Detailed code
matching/engine.py (SKETCH - kuch operators)

  def _state(ok: bool) -> RuleState:
      return RuleState.SATISFIED if ok else RuleState.NOT_SATISFIED



  def evaluate_rule(operator: str, rule_value: Any, answer: Any) -> RuleState:
      if answer is None:
          return RuleState.NEEDS_VERIFICATION      # missing != eligible
      if operator == "eq":
          return _state(answer == rule_value)
      if operator == "gte":
          return _state(answer >= rule_value)
      if operator == "in":
          return _state(answer in rule_value)
      if operator == "between":
          low, high = rule_value
          return _state(low <= answer <= high)
      if operator == "is_true":
          return _state(answer is True)
      raise ValueError(f"unknown operator: {operator}")




Step 21: evaluate_rule aur evaluate_program                                     Page 92                            Contents

---

## PDF Page 93

JanSahay Learning Handbook                                                                                  Part 04: Backend development


Line-by-line explanation
 Code                                                           Matlab (Hinglish mein)

 if answer is None: return                                      Sabse pehle; missing kabhi eligible nahi.
 NEEDS_VERIFICATION

 _state(ok)                                                     Bool ko RuleState mein badalne ka helper.

 answer >= rule_value                                           'gte' ka matlab: 18 ho to bhi satisfied.

 low <= answer <= high                                          Chained comparison (Python ki khasiyat).

 raise ValueError(...)                                          Anjaan operator = programmer ki galti, ise chhupana nahi.



05 JanSahay mein ye kaise use hota hai
Ye wahi function hai jo panel sabse zyada poochhega. Isko bina kisi database ke test kar sakte ho - bas
evaluate_rule('gte', 18, 18) likho aur result dekho.

06 External learning resources
 • Python Tutorial - Control Flow
    https://docs.python.org/3/tutorial/controlflow.html
 • Python Tutorial - Functions
    https://docs.python.org/3/tutorial/controlflow.html#defining-functions
 • pytest - Parametrize
    https://docs.pytest.org/en/stable/how-to/parametrize.html

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Kagaz pe table banao: gte 18 ke liye answers 17, 18, 19, None ke states. Phir between [18, 40] ke liye 17, 18,
  40, 41 - aur tay karo ki sire shamil hain ya nahi, aur ek line Decisions.md ke liye likho.



08 Common mistakes

  Dhyan rakho:
  • None check baad mein karna - pehle compare chalega to error.
  • Boundary ko off-by-one galat karna (> vs >=).
  • Type mismatch (string '18' vs number 18) ko dhyan mein na rakhna - validate pehle karo.



09 Knowledge check
 1. 'gte 18' mein 18 ka state?
 2. Answer None ho to?
 3. Anjaan operator par kya karna chahiye?
Answers dekho (Answer key, page 132)


10 Completion checklist
     Maine concept samajh liya


Step 21: evaluate_rule aur evaluate_program                                                  Page 93                           Contents

---

## PDF Page 94

JanSahay Learning Handbook                                                     Part 04: Backend development



     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 21: evaluate_rule aur evaluate_program                          Page 94                      Contents

---

## PDF Page 95

JanSahay Learning Handbook                                                                       Part 04: Backend development


ENGINE - STEP 22


Precedence, ranking, explanations
Estimated study time: 75 min


01 Kya seekhenge? (What are we learning?)
Rule states se scheme ka result, ranking (optional rules + alphabetical), aur rule-by-rule explanation.

02 Prerequisites
 • evaluate_rule (Step 21) (page 92)

03 Concept explanation
Precedence: not eligible > more information needed > potentially eligible. Matlab: agar koi mandatory
rule NOT_SATISFIED ya exclusion meet ho gayi to scheme not eligible (chahe baaki rules missing ho).
Nahi to agar koi mandatory rule NEEDS_VERIFICATION hai to more information needed. Baaki sab
satisfied ho to potentially eligible. (Exact edge cases - jaise optional rule missing - Decisions.md mein
likho.)

Ranking: sirf potentially eligible schemes ko order karo: jitne optional rules satisfied, utna upar; barabari
par naam alphabetical. Optional rules sirf ranking ko asar karte hain, eligibility ko nahi.

Explanation: har rule ke liye ek line: met / not met / unknown aur rule ka plain-language description.
Ye user ko 'kyun' batata hai aur trust badhata hai.

Label: result ka text hamesha 'potentially eligible' - 'approved' ya 'eligible' kabhi nahi.


     Saare rule states               koi mandatory fail                  koi mandatory                 warna potentially
         ek list mein                 ya exclusion meet?             NEEDS_VERIFICATION?                     eligible




  Picture it:
  Precedence = cricket mein 'out' sabse upar: ek out hone ka matlab pari khatam, chahe baaki ball bacha ho.



04 Detailed code
matching/engine.py (SKETCH - ranking)

  eligible.sort(key=lambda r: (-r.optional_met, r.name))
  # -r.optional_met : zyada optional rules wale pehle
  # r.name          : barabari par alphabetical


Line-by-line explanation
 Code                                                  Matlab (Hinglish mein)

 key=lambda r: (-r.optional_met, r.name)               Tuple se sort: pehle optional_met (ghatte order mein, isliye minus),
                                                       phir naam.

 eligible.sort(...)                                    List ko jagah par sort karta hai.



05 JanSahay mein ye kaise use hota hai



Step 22: Precedence, ranking, explanations                                         Page 95                              Contents

---

## PDF Page 96

JanSahay Learning Handbook                                                                    Part 04: Backend development


Ye logic results page ka order aur labels tay karta hai. Tests (Step 24) precedence ke har combination ko
lock karte hain.

06 External learning resources
 • Python - Sorting HOW TO
    https://docs.python.org/3/howto/sorting.html
 • pytest - Getting Started
    https://docs.pytest.org/en/stable/getting-started.html

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Teen demo schemes ke rule-states likho aur decide karo ki har ka ProgramState kya hoga. Dono potentially-eligible ke
  optional counts barabar rakho aur alphabetical order dikhao.



08 Common mistakes

  Dhyan rakho:
  • Missing answer wali scheme ko 'potentially eligible' dikhana.
  • Optional rule fail hone par scheme reject kar dena.
  • Ranking sab schemes par laga dena - sirf potentially eligible par.



09 Knowledge check
 1. Precedence ka order?
 2. Optional rules kya karte hain?
 3. Ranking mein barabari par?
Answers dekho (Answer key, page 133)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 22: Precedence, ranking, explanations                                      Page 96                           Contents

---

## PDF Page 97

JanSahay Learning Handbook                                                                  Part 04: Backend development


ENGINE - STEP 23


POST /api/v1/match
Estimated study time: 75 min


01 Kya seekhenge? (What are we learning?)
Request body, POST, response schema, aur 'answers kabhi store nahi hote'.

02 Prerequisites
• Pydantic (Step 15) (page 77)
• Engine (Steps 20-22) (page 95)
• HTTP POST (page 27)

03 Concept explanation
POST /api/v1/match user ke answers lekar results deta hai. Body mein category aur answers (key
= field_key, value = number/text/bool/list) hoga.

Router ka kaam: body validate (Pydantic) -> published programs aur unke rules DB se lana -> engine ko
dena -> results ko schema mein badal ke lautana. Engine ko DB ka pata nahi.

Privacy rule: user answers store nahi hote. Na DB mein, na logs mein (request body ko log mat karna).

Response mein har scheme: result state, label, rule-by-rule explanation, aur detail ke liye id.

  Picture it:
  Match endpoint = mandi ka tarazu: aap saman rakhte ho, tarazu wazan batata hai, aur tarazu aapka saman rakh nahi
  leta.



04 Detailed code
schemas/match.py (SKETCH)

  class MatchRequest(BaseModel):
      category: str
      answers: dict[str, str | int | float | bool | list[str]]



  class RuleExplanation(BaseModel):
      description: str
      outcome: Literal["met", "not_met", "unknown"]


Line-by-line explanation
 Code                                             Matlab (Hinglish mein)

 answers: dict[str, ...]                          field_key -> value. Validation se galat type pe 422.

 Literal["met", "not_met", "unknown"]             Sirf ye teen values allowed.

 (no DB write, no logging of answers)             Privacy rule - code mein aisa kuch likhna hi nahi.



05 JanSahay mein ye kaise use hota hai
Frontend ka Results page (Step 28) is endpoint ko call karta hai. Hard truths yahan lagu hote hain: koi
guarantee nahi, missing != eligible, AI nahi.


Step 23: POST /api/v1/match                                                  Page 97                           Contents

---

## PDF Page 98

JanSahay Learning Handbook                                                                    Part 04: Backend development



06 External learning resources
• FastAPI - Request Body
   https://fastapi.tiangolo.com/tutorial/body/
• FastAPI - Response Model
   https://fastapi.tiangolo.com/tutorial/response-model/

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Ek sample request body JSON kagaz pe likho (3 answers). Phir expected response ka ek scheme ka hissa likho: label,
  3 rule explanations (met/not_met/unknown).



08 Common mistakes

  Dhyan rakho:
  • Request body ko log kar dena.
  • Router ke andar business logic bhar dena (engine mein hona chahiye).
  • 'Eligible' label dena, 'potentially eligible' nahi.



09 Knowledge check
1. Answers kahan store hote hain?
2. Router aur engine ka kaam?
3. Result ka label?
Answers dekho (Answer key, page 133)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 23: POST /api/v1/match                                                     Page 98                           Contents

---

## PDF Page 99

JanSahay Learning Handbook                                                                      Part 04: Backend development


ENGINE - STEP 24


Engine unit tests
Estimated study time: 90 min


01 Kya seekhenge? (What are we learning?)
Parametrized tests, boundaries, exclusion, applies_when, zero-rule program.

02 Prerequisites
 • pytest basics (page 69)
 • Engine (Steps 20-22) (page 95)

03 Concept explanation
Engine pure functions ka hai, isliye test fast aur DB-free hain. Ye 'never cut' tests hain.

Parametrize: ek hi test function ko kai (input, expected) jodiyon par chalana - ek table jaisa.

Must-have tests: (1) har operator ke boundary values, (2) None -> NEEDS_VERIFICATION, (3) exclusion
(meet = fail, missing = needs verification), (4) applies_when match/no match, (5) precedence
combinations, (6) ranking tie alphabetical, (7) zero-rule program: behaviour tum tay karo (Decisions.md
mein likho) aur test usse lock kare.

Test ka naam padhke pata chale ki kya check ho raha hai: test_gte_includes_boundary.

  Picture it:
  Boundary test = patri pe train ka last signal check: sabse khatarnak jagah wahi hai jahan rule badalta hai (17 se 18).



04 Detailed code
tests/test_engine.py (SKETCH)

  @pytest.mark.parametrize(
      "answer, expected",
      [
          (17, RuleState.NOT_SATISFIED),
          (18, RuleState.SATISFIED),
          (19, RuleState.SATISFIED),
          (None, RuleState.NEEDS_VERIFICATION),
      ],
  )
  def test_gte_boundary(answer, expected):
      assert evaluate_rule("gte", 18, answer) == expected


Line-by-line explanation
 Code                                                Matlab (Hinglish mein)

 @pytest.mark.parametrize(...)                       Ek test, 4 cases.

 (17, NOT_SATISFIED)                                 Boundary se ek neeche.

 (18, SATISFIED)                                     Boundary par - sabse zaroori.

 (None, NEEDS_VERIFICATION)                          Missing answer ka rule.



05 JanSahay mein ye kaise use hota hai

Step 24: Engine unit tests                                                       Page 99                            Contents

---

## PDF Page 100

JanSahay Learning Handbook                                                                     Part 04: Backend development


Panel demo mein tum python -m pytest chalake dikha sakte ho ki engine ke har decision par test hai -
ye project ki sabse badi credibility hai.

06 External learning resources
 • pytest - Parametrize
    https://docs.pytest.org/en/stable/how-to/parametrize.html
 • pytest - Getting Started
    https://docs.pytest.org/en/stable/getting-started.html

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Ek exclusion rule ke liye 3 test cases kagaz pe likho (condition met, not met, answer missing) aur expected states likho.
  Phir zero-rule program ke liye apna decision ek line mein likho.



08 Common mistakes

  Dhyan rakho:
  • Sirf happy path test karna.
  • Test ko DB se jod dena - engine ke test DB-free hone chahiye.
  • Zero-rule program ka behaviour untested chhodna.



09 Knowledge check
 1. Boundary test kyun?
 2. Parametrize ka fayda?
 3. Engine tests DB-free kyun?
Answers dekho (Answer key, page 133)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 24: Engine unit tests                                                      Page 100                           Contents

---

## PDF Page 101

JanSahay Learning Handbook                                                      Part 05: Frontend development


PART 05



Frontend development
Steps 25-30: TypeScript, React, API integration, Vitest


Frontend backend ke endpoints ko dikhata hai: Need page, questions form, results, detail.
JavaScript/TypeScript basics pehle (F10). Types strict hain aur any allowed nahi.

Is part ke chapters
 • Step 25: types/ aur typed API client - 60 min
 • Step 26: Need selection page - 75 min
 • Step 27: Questions form aur conditional fields - 90 min
 • Step 28: Results page: labels aur reasons - 75 min
 • Step 29: Detail page aur hidden Apply - 75 min
 • Step 30: CORS wiring aur Vitest tests - 75 min




Step 24: Engine unit tests                                          Page 101                       Contents

---

## PDF Page 102

JanSahay Learning Handbook                                                                    Part 05: Frontend development


FRONTEND - STEP 25


types/ aur typed API client
Estimated study time: 60 min


01 Kya seekhenge? (What are we learning?)
TypeScript types for API data, typed fetch, error handling, no any.

02 Prerequisites
 • JS aur TS essentials (page 35)
 • HTTP aur JSON (page 27)
 • Pydantic schemas (Step 15) (page 77)

03 Concept explanation
Backend ka har schema frontend mein ek TypeScript interface banta hai (src/types/). Isse editor galat
field naam par turant warning deta hai.

API client (src/api/): ek jagah saari fetch calls. Component seedha fetch nahi karta,
getCategories() jaise typed function call karta hai. Base URL
import.meta.env.VITE_API_BASE_URL se, warna http://localhost:8000/api/v1 (jaisa
App.tsx mein hai).

Dhyan: TypeScript types sirf compile time pe hain. Server galat shape bheje to runtime pe wo nahi
pakadta. Isliye res.ok check karo aur zaroorat par data ka shape verify karo.

any allowed nahi: agar type pata nahi to unknown lo aur check karke narrow karo.

  Picture it:
  Types = form ke printed boxes: 'yahan sirf number likho'. API client = dukaan ka ek hi counter jahan se saare orders
  jaate hain.



04 Detailed code
src/types/category.ts + src/api/categories.ts (SKETCH)

  export interface Category {
    id: number
    code: string
    name: string
    description: string | null
    display_order: number
  }

  const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'

  export async function getCategories(): Promise<Category[]> {
    const res = await fetch(`${BASE_URL}/categories`)
    if (!res.ok) {
      throw new Error(`Request failed: ${res.status}`)
    }
    return (await res.json()) as Category[]
  }




Step 25: types/ aur typed API client                                           Page 102                           Contents

---

## PDF Page 103

JanSahay Learning Handbook                                                                          Part 05: Frontend development


Line-by-line explanation
 Code                                                      Matlab (Hinglish mein)

 export interface Category {...}                           Backend ke CategoryOut ka mirror.

 description: string | null                                Python str | None = TS string | null.

 async function ...: Promise<Category[]>                   Baad mein Category ki list dene ka wada.

 if (!res.ok) throw ...                                    404/500 ko error banao.

 as Category[]                                             TypeScript ko bharosa dilata hai (runtime check nahi).



05 JanSahay mein ye kaise use hota hai
Step 26-29 ke components inhi functions ko call karenge. Ek jagah URL badalne se poora app badal jaata
hai.

06 External learning resources
 • TypeScript Handbook - Everyday Types
    https://www.typescriptlang.org/docs/handbook/2/everyday-types.html
 • MDN - Using the Fetch API
    https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Backend ke QuestionOut sketch ko TypeScript interface mein badlo. answer_type ke liye ek union type use karo
  ('number' | 'text' | ...).



08 Common mistakes

  Dhyan rakho:
  • any likhna.
  • Error status check na karna (res.ok).
  • Component ke andar seedha fetch likh dena.



09 Knowledge check
 1. API client alag kyun?
 2. string | null kis Python type se milta hai?
 3. Types runtime par check karte hain?
Answers dekho (Answer key, page 133)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya



Step 25: types/ aur typed API client                                                 Page 103                          Contents

---

## PDF Page 104

JanSahay Learning Handbook                                                      Part 05: Frontend development



     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 25: types/ aur typed API client                                 Page 104                      Contents

---

## PDF Page 105

JanSahay Learning Handbook                                                                Part 05: Frontend development


FRONTEND - STEP 26


Need selection page
Estimated study time: 75 min


01 Kya seekhenge? (What are we learning?)
React component, JSX, props, state (useState), aur Tailwind classes.

02 Prerequisites
 • JS aur TS essentials (page 35)
 • Typed API client (Step 25) (page 102)

03 Concept explanation
React component = ek function jo UI (JSX) return karta hai. JSX = JavaScript ke andar HTML jaisa likhna.
Naam hamesha Capital letter se.

Props = component ko bahar se diye gaye inputs (function arguments jaise). Child component props ko
badal nahi sakta. TypeScript mein props ka interface likho.

State = component ki yaaddasht jo badalne par screen dobara draw hoti hai. const [selected,
setSelected] = useState<number | null>(null). State ko seedha badlo mat,
setSelected(...) se badlo.

Tailwind = HTML ke className mein chhoti utility classes (text-4xl font-bold). Tumhare App.tsx
mein already hain. Is page par 3 cards: Education, Business, Agriculture (backend se aaye).

  Picture it:
  Component = LEGO ka block; props = block ko diya gaya rang/size; state = block ki apni yaaddasht ('main dabaya gaya
  hoon').



04 Detailed code
src/components/NeedCard.tsx (SKETCH)

  interface NeedCardProps {
    name: string
    description: string | null
    onSelect: () => void
  }

  function NeedCard({ name, description, onSelect }: NeedCardProps) {
    return (
      <button
        className="rounded-lg bg-white p-4 text-left shadow hover:shadow-md"
        onClick={onSelect}
      >
        <h2 className="text-xl font-semibold">{name}</h2>
        {description && <p className="text-gray-600">{description}</p>}
      </button>
    )
  }

  export default NeedCard




Step 26: Need selection page                                                Page 105                          Contents

---

## PDF Page 106

JanSahay Learning Handbook                                                                           Part 05: Frontend development


Line-by-line explanation
 Code                                                      Matlab (Hinglish mein)

 interface NeedCardProps                                   Props ka type contract.

 function NeedCard({ name, ... }:                          Component; props destructure ho gaye.
 NeedCardProps)

 onClick={onSelect}                                        Click par parent ka function chalega.

 {description && <p>...</p>}                               Description ho to hi dikhao (conditional rendering).

 className="..."                                           Tailwind utility classes.



05 JanSahay mein ye kaise use hota hai
Need page categories fetch karta hai (useEffect, Step 27 jaisa), har category ka ek NeedCard dikhata hai,
aur click par agla step (questions) kholta hai.

06 External learning resources
 • React - Quick Start
    https://react.dev/learn
 • React - Passing Props to a Component
    https://react.dev/learn/passing-props-to-a-component
 • React - State: A Component's Memory
    https://react.dev/learn/state-a-components-memory
 • Tailwind CSS - Docs
    https://tailwindcss.com/docs

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  App.tsx ke 'Backend: ok' wale hissa ko ek chhote component StatusBadge mein nikalo (props: status). Dekho teeno
  states pe wahi dikhta hai ya nahi.



08 Common mistakes

  Dhyan rakho:
  • State ko seedha badalna (selected = 3) ki jagah setSelected(3).
  • Component ka naam chhote letter se likhna - React use HTML tag samajhta hai.
  • Props ko child ke andar badalne ki koshish.



09 Knowledge check
 1. Props aur state mein fark?
 2. State badalne par kya hota hai?
 3. JSX kya hai?
Answers dekho (Answer key, page 133)


10 Completion checklist

Step 26: Need selection page                                                           Page 106                         Contents

---

## PDF Page 107

JanSahay Learning Handbook                                                      Part 05: Frontend development



     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 26: Need selection page                                         Page 107                      Contents

---

## PDF Page 108

JanSahay Learning Handbook                                                                    Part 05: Frontend development


FRONTEND - STEP 27


Questions form aur conditional fields
Estimated study time: 90 min


01 Kya seekhenge? (What are we learning?)
useEffect se fetch, controlled inputs, conditional fields, aur 'answers sirf state mein'.

02 Prerequisites
 • Need page (Step 26) (page 105)
 • Questions endpoint (Step 17) (page 83)
 • Async/Promises (page 35)

03 Concept explanation
useEffect = 'component screen par aane ke baad ye kaam karo' (jaise data fetch). Dependency array [] =
sirf ek baar. Cleanup function (return) component hatne par chalta hai - tumhare App.tsx mein isMounted
flag isi liye hai, taaki hat chuke component par state set na ho.

Controlled input: input ki value React state se aati hai (value={answers[key]}) aur onChange state
badalta hai. Isse state hamesha sach rehti hai.

Conditional field: question tabhi dikhao jab depends_on_key khaali ho ya
answers[depends_on_key] === depends_on_value. Ek-ek question par ye check filter se lagta
hai.

Privacy: answers sirf React state mein; localStorage ya server par save nahi (project rule: user answers
store nahi). Submit par POST /api/v1/match bhejo.

  Picture it:
  Controlled input = copy-paste wali notebook jisme tum jo likhte ho wo turant master register mein bhi chadh jaata hai.



04 Detailed code
QuestionsForm.tsx ka core (SKETCH)

  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<Record<string, string>>({})

  useEffect(() => {
    let isMounted = true
    getQuestions(categoryId).then((data) => {
       if (isMounted) setQuestions(data)
    })
    return () => {
       isMounted = false
    }
  }, [categoryId])

  const visible = questions.filter(
    (q) => !q.depends_on_key || answers[q.depends_on_key] === q.depends_on_value,
  )




Step 27: Questions form aur conditional fields                                  Page 108                           Contents

---

## PDF Page 109

JanSahay Learning Handbook                                                                            Part 05: Frontend development


Line-by-line explanation
 Code                                                        Matlab (Hinglish mein)

 useState<Record<string, string>>({})                        answers: field_key -> value ka object.

 useEffect(() => {...}, [categoryId])                        categoryId badle to dobara fetch.

 isMounted flag                                              Component hat gaya ho to state mat set karo (tumhare App.tsx wala
                                                             pattern).

 questions.filter(...)                                       Sirf wahi question jo abhi dikhne chahiye.



05 JanSahay mein ye kaise use hota hai
Jab user 'occupation' ka jawab badlega, visible list apne aap badal jaayegi aur conditional question aa
jaayega ya chala jaayega.

06 External learning resources
 • React - Synchronizing with Effects
    https://react.dev/learn/synchronizing-with-effects
 • React - Reacting to Input with State
    https://react.dev/learn/reacting-to-input-with-state
 • React - <input> (controlled)
    https://react.dev/reference/react-dom/components/input

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  3 demo questions ke saath visible filter ko kagaz pe chalao: answers khaali ho, phir occupation=farmer ho. Kaun sa
  question kab dikhega?



08 Common mistakes

  Dhyan rakho:
  • useEffect ki dependency array bhool jaana - infinite fetch loop.
  • Uncontrolled input (state se jodna bhool jaana).
  • Answers ko localStorage mein save kar dena - privacy rule todna.



09 Knowledge check
 1. [] dependency array ka matlab?
 2. Controlled input kya hai?
 3. Answers kahan rehte hain?
Answers dekho (Answer key, page 133)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon


Step 27: Questions form aur conditional fields                                         Page 109                          Contents

---

## PDF Page 110

JanSahay Learning Handbook                                                      Part 05: Frontend development



     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 27: Questions form aur conditional fields                       Page 110                      Contents

---

## PDF Page 111

JanSahay Learning Handbook                                                                       Part 05: Frontend development


FRONTEND - STEP 28


Results page: labels aur reasons
Estimated study time: 75 min


01 Kya seekhenge? (What are we learning?)
Conditional rendering, label mapping, aur rule-by-rule reasons dikhana.

02 Prerequisites
 • Match endpoint (Step 23) (page 97)
 • React state/props (page 105)

03 Concept explanation
Results page POST /match ka response dikhata hai: scheme ke naam, label, aur reasons.

Label mapping: backend ke state ko user-friendly text se jodo - potentially_eligible -> 'Potentially
eligible', more_information_needed -> 'More information needed', not_eligible -> 'Not eligible'.
Typed Record se koi state bhoolne par compiler pakad leta hai.

Reasons: har rule ek line: tick (met), cross (not met), ya question mark (unknown). Isse user ko 'kyun'
dikhta hai.

Disclaimer: page par saaf likho ki ye sirf indication hai; final decision government ka hai. Kabhi 'approved'
ya 'guaranteed' mat likho.

  Picture it:
  Results page = marksheet: sirf total nahi, har subject ke number (rules) bhi dikhte hain, aur neeche likha hota hai 'final
  result board ka'.



04 Detailed code
ResultCard.tsx ka hissa (SKETCH)

  type ProgramState =
    | 'potentially_eligible'
    | 'more_information_needed'
    | 'not_eligible'

  const LABELS: Record<ProgramState, string> = {
    potentially_eligible: 'Potentially eligible',
    more_information_needed: 'More information needed',
    not_eligible: 'Not eligible',
  }

  // JSX mein:
  <span>{LABELS[result.state]}</span>


Line-by-line explanation
 Code                                                 Matlab (Hinglish mein)

 type ProgramState = | ... | ...                      Union type: teen hi allowed states.

 Record<ProgramState, string>                         Har state ka label zaroori; ek bhoola to compile error.

 LABELS[result.state]                                 Lookup: state se text.



Step 28: Results page: labels aur reasons                                         Page 111                            Contents

---

## PDF Page 112

JanSahay Learning Handbook                                                                    Part 05: Frontend development



05 JanSahay mein ye kaise use hota hai
Ye page demo ka cheharaa hai. Teen alag demo profiles (Step 34) ke saath teeno labels dikha sakte ho.

06 External learning resources
 • React - Conditional Rendering
    https://react.dev/learn/conditional-rendering
 • React - Rendering Lists
    https://react.dev/learn/rendering-lists
 • TypeScript Handbook - Narrowing
    https://www.typescriptlang.org/docs/handbook/2/narrowing.html

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Result ka ek JSON kagaz pe likho aur uska UI sketch banao: scheme ka naam, label, 3 reasons (met/not
  met/unknown).



08 Common mistakes

  Dhyan rakho:
  • Backend ke raw state ko user ko dikha dena (more_information_needed).
  • Label 'Eligible' ya 'Approved' likhna.
  • List render karte waqt key prop bhool jaana.



09 Knowledge check
 1. Label mapping typed kyun?
 2. Kabhi kya nahi likhna?
 3. Reasons kaise dikhte hain?
Answers dekho (Answer key, page 133)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 28: Results page: labels aur reasons                                      Page 112                           Contents

---

## PDF Page 113

JanSahay Learning Handbook                                                                      Part 05: Frontend development


FRONTEND - STEP 29


Detail page aur hidden Apply
Estimated study time: 75 min


01 Kya seekhenge? (What are we learning?)
Detail data dikhana, sources aur last-verified date, aur Apply button condition.

02 Prerequisites
 • Detail endpoint (Step 18) (page 85)
 • Conditional rendering (Step 28) (page 111)

03 Concept explanation
Detail page par: benefits, documents, steps (step_no order), channels, official source links, aur last
verified date. Ye sab 'never cut' hain (sources, last-verified).

Apply button: sirf tab dikhao jab scheme ka koi direct application channel ho (url ke saath). Nahi to button
hi mat banao. Isse nakli 'Apply' se user galat jagah nahi jaata.

Sources: har link target="_blank" ke saath, aur rel="noopener noreferrer" (naye tab ke
security ke liye). Date ko saaf format mein dikhao.

Loading aur error states bhi: data aane tak 'Loading...', fail ho to saaf message (project ka error shape
padho).

  Picture it:
  Apply button = lift ka button: lift hi nahi hai to button lagana jhooth hai.



04 Detailed code
ApplyButton logic (SKETCH)

  const directChannel = channels.find((c) => c.url !== null)

  {directChannel && (
     <a
        href={directChannel.url ?? undefined}
        target="_blank"
        rel="noopener noreferrer"
     >
        Apply on official site
     </a>
  )}


Line-by-line explanation
 Code                                                    Matlab (Hinglish mein)

 channels.find((c) => c.url !== null)                    Pehla channel jiska URL ho; nahi mila to undefined.

 {directChannel && (...)}                                Channel ho tabhi link render.

 rel="noopener noreferrer"                               Naye tab ko purane page ka access nahi.

 ?? undefined                                            null ko undefined banata hai (href ke type ke liye).




Step 29: Detail page aur hidden Apply                                              Page 113                        Contents

---

## PDF Page 114

JanSahay Learning Handbook                                                                    Part 05: Frontend development



05 JanSahay mein ye kaise use hota hai
Isse detail page ka sabse sensitive product rule (Apply hidden) code mein sach hota hai. Is logic ka ek
Vitest test zaroor likho (Step 30).

06 External learning resources
 • React - Conditional Rendering
    https://react.dev/learn/conditional-rendering
 • MDN - The Anchor element
    https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Do demo channel lists (ek mein URL, ek mein sab null) ke liye kagaz pe likho ki Apply button dikhega ya nahi. Phir
  'list_based' type ke channel ke baare mein Decisions.md ke hisaab se tay karo.



08 Common mistakes

  Dhyan rakho:
  • Channel na hone par bhi disabled Apply button dikha dena.
  • Last verified date na dikhana.
  • Sources ke links bina rel ke.



09 Knowledge check
 1. Apply kab hide?
 2. noopener kyun?
 3. Detail page par kya zaroor dikhna chahiye?
Answers dekho (Answer key, page 133)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 29: Detail page aur hidden Apply                                          Page 114                           Contents

---

## PDF Page 115

JanSahay Learning Handbook                                                                    Part 05: Frontend development


FRONTEND - STEP 30


CORS wiring aur Vitest tests
Estimated study time: 75 min


01 Kya seekhenge? (What are we learning?)
CORS kya hai, FRONTEND_ORIGIN, Vitest + React Testing Library, mock fetch.

02 Prerequisites
 • HTTP (page 27)
 • pytest idea (Step 12) (page 69)
 • React basics (page 105)

03 Concept explanation
Origin = scheme + host + port (http://localhost:5173). Browser ek origin ke page ko dusre origin
(http://localhost:8000) se data lene deta hai sirf agar server allow kare - ye CORS hai. Tumhari
main.py mein CORSMiddleware settings.FRONTEND_ORIGIN ko allow karta hai. Browser kabhi
kabhi pehle ek preflight (OPTIONS) request bhejta hai.

CORS error hamesha browser console mein dikhta hai; server ko request pahunch jaati hai, browser jawab
ko rok deta hai. Fix server ki allowed origin theek karna hai, frontend mein koi trick nahi.

Vitest = frontend ka test runner (jest jaisa); React Testing Library component ko render karke screen se
dekhta hai jaise user dekhta. Fetch ko mock kiya jaata hai taaki test ko real backend na chahiye ho.

Existing test App.test.tsx yahi karta hai. Naye tests: label mapping, Apply hide logic, conditional
questions.

  Picture it:
  CORS = building ka security guard: tum andar aa sakte ho par sirf wahi jinka naam guard ki list (allowed origins) mein
  ho.



04 Detailed code
src/App.test.tsx (tumhara asli code)

  describe('App', () => {
    beforeEach(() => {
       vi.stubGlobal(
         'fetch',
         vi.fn(() =>
            Promise.resolve({
              ok: true,
              json: () => Promise.resolve({ status: 'ok' }),
            } as Response),
         ),
       )
    })

     afterEach(() => {
        vi.restoreAllMocks()
     })

     it('shows JanSahay', () => {
       render(<App />)


Step 30: CORS wiring aur Vitest tests                                          Page 115                           Contents

---

## PDF Page 116

JanSahay Learning Handbook                                                                                      Part 05: Frontend development


        expect(screen.getByText('JanSahay')).toBeDefined()
     })
  })


Line-by-line explanation
 Code                                                               Matlab (Hinglish mein)

 vi.stubGlobal('fetch', vi.fn(...))                                 Asli fetch ki jagah nakli fetch jo turant {status:'ok'} deta hai.

 beforeEach / afterEach                                             Har test se pehle mock lagao, baad mein hatao.

 render(<App />)                                                    Component ko nakli browser (jsdom) mein draw karo.

 screen.getByText('JanSahay')                                       Screen par ye text dhoondho; na mile to test fail.



05 JanSahay mein ye kaise use hota hai
Frontend ke tests npm test se chalte hain. Naye components (labels, Apply hide) ke tests isi pattern pe.

06 External learning resources
 • Vitest - Getting Started
    https://vitest.dev/guide/
 • React Testing Library - Intro
    https://testing-library.com/docs/react-testing-library/intro/
 • MDN - CORS
    https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  App.test.tsx mein ek naya test jodo jo fetch ko fail karwa kar check kare ki 'Backend: not reachable' dikhta hai. (Pehle
  diff, phir approval.)



08 Common mistakes

  Dhyan rakho:
  • CORS error ko frontend ka bug samajhna.
  • FRONTEND_ORIGIN mein trailing slash ya galat port.
  • Test mein asli backend par depend karna.



09 Knowledge check
 1. CORS kaun lagata hai?
 2. Fetch mock kyun?
 3. FRONTEND_ORIGIN kahan set hota hai?
Answers dekho (Answer key, page 134)


10 Completion checklist
       Maine concept samajh liya


Step 30: CORS wiring aur Vitest tests                                                           Page 116                                Contents

---

## PDF Page 117

JanSahay Learning Handbook                                                      Part 05: Frontend development



     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 30: CORS wiring aur Vitest tests                                Page 117                      Contents

---

## PDF Page 118

JanSahay Learning Handbook                                                       Part 06: Security aur completion


PART 06



Security aur completion
Steps 31-34: admin login, CRUD, audit log, documentation


Admin login (hashed password + JWT), program publish/archive, audit log, aur final documentation aur
panel-taiyari.

Is part ke chapters
 • Step 31: Admin login (hashed password + JWT) - Multi-hour
 • Step 32: Program CRUD aur publish rules - Multi-hour
 • Step 33: Audit log: ek change, ek row - 60 min
 • Step 34: README, Decisions.md, demo profiles, report - Multi-day




Step 30: CORS wiring aur Vitest tests                                 Page 118                         Contents

---

## PDF Page 119

JanSahay Learning Handbook                                                                 Part 06: Security aur completion


SECURITY - STEP 31


Admin login (hashed password + JWT)
Estimated study time: Multi-hour


01 Kya seekhenge? (What are we learning?)
Login flow, password verify, JWT token, protected routes.

02 Prerequisites
• Security basics (page 30)
• AdminUser (Step 5) (page 52)
• Dependencies (Step 16) (page 80)

03 Concept explanation
Flow: admin POST /api/v1/admin/login (email + password) -> server email se admin dhoondhta hai,
is_active check karta hai, password ko hash se verify karta hai -> sahi ho to JWT token deta hai.

JWT = signed token (header.payload.signature). Payload mein admin ki pehchaan aur exp (expiry). Server
secret key se sign karta hai, isliye koi badal nahi sakta. Client har protected request mein
Authorization: Bearer <token> bhejta hai.

Protected route: ek dependency (get_current_admin) jo token verify karke admin deta hai; nahi to
401. Authorization: sirf active admin hi publish/edit kar sake.

Secrets: JWT secret key aur expiry .env mein. Login fail par saaf par generic message ('email ya
password galat') - ye na bataye ki email exist karta hai ya nahi.

Library ka chunav: hashing aur JWT ke liye libraries abhi requirements.txt mein nahi; add karne se
pehle approval. Common choices FastAPI docs mein milenge.


 Login: email+password                 Hash verify                    JWT token                    Protected route:
           POST                         + is_active                      wapas                     Bearer token verify




  Picture it:
  JWT = concert ka wristband: gate par ek baar ID dikhake mila, ab andar har jagah wristband dikhao; expiry par band.



04 Detailed code
protected route ka concept (PSEUDO - library choice ke baad)

  def get_current_admin(token) -> AdminUser:
      payload = verify_jwt(token)            # signature + expiry check
      admin = db.get(AdminUser, payload.admin_id)
      if admin is None or not admin.is_active:
          raise 401
      return admin

  @router.post("/programs/{id}/publish")
  def publish(id, admin = Depends(get_current_admin)):
      ...




Step 31: Admin login (hashed password + JWT)                                  Page 119                            Contents

---

## PDF Page 120

JanSahay Learning Handbook                                                                              Part 06: Security aur completion


Line-by-line explanation
 Code                                                           Matlab (Hinglish mein)

 verify_jwt(token)                                              Signature galat ya expired to reject.

 not admin.is_active                                            Deactivated admin turant bahar.

 Depends(get_current_admin)                                     Har protected route par laga do.



05 JanSahay mein ye kaise use hota hai
Step 32-33 ke saare admin routes iske peeche honge. Admin panel ka login page frontend ka chhota hissa
hai.

06 External learning resources
• FastAPI - Security
   https://fastapi.tiangolo.com/tutorial/security/
• FastAPI - OAuth2 with Password and JWT
   https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/
• OWASP - Password Storage Cheat Sheet
   https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Kagaz pe login ke 4 failure cases likho (email nahi, password galat, admin inactive, token expired) aur har ka status
  code aur safe message.



08 Common mistakes

  Dhyan rakho:
  • Secret key code mein hard-code karna.
  • Alag-alag message se pata chalana ki email exist karta hai.
  • Expiry na lagana ya bahut lamba rakhna.



09 Knowledge check
1. JWT mein signature kyun?
2. Inactive admin ka token?
3. Authentication vs authorization?
Answers dekho (Answer key, page 134)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki


Step 31: Admin login (hashed password + JWT)                                               Page 120                           Contents

---

## PDF Page 121

JanSahay Learning Handbook                                                      Part 06: Security aur completion



     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 31: Admin login (hashed password + JWT)                         Page 121                         Contents

---

## PDF Page 122

JanSahay Learning Handbook                                                                    Part 06: Security aur completion


SECURITY - STEP 32


Program CRUD aur publish rules
Estimated study time: Multi-hour


01 Kya seekhenge? (What are we learning?)
Create/edit/publish/archive flow, validation, aur publish se pehle ki jaanch.

02 Prerequisites
• Auth (Step 31) (page 119)
• Pydantic (Step 15) (page 77)
• Program (Step 3) (page 46)

03 Concept explanation
CRUD = Create, Read, Update, Delete. Yahan Delete nahi, archive hai (audit_log RESTRICT). Admin ek
program draft banata hai, edit karta hai, publish karta hai, aur zaroorat par archive karta hai.

Publish se pehle jaanch (dbml notes se): operational_status 'unclear' nahi ho;
last_verified_on bhari ho; kam se kam ek official source ho. Ye checks server par, response mein
saaf message ke saath (fields list).

Server-side validation: sirf allowed values (CHECK constraints bhi database mein bachav ki doosri layer
hain). Input ko kabhi seedha SQL mein nahi, saara kaam SQLAlchemy se.

Minimal admin panel: login + add/publish scheme. Pura edit UI cut order mein neeche hai - pehle
backend routes aur tests.


                  draft                                        published                             archived
                naya record                                 public ko dikhta hai                hataya nahi, chhupaya




  Picture it:
  Publish = akhbaar chhapna: pehle proof-reading (checks), phir press mein; chhapne ke baad copy 'archive' hoti hai,
  phadi nahi jaati.



04 JanSahay mein ye kaise use hota hai
Ye step admin panel ka kaam karta hua hissa hai. Har state change ek audit row bhi likhega (Step 33).

05 External learning resources
• FastAPI - Tutorial index (CRUD pattern)
   https://fastapi.tiangolo.com/tutorial/
• FastAPI - Handling Errors
   https://fastapi.tiangolo.com/tutorial/handling-errors/

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


06 Practical exercise



Step 32: Program CRUD aur publish rules                                            Page 122                         Contents

---

## PDF Page 123

JanSahay Learning Handbook                                                                      Part 06: Security aur completion



  Khud karo:
  Publish ke 4 failure cases kagaz pe likho (unclear status, no source, no verified date, missing required field) aur har ka
  error body (code, message, fields).



07 Common mistakes

  Dhyan rakho:
  • Delete route banana - archive hona chahiye.
  • Publish check sirf frontend par rakhna.
  • operational_status 'unclear' wala program publish hone dena.



08 Knowledge check
1. Delete ki jagah archive kyun?
2. Publish se pehle kya check?
3. Validation kahan?
Answers dekho (Answer key, page 134)


09 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 32: Program CRUD aur publish rules                                          Page 123                             Contents

---

## PDF Page 124

JanSahay Learning Handbook                                                                    Part 06: Security aur completion


SECURITY - STEP 33


Audit log: ek change, ek row
Estimated study time: 60 min


01 Kya seekhenge? (What are we learning?)
Har admin change ke saath ek audit row, ek hi transaction mein, append-only.

02 Prerequisites
 • audit_log (Step 10) (page 64)
 • Transactions (page 24)
 • CRUD (Step 32) (page 122)

03 Concept explanation
Rule: har admin change (create, edit, publish, archive, verify) ke liye exactly ek audit row: admin_id,
program_id, action, details_json (kya badla), created_at.

Same transaction: program change aur audit row ek hi commit mein. Isse ya to dono hote hain ya koi
nahi - 'badlav hua par audit row nahi' ya ulta kabhi nahi hoga.

details_json mein sirf zaroori (kaun si field, purani/nayi value). Password, token, secret kabhi nahi.

Append-only: audit_log ke liye UPDATE/DELETE code mein hai hi nahi. Tests: ek publish ke baad ek hi
naya audit row; edit ke baad details_json sahi.

  Picture it:
  Audit row = dukaan ke gallay ki parchi: har sauda ek parchi, aur parchi gallay ke saath hi banti hai, baad mein nahi.



04 Detailed code
services/admin_programs.py (SKETCH)

  def publish_program(db: Session, admin: AdminUser, program: Program) -> None:
      program.status = "published"
      db.add(
          AuditLog(
              admin_id=admin.id,
              program_id=program.id,
              action="publish",
              details_json={"status": ["draft", "published"]},
          )
      )
      db.commit()          # program change + audit row, ek saath


Line-by-line explanation
 Code                                                Matlab (Hinglish mein)

 program.status = "published"                        Asli badlav.

 db.add(AuditLog(...))                               Usi session mein audit row.

 db.commit()                                         Dono ek saath pakke; beech mein error aaya to dono rollback.



05 JanSahay mein ye kaise use hota hai

Step 33: Audit log: ek change, ek row                                           Page 124                            Contents

---

## PDF Page 125

JanSahay Learning Handbook                                                                   Part 06: Security aur completion


Panel demo: ek program publish karke audit_log table dikhana - 'har change ka hisaab' ka sabse achha
saboot.

06 External learning resources
 • OWASP - Logging Cheat Sheet
    https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
 • SQLAlchemy - Session Basics (commit/rollback)
    https://docs.sqlalchemy.org/en/20/orm/session_basics.html

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Kagaz pe 'edit' action ke liye details_json ka ek example likho (2 fields badle). Phir socho: agar commit ke beech
  mein crash ho to kya bachega?



08 Common mistakes

  Dhyan rakho:
  • Audit row alag commit mein likhna.
  • details_json mein secret daalna.
  • Audit rows ko 'sudharne' ke liye update/delete karna.



09 Knowledge check
 1. Audit row aur program change ek commit mein kyun?
 2. Append-only ka matlab?
 3. details_json mein kya nahi?
Answers dekho (Answer key, page 134)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki
     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 33: Audit log: ek change, ek row                                          Page 125                            Contents

---

## PDF Page 126

JanSahay Learning Handbook                                                                Part 06: Security aur completion


COMPLETION - STEP 34


README, Decisions.md, demo profiles,
report
Estimated study time: Multi-day


01 Kya seekhenge? (What are we learning?)
Documentation, demo ke liye profiles, report ka structure, aur panel ki taiyari.

02 Prerequisites
• Saare pichhle steps (page 40)

03 Concept explanation
README: project kya hai, stack, setup (PowerShell commands), kaise chalaye, kaise test kare.
Decisions.md: jo tay kiye aur kyun (between ke sire, zero-rule program, Apply hide ke channel types,
source levels ki definition).

Demo profiles: 3-4 nakli users (answers ke set) jo teeno result states dikhayein: ek potentially eligible, ek
more information needed, ek not eligible. Profiles ko verified schemes se banao, aur 'ye demo data hai'
saaf likho.

Report (BCS586) ka suggested structure: abstract, problem aur need, requirements aur scope,
architecture (stack diagram, ER diagram, data flow), implementation (models, API, engine, frontend),
testing (pytest + Vitest), results (screenshots), limitations aur future work, references (official sources).

Panel taiyari: jo sawaal pakka aayenge: AI kyun nahi? missing answer ka kya? data kahan se? scheme
badal jaye to? security? Har ka 30-second jawab pehle se likho.

  Picture it:
  Ye step shop ka 'grand opening': product tayyar hai, ab board, menu aur pehla grahak.



04 Spec aur checklist
 Panel ka sawaal                                                                              Jawab ka sar (apne
                                                                                              shabdon mein likhna)

 AI/ML kyun nahi?                                                                             Deterministic rules: har
                                                                                              result explainable, koi
                                                                                              guess nahi, 'potentially
                                                                                              eligible' hi dikhate hain

 Jawab missing ho to?                                                                         NEEDS_VERIFICATIO
                                                                                              N - kabhi eligible nahi

 Data kahan se aata hai?                                                                      Sirf official government
                                                                                              pages; source + date
                                                                                              har scheme ke saath

 Scheme update ho jaye to?                                                                    Admin edit + verify;
                                                                                              last_verified_on aur
                                                                                              audit_log




Step 34: README, Decisions.md, demo profiles, report                         Page 126                           Contents

---

## PDF Page 127

JanSahay Learning Handbook                                                                   Part 06: Security aur completion



 Panel ka sawaal                                                                                 Jawab ka sar (apne
                                                                                                 shabdon mein likhna)

 Security?                                                                                       Hashed passwords,
                                                                                                 JWT, secrets .env mein,
                                                                                                 SQL sirf SQLAlchemy
                                                                                                 se, server-side
                                                                                                 validation

 User ka data?                                                                                   Answers store nahi hote



05 JanSahay mein ye kaise use hota hai
Is step ke baad project panel-ready hai. Cut order mein 'frontend polish' sabse aakhir mein cut hota hai,
par 'never cut' list (engine tests, labels, sources, dates, DB tests) kabhi nahi.

06 External learning resources
• Make a README (makeareadme.com)
   https://www.makeareadme.com/
• Pro Git book
   https://git-scm.com/book/en/v2

Official docs ke links hain; kabhi page move ho sakta hai. 404 aaye to docs ke search mein title dhoondho. SQLAlchemy docs
mein version selector se 2.1 chuno.


07 Practical exercise

  Khud karo:
  Panel ke 10 sawaal likho (upar ke saath aur 3 aur) aur har ka 3-line jawab. Phir kisi dost ko sunao aur dekho kahan
  atakte ho.



08 Common mistakes

  Dhyan rakho:
  • README mein real secrets ya real .env.
  • Demo mein real person ka data.
  • Report mein bina source ke scheme facts.



09 Knowledge check
1. Demo profiles kya dikhate hain?
2. Decisions.md mein kya?
3. Report mein references kaun se?
Answers dekho (Answer key, page 134)


10 Completion checklist
     Maine concept samajh liya
     Main code explain kar sakta/sakti hoon
     Maine exercise complete kiya
     Maine documentation check ki



Step 34: README, Decisions.md, demo profiles, report                           Page 127                            Contents

---

## PDF Page 128

JanSahay Learning Handbook                                                      Part 06: Security aur completion



     Main knowledge-check ke sawaalon ka jawab de sakta/sakti hoon




Step 34: README, Decisions.md, demo profiles, report                 Page 128                         Contents

---

## PDF Page 129

JanSahay Learning Handbook                                                                                        Answer key




Answer key
Pehle khud jawab socho, phir yahan dekho. Galat nikle to us task ka page dobara padho.

 F1. Python classes aur objects

 self kisse milta-julta hai C++ mein?           C++ ke this se; bas Python mein explicit likhna padta hai.

 Python mein fields kahan banti hain?           Jab self.field = value chalta hai (aksar __init__ mein), declare
                                                karne ki zaroorat nahi.

 Class aur object mein fark?                    Class blueprint hai, object uska ek asli instance jisme apna data hai.

 F2. Inheritance, modules aur imports

 C++ ke #include ki jagah Python mein           import / from ... import ....
 kya?

 __init__.py ka kaam?                           Folder ko package banata hai; yahan models ko ek jagah se import karne
                                                layak banata hai.

 class Category(Base) mein bracket              Category, Base se inherit karti hai.
 ka matlab?

 F3. Type hints aur decorators

 Kya Python runtime pe type hint check          Nahi. Tools (IDE, Pydantic, FastAPI, SQLAlchemy) hint padhte hain.
 karta hai?

 str | None ka matlab?                          String ho sakti hai ya None (khali).

 @app.get(...) kya karta hai?                   Neeche wale function ko route ke roop mein FastAPI mein register karta
                                                hai.

 F4. Exceptions (try / except)

 C++ throw ke barabar Python mein?              raise.

 finally kab chalta hai?                        Error aaye ya na aaye, hamesha.

 Bare except: kyun kharab hai?                  Saare errors nigal leta hai, bug chhup jaata hai.

 F5. venv, pip, requirements aur .env

 venv kyun?                                     Har project ke packages alag rakhne ke liye.

 requirements.txt ka kaam?                      Packages + versions ki list jisse environment dobara bane.

 Secret kahan rakhte hain?                      .env mein (git-ignored); code ya git mein nahi.

 F6. SQL refresher: JOIN, FK, constraints, index, transaction

 INNER aur LEFT JOIN mein fark?                 INNER sirf match wali rows, LEFT baayi table ki saari rows (match na ho
                                                to NULL).

 RESTRICT aur CASCADE?                          RESTRICT: child hai to parent delete nahi. CASCADE: parent ke saath
                                                child bhi delete.

 ROLLBACK kya karta hai?                        Transaction ke saare badlav undo karta hai.

 F7. HTTP, REST aur JSON

 422 ka matlab?                                 Bheja gaya input validation mein fail hua (client ki galti).

 GET aur POST mein fark?                        GET padhta hai, POST naya data bhejta/banata hai.

 JSON mein None kya hota hai?                   null.




Step 34: README, Decisions.md, demo profiles, report                             Page 129                           Contents

---

## PDF Page 130

JanSahay Learning Handbook                                                                                          Answer key



 F8. Security basics: hashing, JWT, secrets

 Hashing aur encryption mein fark?              Hash ek-tarfa hai, encryption chaabi se wapas khulti hai.

 Salt kyun?                                     Same password ka alag hash banane ke liye, taaki pehle se bani list kaam
                                                na kare.

 Authentication vs authorization?               Pehla: tum kaun ho. Doosra: tumhe ijazat hai ya nahi.

 F9. Git: branch, commit, merge

 Commit aur branch mein fark?                   Commit ek snapshot hai; branch commits ki ek line.

 git diff kya dikhata hai?                      Abhi kaun si lines badli hain, commit se pehle.

 Kaun si files kabhi commit nahi hoti?          .env, venv/, node_modules/ (gitignore).

 F10. JavaScript aur TypeScript essentials

 map aur filter mein fark?                      map har item badalta hai, filter kuch items rakhta hai.

 Promise kya hai?                               Aisa object jo baad mein aane wale result ka wada hai.

 Union type 'a' | 'b' ka matlab?                Value ya to 'a' ya 'b' hogi.

 Step 1. Base: SQLAlchemy ki registry

 Kya Base ek PostgreSQL table hai? Uska         Nahi. Wo registry hai jisme har model ki Table Base.metadata mein
 asli kaam?                                     register hoti hai.

 Agar Program kahin import na ho to             Nahi. Class body import hone pe hi chalti hai, tab hi table register hoti hai.
 metadata mein 'programs' hoga?

 ForeignKey string kyun leta hai                SQLAlchemy baad mein metadata se table.column resolve karta hai;
 ("categories.id")?                             import-order aur circular import ki dikkat nahi aati.

 Step 2. Category model

 description mein str | None aur                Hint Python/ORM ko batata hai, nullable=True database ko; dono ek
 nullable=True dono kyun?                       hi baat saaf likhte hain.

 unique=True kya rokta hai?                     Same code wali do rows ko (UNIQUE constraint).

 primary_key=True se aur kya milta              NOT NULL aur auto-increment (SERIAL/identity).
 hai?

 Step 3. Program model

 operational_status vs status?                  Pehla: scheme asli mein chal rahi hai ya nahi. Doosra: hamara record
                                                draft/published/archived.

 Numeric/Decimal kyun, float kyun nahi?         Float mein rounding error aata hai; paise exact chahiye.

 Kaunsa program delete nahi ho sakta?           Jiske audit_log rows hain (RESTRICT) - sirf archive.

 Step 4. Question model

 category_id NULL ka matlab?                    Common question jo har category mein pucha jaata hai.

 JSONB kya hai?                                 PostgreSQL ka binary JSON column, indexable.

 Conditional question kaise kaam karta          depends_on_key ka answer depends_on_value hone par hi dikhta
 hai?                                           hai.




Step 34: README, Decisions.md, demo profiles, report                             Page 130                             Contents

---

## PDF Page 131

JanSahay Learning Handbook                                                                                          Answer key



 Step 5. AdminUser model

 Column ka naam password_hash kyun?             Taaki sirf hash store ho, plain password nahi.

 Admin delete karne ke bajaye                   History (audit_log) bachane ke liye; admin_id RESTRICT hai.
 is_active=false kyun?

 func.now() kaun chalata hai?                   Database khud (SQL NOW()).

 Step 6. benefit_components aur benefit_variants

 CASCADE ka matlab?                             Program delete hone par uske components/variants bhi delete.

 benefit_variants eligibility mein kyun use     Wo sirf display ke liye hai; eligibility rules table se hoti hai.
 nahi hota?

 Ye table kis group (cut order) mein aati       Extras (Steps 6, 9, 10) - time kam ho to pehle cut.
 hai?

 Step 7. eligibility_rules: engine jo padhta hai

 Optional rule kisko asar karta hai?            Sirf ranking ko.

 is_exclusion=True ka matlab?                   Agar condition meet hui to scheme fail.

 question_id FK kyun, text field_key            Typo se bachne ke liye; rule hamesha ek asli question ko point kare.
 kyun nahi?

 Step 8. documents (tum khud likhoge)

 Is table ka parent kaun hai aur delete rule    programs; CASCADE.
 kya?

 requirement ki allowed values?                 mandatory, conditional, lender_specific.

 Model likhne ke baad pehla check kya?          Base.metadata.tables mein 'documents' dikhna.

 Step 9. application_steps aur application_channels

 (program_id, step_no) unique kyun?             Ek program ke do alag 'step 2' rokne ke liye.

 Channel 'verified' kab?                        Jab us scheme wala official page actually reach hua ho.

 Koi channel nahi to UI ko kya karna            Apply button chhupana.
 chahiye?

 Step 10. program_sources aur audit_log

 Append-only ka matlab?                         Rows sirf jodi jaati hain, kabhi edit/delete nahi.

 date_accessed kya hai?                         Wo din jab tumne official source padha.

 Program archive hi kyun hota hai, delete       audit_log.program_id RESTRICT hai.
 kyun nahi?

 Step 11. Alembic: migrations aur CHECK constraints

 down_revision kya hai?                         Pichli migration ka id; isse history ki chain bantI hai.

 Autogenerate kaunsi cheez nahi likhta?         CHECK constraints (aur kuch aur badlav miss ho sakte hain).

 Downgrade data kyun kho sakta hai?             Kyunki drop_table/drop_column data hamesha ke liye hata dete hain.

 Step 12. Model tests (jansahay_test, rollback per test)

 Test DB alag kyun?                             Taaki dev data kabhi na bigde.

 Rollback per test se kya hota hai?             Har test ke baad database pehle jaisa saaf.

 assert fail ho to?                             Test fail ho jaata hai.




Step 34: README, Decisions.md, demo profiles, report                               Page 131                          Contents

---

## PDF Page 132

JanSahay Learning Handbook                                                                                      Answer key


 Step 13. Seed: categories aur questions

 Idempotent seed kya?                           Baar-baar chalane par bhi same result, duplicate nahi.

 Is step mein scheme data kyun nahi?            Wo sirf official pages se, Step 14 mein.

 Questions kis basis pe tay hote hain?          Jo rules ko chahiye.

 Step 14. Seed: 9 verified schemes

 Page mein jaankari na ho to column mein        NULL - andaza kabhi nahi.
 kya?

 Kaun si schemes pehle?                         9: har need ki 3, kam se kam 1 central + 1 Karnataka.

 last_verified_on kya hai?                      Jis din insaan ne official page padha.

 Step 15. Pydantic schemas

 Schema aur model mein fark?                    Model = DB table class; schema = API ka input/output shape aur
                                                validation.

 Galat type aane par kya hota hai?              Pydantic validation error; FastAPI 422 deta hai.

 from_attributes kyun?                          SQLAlchemy object se Pydantic schema bharne ke liye.

 Step 16. Routes: categories aur programs

 Depends(get_db) kya karta hai?                 Har request ke liye session banata hai aur kaam ke baad band karta hai.

 Public routes mein kaun se programs?           Sirf published.

 Query parameter aur path parameter             Query ?category=x filter hai; path /programs/5 ek specific cheez.
 mein fark?

 Step 17. Questions endpoint, path params aur 404

 Common questions ki pehchaan?                  category_id NULL.

 Category na mile to?                           404 error, project ke error shape mein.

 category_id: int pe 'abc' aaya?                FastAPI 422 deta hai.

 Step 18. Program detail endpoint

 Child rows kaise aati hain jab                 Har child table ki alag select query se (program_id filter).
 relationship() nahi?

 Draft program ka detail maango to?             404.

 Channels khaali ho to?                         Frontend Apply button chhupata hai.

 Step 19. Swagger check aur API tests

 Swagger UI kaun banata hai?                    FastAPI khud, OpenAPI schema se (/docs).

 dependency_overrides kyun?                     Test mein asli DB session ko test session se badalne ke liye.

 API test mein kya assert karte hain?           Status code aur JSON shape (aur error format).

 Step 20. Rule format aur teen states

 Deterministic ka matlab?                       Same input -> same output, koi guess/AI nahi.

 Missing answer ka state?                       NEEDS_VERIFICATION.

 Engine mein DB import kyun nahi?               Pure functions testable aur predictable rehte hain.




Step 34: README, Decisions.md, demo profiles, report                             Page 132                        Contents

---

## PDF Page 133

JanSahay Learning Handbook                                                                                       Answer key


 Step 21. evaluate_rule aur evaluate_program

 'gte 18' mein 18 ka state?                     SATISFIED.

 Answer None ho to?                             NEEDS_VERIFICATION.

 Anjaan operator par kya karna chahiye?         ValueError uthana - chupchap ignore nahi.

 Step 22. Precedence, ranking, explanations

 Precedence ka order?                           not eligible > more information needed > potentially eligible.

 Optional rules kya karte hain?                 Sirf ranking par asar.

 Ranking mein barabari par?                     Naam alphabetical.

 Step 23. POST /api/v1/match

 Answers kahan store hote hain?                 Kahin nahi.

 Router aur engine ka kaam?                     Router: HTTP + DB; engine: pure decision logic.

 Result ka label?                               Hamesha 'potentially eligible' jaisa, kabhi 'approved' nahi.

 Step 24. Engine unit tests

 Boundary test kyun?                            Off-by-one galtiyan sabse zyada wahin hoti hain.

 Parametrize ka fayda?                          Ek test, kai input-output jodiyan.

 Engine tests DB-free kyun?                     Pure functions hain; tez aur predictable.

 Step 25. types/ aur typed API client

 API client alag kyun?                          Saari fetch calls ek jagah; typed aur reusable.

 string | null kis Python type se milta         str | None.
 hai?

 Types runtime par check karte hain?            Nahi, sirf build time par.

 Step 26. Need selection page

 Props aur state mein fark?                     Props bahar se aate hain; state component ki apni yaaddasht hai.

 State badalne par kya hota hai?                Component dobara render hota hai.

 JSX kya hai?                                   JavaScript ke andar HTML jaisa syntax.

 Step 27. Questions form aur conditional fields

 [] dependency array ka matlab?                 Effect sirf ek baar chalega.

 Controlled input kya hai?                      Input ki value React state se aati hai.

 Answers kahan rehte hain?                      Sirf state mein; kahin save nahi.

 Step 28. Results page: labels aur reasons

 Label mapping typed kyun?                      Koi state chhoot jaye to compiler batata hai.

 Kabhi kya nahi likhna?                         'Approved' ya 'guaranteed'.

 Reasons kaise dikhte hain?                     Rule ke description ke saath met/not met/unknown.

 Step 29. Detail page aur hidden Apply

 Apply kab hide?                                Jab koi direct application channel (URL) na ho.

 noopener kyun?                                 Naya tab purane page ko control na kar sake.

 Detail page par kya zaroor dikhna              Sources aur last-verified date.
 chahiye?


Step 34: README, Decisions.md, demo profiles, report                              Page 133                         Contents

---

## PDF Page 134

JanSahay Learning Handbook                                                                                         Answer key



 Step 30. CORS wiring aur Vitest tests

 CORS kaun lagata hai?                          Browser; server ke headers se allowed origin tay hota hai.

 Fetch mock kyun?                               Test ko real backend ki zaroorat na ho.

 FRONTEND_ORIGIN kahan set hota hai?            Backend ki .env (settings) mein.

 Step 31. Admin login (hashed password + JWT)

 JWT mein signature kyun?                       Taaki token ko koi badal na sake.

 Inactive admin ka token?                       Reject - is_active har baar check hota hai.

 Authentication vs authorization?               Tum kaun ho vs tumhe ijazat hai ya nahi.

 Step 32. Program CRUD aur publish rules

 Delete ki jagah archive kyun?                  audit_log.program_id RESTRICT hai aur history bachani hai.

 Publish se pehle kya check?                    operational_status unclear nahi, verified date, official source.

 Validation kahan?                              Server par (frontend ke alawa).

 Step 33. Audit log: ek change, ek row

 Audit row aur program change ek                Dono saath bane ya dono na bane.
 commit mein kyun?

 Append-only ka matlab?                         Rows sirf jodi jaati hain.

 details_json mein kya nahi?                    Password, token, secrets.

 Step 34. README, Decisions.md, demo profiles, report

 Demo profiles kya dikhate hain?                Teeno result states.

 Decisions.md mein kya?                         Wo tay kiye hue faisle aur unki wajah.

 Report mein references kaun se?                Official government sources (aur docs jo use kiye).




Step 34: README, Decisions.md, demo profiles, report                              Page 134                          Contents

---

## PDF Page 135

JanSahay Learning Handbook                                                                                       Glossary




Glossary
 Term                            Matlab

 API                             Client aur server ke beech baat-cheet ka tareeka (requests/responses).

 Alembic                         Database schema ka version control (migrations).

 Append-only                     Sirf naye rows jodo; kabhi edit/delete nahi (audit_log).

 Authentication                  'Tum kaun ho?' - login.

 Authorization                   'Tumhe ijazat hai?' - kaun kya kar sakta hai.

 Base                            SQLAlchemy ki registry; sab models isse inherit karte hain.

 CASCADE                         Parent delete to child rows bhi delete.

 CHECK constraint                Column ki allowed values ka database rule.

 Component (React)               UI ka ek function-based hissa jo JSX return karta hai.

 CORS                            Browser ka rule: dusre origin ka data tabhi jab server allow kare.

 Decorator                       Function ke upar @naam; function ko wrap/register karta hai.

 Dependency injection            FastAPI: function ko zaroori cheez (db session) khud mil jaati hai (Depends).

 Deterministic                   Same input par hamesha same output.

 Endpoint / Route                URL + method jo ek function se jud ta hai.

 Fixture (pytest)                Test ke liye taiyaar cheez, jaise database session.

 Foreign key (FK)                Column jo dusri table ke primary key ko point karta hai.

 Hash                            Ek-tarfa scramble; password ka hash store hota hai.

 Idempotent                      Baar-baar chalane par bhi same result.

 Index                           Search tez karne wala data structure (kitaab ka index).

 JSON / JSONB                    Key-value text format / PostgreSQL ka binary JSON column.

 JWT                             Signed login token jo har protected request mein jaata hai.

 Mapped / mapped_column          SQLAlchemy mein column ka type hint / settings.

 Metadata                        Base.metadata: saari registered tables ki list.

 Migration                       Ek schema badlav ki file (upgrade/downgrade).

 NEEDS_VERIFICATION              Rule ka state jab answer missing ya unverified ho; kabhi eligible nahi.

 ORM                             Object-Relational Mapper: Python classes <-> tables.

 Props / State                   Props: bahar se diye inputs; State: component ki yaaddasht.

 Pydantic                        Type hints se data validate karne wali library.

 RESTRICT                        Child hai to parent delete nahi hoga.

 Schema (Pydantic)               API ke input/output ka shape.

 Seed                            Database ko shuruaati data se bharna.

 Session (SQLAlchemy)            Database se baat karne ki seating; request ke baad band.

 Status code                     Server ka jawab-code: 200, 404, 422 ...



Step 34: README, Decisions.md, demo profiles, report                               Page 135                      Contents

---

## PDF Page 136

JanSahay Learning Handbook                                                                              Glossary



 Term                            Matlab

 Transaction                     Sab ya kuch nahi wala kaam ka packet (COMMIT/ROLLBACK).

 Type hint                       Variable/function ke type ka ishara; Python khud enforce nahi karta.

 venv                            Project ka alag Python environment.




Step 34: README, Decisions.md, demo profiles, report                           Page 136                 Contents

---

## PDF Page 137

JanSahay Learning Handbook                                                                          Common errors aur fixes




Common errors aur fixes
 Error / symptom                      Kyun hota hai                          Fix

 ModuleNotFoundError: No              Galat folder se chalaya ya venv ON     backend folder se chalao; venv activate
 module named 'app'                   nahi.                                  karo.

 Driver / psycopg error on            DATABASE_URL mein +psycopg             postgresql+psycopg://... check karo
 connect                              nahi, ya venv ON nahi.                 (real URL kisi ko dikhana mat).

 IntegrityError: UNIQUE               Duplicate code/email/field_key.        Seed idempotent banao ya alag value do.
 violation

 IntegrityError: NOT NULL             Zaroori column ki value nahi di.       Value do ya sahi server_default rakho.

 IntegrityError: FOREIGN KEY /        Parent id nahi hai, ya child ke hote   Pehle parent banao; archive karo, delete
 RESTRICT                             parent delete kiya.                    nahi.

 Alembic: 'No changes detected'       Models import nahi hue (env.py /       Saare models import karo;
                                      __init__.py).                          target_metadata = Base.metadata.

 Alembic: 'Target database is         DB peeche hai migrations se.           alembic current dekho, phir (approval
 not up to date'                                                             ke baad) upgrade head.

 422 Unprocessable Entity             Request body/query ka type galat.      Swagger /docs mein schema dekho.

 CORS error (browser console)         FRONTEND_ORIGIN galat ya port          Backend ki .env mein origin match karo
                                      alag.                                  (trailing slash nahi).

 'Backend: not reachable'             Backend band, URL galat, ya            Backend chalao, VITE_API_BASE_URL aur
                                      CORS.                                  CORS check karo.

 PowerShell: running scripts is       Execution policy Activate.ps1 rok      Pehle policy ke baare mein padho, phir
 disabled                             rahi hai.                              samajhke badlo.

 TypeScript: implicitly has 'any'     Type nahi diya.                        Interface/type likho; any mat likho.
 type

 useEffect infinite fetch loop        Dependency array ya state galat.       [] ya sahi dependencies do.

 Vitest: fetch network error          Test mein fetch mock nahi kiya.        vi.stubGlobal('fetch', ...) use
                                                                             karo.




Step 34: README, Decisions.md, demo profiles, report                          Page 137                              Contents

---

## PDF Page 138

JanSahay Learning Handbook                                                                        Resource index




Resource index
Saare external links ek jagah. Official docs pehle, video courses supplementary.

Part: Foundations
 • Python Tutorial - Classes
    https://docs.python.org/3/tutorial/classes.html
 • Python Tutorial - Modules
    https://docs.python.org/3/tutorial/modules.html
 • Python Tutorial - Classes (Inheritance)
    https://docs.python.org/3/tutorial/classes.html#inheritance
 • Python typing - docs
    https://docs.python.org/3/library/typing.html
 • FastAPI - Python Types Intro
    https://fastapi.tiangolo.com/python-types/
 • Python Tutorial - Errors and Exceptions
    https://docs.python.org/3/tutorial/errors.html
 • Python docs - venv
    https://docs.python.org/3/library/venv.html
 • Pydantic - Settings management
    https://docs.pydantic.dev/latest/concepts/pydantic_settings/
 • PostgreSQL Tutorial (postgresqltutorial.com)
    https://www.postgresqltutorial.com/
 • PostgreSQL docs - Constraints
    https://www.postgresql.org/docs/16/ddl-constraints.html
 • PostgreSQL docs - Indexes
    https://www.postgresql.org/docs/16/indexes.html
 • PostgreSQL docs - Transactions (tutorial)
    https://www.postgresql.org/docs/16/tutorial-transactions.html
 • MDN - An overview of HTTP
    https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview
 • MDN - HTTP response status codes
    https://developer.mozilla.org/en-US/docs/Web/HTTP/Status
 • MDN - Working with JSON
    https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/JSON
 • OWASP - Password Storage Cheat Sheet
    https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
 • OWASP - Authorization Cheat Sheet
    https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
 • FastAPI - Security intro
    https://fastapi.tiangolo.com/tutorial/security/
 • Pro Git book (git-scm.com)
    https://git-scm.com/book/en/v2
 • MDN - JavaScript Guide
    https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide
 • MDN - Using the Fetch API
    https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch
 • TypeScript Handbook - Everyday Types
    https://www.typescriptlang.org/docs/handbook/2/everyday-types.html




Step 34: README, Decisions.md, demo profiles, report                                   Page 138        Contents

---

## PDF Page 139

JanSahay Learning Handbook                                                                                                  Resource index


• TypeScript for the New Programmer
   https://www.typescriptlang.org/docs/handbook/typescript-from-scratch.html

Part: Database development
 • SQLAlchemy - Declarative Mapping (ORM)
   https://docs.sqlalchemy.org/en/20/orm/declarative_mapping.html
• SQLAlchemy - Working with Database Metadata
   https://docs.sqlalchemy.org/en/20/tutorial/metadata.html
• SQLAlchemy - ORM Quick Start
   https://docs.sqlalchemy.org/en/20/orm/quickstart.html
• SQLAlchemy - Declarative Table with mapped_column
   https://docs.sqlalchemy.org/en/20/orm/declarative_tables.html
• SQLAlchemy - Constraints and Indexes
   https://docs.sqlalchemy.org/en/20/core/constraints.html
• PostgreSQL docs - Numeric Types
   https://www.postgresql.org/docs/16/datatype-numeric.html
• PostgreSQL docs - JSON Types
   https://www.postgresql.org/docs/16/datatype-json.html
• SQLAlchemy - PostgreSQL dialect JSONB
   https://docs.sqlalchemy.org/en/20/dialects/postgresql.html#sqlalchemy.dialects.postgresql.JSONB
• SQLAlchemy - func.now() / SQL expressions
   https://docs.sqlalchemy.org/en/20/core/functions.html
• SQLAlchemy - UniqueConstraint
   https://docs.sqlalchemy.org/en/20/core/constraints.html#unique-constraint
• OWASP - Logging Cheat Sheet
   https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
• Alembic - Tutorial
   https://alembic.sqlalchemy.org/en/latest/tutorial.html
• Alembic - Auto Generating Migrations
   https://alembic.sqlalchemy.org/en/latest/autogenerate.html
• Alembic - Operation Reference
   https://alembic.sqlalchemy.org/en/latest/ops.html
• pytest - Getting Started
   https://docs.pytest.org/en/stable/getting-started.html
• pytest - Fixtures
   https://docs.pytest.org/en/stable/how-to/fixtures.html
• SQLAlchemy - Joining a Session into an External Transaction
   https://docs.sqlalchemy.org/en/20/orm/session_transaction.html#joining-a-session-into-an-external-transaction-such-as-for-test-suites
• SQLAlchemy - Using INSERT Statements
   https://docs.sqlalchemy.org/en/20/tutorial/data_insert.html
• SQLAlchemy - Session Basics
   https://docs.sqlalchemy.org/en/20/orm/session_basics.html
• PostgreSQL docs - DATE/TIME types (last_verified_on, date_accessed)
   https://www.postgresql.org/docs/16/datatype-datetime.html

Part: Backend development
 • Pydantic - Models
   https://docs.pydantic.dev/latest/concepts/models/
• Pydantic - Fields
   https://docs.pydantic.dev/latest/concepts/fields/



Step 34: README, Decisions.md, demo profiles, report                                      Page 139                                Contents

---

## PDF Page 140

JanSahay Learning Handbook                                                             Resource index


• FastAPI - Response Model
   https://fastapi.tiangolo.com/tutorial/response-model/
• FastAPI - First Steps
   https://fastapi.tiangolo.com/tutorial/first-steps/
• FastAPI - Query Parameters
   https://fastapi.tiangolo.com/tutorial/query-params/
• FastAPI - Dependencies
   https://fastapi.tiangolo.com/tutorial/dependencies/
• SQLAlchemy - Using SELECT Statements
   https://docs.sqlalchemy.org/en/20/tutorial/data_select.html
• FastAPI - Path Parameters
   https://fastapi.tiangolo.com/tutorial/path-params/
• FastAPI - Handling Errors
   https://fastapi.tiangolo.com/tutorial/handling-errors/
• FastAPI - Testing
   https://fastapi.tiangolo.com/tutorial/testing/
• FastAPI - Testing Dependencies with Overrides
   https://fastapi.tiangolo.com/advanced/testing-dependencies/
• Python - enum
   https://docs.python.org/3/library/enum.html
• Python Tutorial - Data Structures
   https://docs.python.org/3/tutorial/datastructures.html
• Python Tutorial - Control Flow
   https://docs.python.org/3/tutorial/controlflow.html
• Python Tutorial - Functions
   https://docs.python.org/3/tutorial/controlflow.html#defining-functions
• pytest - Parametrize
   https://docs.pytest.org/en/stable/how-to/parametrize.html
• Python - Sorting HOW TO
   https://docs.python.org/3/howto/sorting.html
• FastAPI - Request Body
   https://fastapi.tiangolo.com/tutorial/body/

Part: Frontend development
 • React - Quick Start
   https://react.dev/learn
• React - Passing Props to a Component
   https://react.dev/learn/passing-props-to-a-component
• React - State: A Component's Memory
   https://react.dev/learn/state-a-components-memory
• Tailwind CSS - Docs
   https://tailwindcss.com/docs
• React - Synchronizing with Effects
   https://react.dev/learn/synchronizing-with-effects
• React - Reacting to Input with State
   https://react.dev/learn/reacting-to-input-with-state
• React - <input> (controlled)
   https://react.dev/reference/react-dom/components/input
• React - Conditional Rendering
   https://react.dev/learn/conditional-rendering


Step 34: README, Decisions.md, demo profiles, report                        Page 140        Contents

---

## PDF Page 141

JanSahay Learning Handbook                                                                             Resource index


• React - Rendering Lists
   https://react.dev/learn/rendering-lists
• TypeScript Handbook - Narrowing
   https://www.typescriptlang.org/docs/handbook/2/narrowing.html
• MDN - The Anchor element
   https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a
• Vitest - Getting Started
   https://vitest.dev/guide/
• React Testing Library - Intro
   https://testing-library.com/docs/react-testing-library/intro/
• MDN - CORS
   https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS

Part: Security aur completion
 • FastAPI - OAuth2 with Password and JWT
   https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/
• FastAPI - Tutorial index (CRUD pattern)
   https://fastapi.tiangolo.com/tutorial/
• Make a README (makeareadme.com)
   https://www.makeareadme.com/


  Supplementary video (optional)
  Corey Schafer ka 'Python FastAPI Full Course' (FastAPI, SQLAlchemy, Pydantic, CRUD, JWT, Alembic, pytest) aur
  freeCodeCamp ka FastAPI course supplementary hain. Link yahan nahi diye (verify nahi kiye); YouTube par naam se
  search karo, aur examples ko apne project ke SQLAlchemy/FastAPI versions se match karna.




Step 34: README, Decisions.md, demo profiles, report                       Page 141                         Contents

---
