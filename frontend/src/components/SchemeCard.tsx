import type { ProgramListItem } from '../api/types'
import { getSchemeImage, SCHEME_SLUG_BY_NAME } from '../data/schemeImages'
import { useLanguageOrDefault } from '../i18n/languageContext'

import { Link } from './Link'

interface SchemeCardProps {
  program: ProgramListItem
}

function schemeHref(program: ProgramListItem): string {
  const slug = SCHEME_SLUG_BY_NAME[program.name]
  if (typeof slug === 'string') {
    return `/schemes/${slug}`
  }
  return `/schemes/${program.id}`
}

export function SchemeCard({ program }: SchemeCardProps) {
  const { dict } = useLanguageOrDefault()

  return (
    <article className="scheme-card card-3d card-3d--interactive">
      <img
        className="scheme-card__image"
        src={getSchemeImage(program.name)}
        alt=""
        width={300}
        height={400}
        loading="lazy"
      />
      <h3 className="scheme-card__name">{program.name}</h3>
      <Link to={schemeHref(program)} className="button scheme-card__explore">
        {dict.match.exploreMore}
      </Link>
    </article>
  )
}
