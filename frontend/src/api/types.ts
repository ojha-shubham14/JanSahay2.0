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
