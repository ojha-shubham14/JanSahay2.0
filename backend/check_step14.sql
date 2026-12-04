-- read-only check; delete after use
-- Step 14 seed verification for Kisan Credit Card (KCC) and Krishi Bhagya Yojane.
-- SELECT statements only. Do not run as part of seeding.

-- (a) Every program with its category code, status and verification date.
SELECT
    p.id,
    p.name,
    c.code AS category_code,
    p.govt_level,
    p.state_code,
    p.status,
    p.operational_status,
    p.last_verified_on
FROM programs AS p
JOIN categories AS c ON c.id = p.category_id
ORDER BY p.name;

-- (b) Per program: number of rules, variants and sources.
SELECT
    p.name,
    (
        SELECT count(*)
        FROM eligibility_rules AS r
        WHERE r.program_id = p.id
    ) AS rule_count,
    (
        SELECT count(*)
        FROM benefit_variants AS v
        WHERE v.program_id = p.id
    ) AS variant_count,
    (
        SELECT count(*)
        FROM program_sources AS s
        WHERE s.program_id = p.id
    ) AS source_count
FROM programs AS p
ORDER BY p.name;

-- (c) All rules of the two new programs, with their conditions.
SELECT
    p.name AS program_name,
    q.field_key,
    r.operator,
    r.value_json,
    r.applies_when_json,
    r.is_mandatory,
    r.is_exclusion,
    r.source_section,
    r.description,
    r.verification_status
FROM eligibility_rules AS r
JOIN programs AS p ON p.id = r.program_id
JOIN questions AS q ON q.id = r.question_id
WHERE p.name IN ('Kisan Credit Card (KCC)', 'Krishi Bhagya Yojane')
ORDER BY p.name, q.field_key;
