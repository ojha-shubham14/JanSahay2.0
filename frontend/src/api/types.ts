/**
 * Types mirroring the read-only backend schemas, so the UI never guesses
 * a field name. Sources:
 *   backend/app/schemas/category_group.py
 *   backend/app/schemas/program.py
 */

export interface CategoryRef {
  id: number
  code: string
  name: string
}

export interface CategoryGroupRef {
  id: number
  code: string
  name: string
}

export interface CategoryGroup extends CategoryGroupRef {
  display_order: number
  categories: CategoryRef[]
}

export interface ProgramListItem {
  id: number
  name: string
  abbreviation: string | null
  category: CategoryRef
  group: CategoryGroupRef | null
  govt_level: string
  state_code: string | null
  primary_type: string
  status: string
  operational_status: string
  summary: string | null
  amount_min: number | null
  amount_max: number | null
  last_verified_on: string | null
}

export interface ProgramListResponse {
  items: ProgramListItem[]
  total: number
  limit: number
  offset: number
}

export interface BenefitVariant {
  id: number
  label: string
  conditions_json: Record<string, unknown> | null
  amount_text: string | null
}

export interface ProgramSource {
  id: number
  source_level: string
  title: string
  url: string
  section: string | null
  date_accessed: string
}

export interface EligibilityRule {
  id: number
  question_id: number
  operator: string
  value_json: unknown
  is_mandatory: boolean
  is_exclusion: boolean
  applies_when_json: unknown
  description: string
  source_section: string | null
  verification_status: string
}

export interface ProgramDetail extends ProgramListItem {
  purpose: string | null
  benefit_text: string | null
  interest_text: string | null
  tenure_text: string | null
  implementing_authority: string | null
  application_window_text: string | null
  scheme_version: string | null
  created_at: string
  updated_at: string
  benefit_variants: BenefitVariant[]
  sources: ProgramSource[]
  eligibility_rules: EligibilityRule[]
}

/**
 * Matching types mirroring backend/app/schemas/question.py and
 * backend/app/schemas/match.py.
 */

export type AnswerType =
  | 'number'
  | 'text'
  | 'boolean'
  | 'single_choice'
  | 'multi_choice'

export interface QuestionOption {
  value: string
  label: string
}

export interface Question {
  id: number
  category_id: number | null
  field_key: string
  label: string
  why_we_ask: string | null
  answer_type: AnswerType
  options_json: QuestionOption[] | null
  display_order: number
  help_text: string | null
  depends_on_key: string | null
  depends_on_value: string | null
}

export type MatchOutcome = 'matches' | 'does_not_match' | 'unknown'

export type RuleStatus =
  | 'satisfied'
  | 'not_satisfied'
  | 'needs_verification'
  | 'not_applicable'
  | 'excluded'
  | 'clear'

export interface MatchRequest {
  answers: Record<string, unknown>
}

export interface RuleResult {
  rule_id: number
  question_code: string
  description: string
  status: string
  is_mandatory: boolean
  is_exclusion: boolean
}

export interface MatchResult {
  program_id: number
  program_name: string
  program_status: string
  outcome: MatchOutcome
  outcome_label: string
  category: CategoryRef
  reason: string
  rules_checked: number
  rule_results: RuleResult[]
  unanswered_question_codes: string[]
}

export interface MatchResponse {
  disclaimer: string
  results: MatchResult[]
}

/**
 * Nearby bank branch types mirroring backend/app/schemas/bank.py.
 */

export type OsmElementType = 'node' | 'way' | 'relation'

export interface BankBranch {
  osm_type: OsmElementType
  osm_id: number
  bank_name: string
  branch_name: string | null
  address: string | null
  opening_hours: string | null
  latitude: number
  longitude: number
  distance_km: number
  osm_url: string
}

export interface BankListSource {
  label: string
  url: string
}

export interface NearbyBanksResponse {
  scheme_slug: string
  scheme_name: string
  radius_meters: number
  branches: BankBranch[]
  source: BankListSource
  disclaimer: string
}
