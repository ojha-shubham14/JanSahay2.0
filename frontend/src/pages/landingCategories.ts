/** The categories offered on the landing page, in screen order. */
export const CATEGORY_CODES = ['education', 'agriculture', 'business'] as const

export type CategoryCode = (typeof CATEGORY_CODES)[number]

export function isCategoryCode(value: string): value is CategoryCode {
  return (CATEGORY_CODES as readonly string[]).includes(value)
}

/**
 * Display a category name in the chosen language. Known codes use the
 * translated landing labels; an unknown future code falls back to the API's
 * English name so the UI never invents a category.
 */
export function categoryLabel(
  code: string,
  apiName: string,
  labels: Record<CategoryCode, string>,
): string {
  return isCategoryCode(code) ? labels[code] : apiName
}
