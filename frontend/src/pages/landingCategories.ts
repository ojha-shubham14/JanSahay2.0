/** The categories offered on the landing page, in screen order. */
export const CATEGORY_CODES = ['education', 'agriculture', 'business'] as const

export type CategoryCode = (typeof CATEGORY_CODES)[number]
