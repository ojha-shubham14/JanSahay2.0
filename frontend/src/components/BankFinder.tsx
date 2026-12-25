import { useEffect, useId, useRef, useState } from 'react'

import {
  isAbortError,
  postNearbyBanks,
  toErrorMessage,
} from '../api/client'
import type { BankBranch, NearbyBanksResponse } from '../api/types'

interface BankFinderProps {
  schemeSlug: string
  schemeName: string
  checklist: readonly string[]
}

interface Origin {
  latitude: number
  longitude: number
}

type FinderState =
  | { status: 'idle' }
  | { status: 'locating' }
  | { status: 'searching' }
  | { status: 'error'; message: string }
  | {
      status: 'success'
      origin: Origin
      response: NearbyBanksResponse
    }

const GEOLOCATION_OPTIONS: PositionOptions = {
  enableHighAccuracy: false,
  timeout: 10000,
  maximumAge: 300000,
}

const PERMISSION_DENIED = 1
const POSITION_UNAVAILABLE = 2
const TIMEOUT = 3

function geolocationErrorMessage(error: GeolocationPositionError): string {
  switch (error.code) {
    case PERMISSION_DENIED:
      return 'Location permission was blocked. Allow location access in your browser, then try again.'
    case POSITION_UNAVAILABLE:
      return 'Your location could not be determined. Check that location services are on, then try again.'
    case TIMEOUT:
      return 'Finding your location took too long. Please try again.'
    default:
      return 'Your location could not be determined. Please try again.'
  }
}

function formatDistance(distanceKm: number): string {
  if (distanceKm < 1) {
    return `${Math.max(0, Math.round(distanceKm * 1000))} m`
  }
  return `${Number(distanceKm.toFixed(1))} km`
}

function formatRadius(radiusMeters: number): string {
  if (radiusMeters < 1000) {
    return `${radiusMeters} m`
  }
  return `${Number((radiusMeters / 1000).toFixed(1))} km`
}

function destinationLabel(branch: BankBranch): string {
  if (branch.branch_name !== null) {
    return `${branch.bank_name}, ${branch.branch_name}`
  }
  return branch.bank_name
}

function googleMapsDirectionsUrl(
  origin: Origin,
  branch: BankBranch,
): string {
  const originParam = `${origin.latitude},${origin.longitude}`
  const destinationParam = `${branch.latitude},${branch.longitude}`
  return (
    'https://www.google.com/maps/dir/?api=1' +
    `&origin=${encodeURIComponent(originParam)}` +
    `&destination=${encodeURIComponent(destinationParam)}`
  )
}

function openStreetMapDirectionsUrl(
  origin: Origin,
  branch: BankBranch,
): string {
  const route = `${origin.latitude},${origin.longitude};${branch.latitude},${branch.longitude}`
  return (
    'https://www.openstreetmap.org/directions' +
    `?engine=fossgis_osrm_car&route=${encodeURIComponent(route)}`
  )
}

/**
 * Find branches of banks on a scheme's official list near the user.
 *
 * Coordinates live only in component state and the POST body for the current
 * lookup. Nothing is saved in browser storage or sent as a query parameter.
 */
export function BankFinder({
  schemeSlug,
  schemeName,
  checklist,
}: BankFinderProps) {
  const headingId = useId()
  const checklistId = useId()
  const [state, setState] = useState<FinderState>({ status: 'idle' })
  const requestSequence = useRef(0)
  const activeRequest = useRef<AbortController | null>(null)

  useEffect(() => {
    return () => {
      requestSequence.current += 1
      activeRequest.current?.abort()
    }
  }, [])

  const busy = state.status === 'locating' || state.status === 'searching'

  function handleFind() {
    if (busy) {
      return
    }
    const geolocation: Geolocation | undefined = navigator.geolocation
    if (geolocation === undefined) {
      setState({
        status: 'error',
        message:
          'This browser cannot share your location. Check the official bank list instead.',
      })
      return
    }

    requestSequence.current += 1
    const sequence = requestSequence.current
    activeRequest.current?.abort()
    activeRequest.current = null
    setState({ status: 'locating' })

    geolocation.getCurrentPosition(
      (position) => {
        if (requestSequence.current !== sequence) {
          return
        }
        const origin: Origin = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }
        if (
          !Number.isFinite(origin.latitude) ||
          !Number.isFinite(origin.longitude)
        ) {
          setState({
            status: 'error',
            message:
              'Your location could not be determined. Please try again.',
          })
          return
        }

        const controller = new AbortController()
        activeRequest.current = controller
        setState({ status: 'searching' })
        void postNearbyBanks(
          schemeSlug,
          origin.latitude,
          origin.longitude,
          { signal: controller.signal },
        )
          .then((response) => {
            if (requestSequence.current !== sequence) {
              return
            }
            setState({ status: 'success', origin, response })
          })
          .catch((error: unknown) => {
            if (
              requestSequence.current !== sequence ||
              isAbortError(error)
            ) {
              return
            }
            setState({ status: 'error', message: toErrorMessage(error) })
          })
      },
      (error) => {
        if (requestSequence.current !== sequence) {
          return
        }
        setState({
          status: 'error',
          message: geolocationErrorMessage(error),
        })
      },
      GEOLOCATION_OPTIONS,
    )
  }

  const statusMessage =
    state.status === 'locating'
      ? 'Getting your location…'
      : state.status === 'searching'
        ? 'Searching OpenStreetMap for nearby branches…'
        : null

  return (
    <section className="bank-finder" aria-labelledby={headingId}>
      <div className="bank-finder__intro">
        <h3 id={headingId} className="bank-finder__heading">
          Find a participating bank branch near you
        </h3>
        <p className="bank-finder__note">
          Uses your current location to search OpenStreetMap for branches of
          banks on the official {schemeName} list. Your coordinates are sent to
          OpenStreetMap&apos;s Overpass service for this search and are not
          saved or logged by JanSahay.
        </p>
        <button
          type="button"
          className="button bank-finder__button"
          onClick={handleFind}
          disabled={busy}
        >
          Find a bank near you
        </button>
        {statusMessage !== null && (
          <p role="status" className="bank-finder__status">
            {statusMessage}
          </p>
        )}
        {state.status === 'error' && (
          <div role="alert" className="bank-finder__error">
            <p>{state.message}</p>
          </div>
        )}
      </div>

      {state.status === 'success' && (
        <div className="bank-finder__results">
          <p className="bank-finder__summary">
            {state.response.branches.length === 0
              ? `No branches of participating banks were found in OpenStreetMap within ${formatRadius(state.response.radius_meters)} of your location. Try again from a different place or check the official bank list.`
              : `Nearest participating bank branches in OpenStreetMap within ${formatRadius(state.response.radius_meters)}. Distance is measured in a straight line.`}
          </p>

          {state.response.branches.length > 0 && (
            <ol className="bank-finder__list">
              {state.response.branches.map((branch) => {
                const destination = destinationLabel(branch)
                return (
                  <li
                    key={`${branch.osm_type}-${branch.osm_id}`}
                    className="bank-finder__branch"
                  >
                    <div className="bank-finder__branch-head">
                      <h4 className="bank-finder__bank-name">
                        {branch.bank_name}
                      </h4>
                      <span className="bank-finder__distance">
                        {formatDistance(branch.distance_km)} away
                      </span>
                    </div>
                    {branch.branch_name !== null && (
                      <p className="bank-finder__branch-name">
                        {branch.branch_name}
                      </p>
                    )}
                    {branch.address !== null && (
                      <p className="bank-finder__detail">{branch.address}</p>
                    )}
                    {branch.opening_hours !== null && (
                      <p className="bank-finder__detail">
                        Hours (from OpenStreetMap): {branch.opening_hours}
                      </p>
                    )}
                    <div className="bank-finder__actions">
                      <a
                        className="button bank-finder__action"
                        href={googleMapsDirectionsUrl(state.origin, branch)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Directions to ${destination} on Google Maps`}
                      >
                        Google Maps directions
                      </a>
                      <a
                        className="button bank-finder__action"
                        href={openStreetMapDirectionsUrl(
                          state.origin,
                          branch,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Directions to ${destination} on OpenStreetMap`}
                      >
                        OpenStreetMap directions
                      </a>
                    </div>
                  </li>
                )
              })}
            </ol>
          )}

          {checklist.length > 0 && (
            <div className="bank-finder__checklist">
              <h4 id={checklistId}>
                Carry these documents when you visit
              </h4>
              <ul
                className="bank-finder__documents"
                aria-labelledby={checklistId}
              >
                {checklist.map((item, index) => (
                  <li key={`${index}-${item}`}>{item}</li>
                ))}
              </ul>
              <p className="bank-finder__note">
                Requirements can vary by bank. Confirm with the branch before
                you go.
              </p>
            </div>
          )}

          <div className="bank-finder__footnotes">
            <p className="bank-finder__source">
              Official bank list:{' '}
              <a
                href={state.response.source.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {state.response.source.label}
              </a>
            </p>
            <p className="bank-finder__note">
              {state.response.disclaimer}
            </p>
            <p className="bank-finder__attribution">
              Map data ©{' '}
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noopener noreferrer"
              >
                OpenStreetMap contributors
              </a>
            </p>
          </div>
        </div>
      )}
    </section>
  )
}
