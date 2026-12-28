import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { NearbyBanksResponse } from '../api/types'

import { BankFinder } from './BankFinder'

const CHECKLIST = ['Aadhaar card', 'PAN card'] as const

const SUCCESS_RESPONSE: NearbyBanksResponse = {
  scheme_slug: 'pm-vidyalaxmi',
  scheme_name: 'PM-Vidyalaxmi',
  radius_meters: 10000,
  branches: [
    {
      osm_type: 'node',
      osm_id: 101,
      bank_name: 'State Bank of India',
      branch_name: null,
      address: null,
      opening_hours: null,
      latitude: 28.634,
      longitude: 77.2167,
      distance_km: 0.28,
      osm_url: 'https://www.openstreetmap.org/node/101',
    },
    {
      osm_type: 'way',
      osm_id: 202,
      bank_name: 'Punjab National Bank',
      branch_name: 'Connaught Place',
      address: 'Block A, Connaught Place',
      opening_hours: 'Mo-Sa 10:00-17:00',
      latitude: 28.65,
      longitude: 77.23,
      distance_km: 2.3,
      osm_url: 'https://www.openstreetmap.org/way/202',
    },
  ],
  source: {
    label: 'PM-Vidyalaxmi portal bank list (Wayback Machine, 18 May 2025)',
    url: 'https://web.archive.org/web/20250518032815/https://pmvidyalaxmi.co.in/Index.aspx',
  },
  disclaimer:
    'Branches come from OpenStreetMap and may be incomplete or out of date. Being listed here does not confirm that a branch offers or will accept a PM-Vidyalaxmi application.',
}

const originalGeolocation = Object.getOwnPropertyDescriptor(
  navigator,
  'geolocation',
)

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: () => Promise.resolve(JSON.stringify(body)),
  } as Response
}

function stubFetch(
  handler: (url: string, init?: RequestInit) => Promise<Response>,
) {
  const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) =>
    handler(String(input), init),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function setGeolocation(value: unknown) {
  Object.defineProperty(navigator, 'geolocation', {
    configurable: true,
    value,
  })
}

function position(
  latitude = 28.6315,
  longitude = 77.2167,
): GeolocationPosition {
  return {
    coords: {
      latitude,
      longitude,
      accuracy: 10,
      altitude: null,
      altitudeAccuracy: null,
      heading: null,
      speed: null,
    },
    timestamp: 123,
  } as GeolocationPosition
}

function stubGeolocationSuccess(
  locatedAt: GeolocationPosition = position(),
) {
  const getCurrentPosition = vi.fn(
    (...args: Parameters<Geolocation['getCurrentPosition']>) => {
      const [success] = args
      success(locatedAt)
    },
  )
  setGeolocation({ getCurrentPosition })
  return getCurrentPosition
}

function renderFinder(checklist: readonly string[] = CHECKLIST) {
  return render(
    <BankFinder
      schemeSlug="pm-vidyalaxmi"
      schemeName="PM-Vidyalaxmi"
      checklist={checklist}
    />,
  )
}

afterEach(() => {
  if (originalGeolocation !== undefined) {
    Object.defineProperty(navigator, 'geolocation', originalGeolocation)
  } else {
    Reflect.deleteProperty(navigator, 'geolocation')
  }
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  window.localStorage.clear()
  window.sessionStorage.clear()
})

describe('BankFinder', () => {
  it('starts with an honest note and waits for the user to ask', () => {
    const getCurrentPosition = stubGeolocationSuccess()
    stubFetch(() => Promise.resolve(jsonResponse(SUCCESS_RESPONSE)))
    renderFinder()

    expect(
      screen.getByRole('heading', {
        level: 3,
        name: 'Find a participating bank branch near you',
      }),
    ).toBeVisible()
    expect(
      screen.getByText(/not saved or logged by JanSahay/),
    ).toBeVisible()
    expect(
      screen.getByRole('button', { name: 'Find a bank near you' }),
    ).toBeEnabled()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('heading', {
        name: 'Carry these documents when you visit',
      }),
    ).not.toBeInTheDocument()
    expect(getCurrentPosition).not.toHaveBeenCalled()
  })

  it('finds nearby branches and shows details, directions, checklist and attribution', async () => {
    const user = userEvent.setup()
    const getCurrentPosition = stubGeolocationSuccess()
    const fetchMock = stubFetch(() =>
      Promise.resolve(jsonResponse(SUCCESS_RESPONSE)),
    )
    renderFinder()

    await user.click(
      screen.getByRole('button', { name: 'Find a bank near you' }),
    )

    const sbiHeading = await screen.findByRole('heading', {
      level: 4,
      name: 'State Bank of India',
    })
    expect(getCurrentPosition).toHaveBeenCalledTimes(1)
    expect(getCurrentPosition.mock.calls[0]?.[2]).toMatchObject({
      enableHighAccuracy: false,
      timeout: 10000,
      maximumAge: 300000,
    })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0]
    expect(String(url)).toMatch(/\/banks\/nearby$/)
    expect(String(url)).not.toContain('?')
    expect(init).toMatchObject({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        scheme_slug: 'pm-vidyalaxmi',
        latitude: 28.6315,
        longitude: 77.2167,
      }),
    })

    expect(
      screen.getByText(
        'Nearest participating bank branches in OpenStreetMap within 10 km. Distance is measured in a straight line.',
      ),
    ).toBeVisible()

    const sbiCard = sbiHeading.closest('li')
    expect(sbiCard).not.toBeNull()
    expect(within(sbiCard as HTMLElement).getByText('280 m away'))
      .toBeVisible()
    expect(
      within(sbiCard as HTMLElement).queryByText(/Hours/),
    ).not.toBeInTheDocument()

    const googleLink = within(sbiCard as HTMLElement).getByRole('link', {
      name: 'Directions to State Bank of India on Google Maps',
    })
    expect(googleLink).toHaveAttribute(
      'href',
      'https://www.google.com/maps/dir/?api=1&origin=28.6315%2C77.2167&destination=28.634%2C77.2167',
    )
    const osmLink = within(sbiCard as HTMLElement).getByRole('link', {
      name: 'Directions to State Bank of India on OpenStreetMap',
    })
    expect(osmLink).toHaveAttribute(
      'href',
      'https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=28.6315%2C77.2167%3B28.634%2C77.2167',
    )
    for (const link of [googleLink, osmLink]) {
      expect(link).toHaveAttribute('target', '_blank')
      expect(link.getAttribute('rel')).toContain('noopener')
      expect(link.getAttribute('rel')).toContain('noreferrer')
    }

    const pnbHeading = screen.getByRole('heading', {
      level: 4,
      name: 'Punjab National Bank',
    })
    const pnbCard = pnbHeading.closest('li')
    expect(pnbCard).not.toBeNull()
    const pnb = within(pnbCard as HTMLElement)
    expect(pnb.getByText('2.3 km away')).toBeVisible()
    expect(pnb.getByText('Connaught Place')).toBeVisible()
    expect(pnb.getByText('Block A, Connaught Place')).toBeVisible()
    expect(
      pnb.getByText(
        'Hours (from OpenStreetMap): Mo-Sa 10:00-17:00',
      ),
    ).toBeVisible()
    expect(
      pnb.getByRole('link', {
        name: 'Directions to Punjab National Bank, Connaught Place on Google Maps',
      }),
    ).toHaveAttribute(
      'href',
      'https://www.google.com/maps/dir/?api=1&origin=28.6315%2C77.2167&destination=28.65%2C77.23',
    )
    expect(
      pnb.getByRole('link', {
        name: 'Directions to Punjab National Bank, Connaught Place on OpenStreetMap',
      }),
    ).toBeVisible()

    const checklistHeading = screen.getByRole('heading', {
      level: 4,
      name: 'Carry these documents when you visit',
    })
    const checklist = checklistHeading.closest('div')
    expect(checklist).not.toBeNull()
    expect(within(checklist as HTMLElement).getByText('Aadhaar card'))
      .toBeVisible()
    expect(within(checklist as HTMLElement).getByText('PAN card'))
      .toBeVisible()

    const sourceLink = screen.getByRole('link', {
      name: 'PM-Vidyalaxmi portal bank list (Wayback Machine, 18 May 2025)',
    })
    expect(sourceLink).toHaveAttribute(
      'href',
      'https://web.archive.org/web/20250518032815/https://pmvidyalaxmi.co.in/Index.aspx',
    )
    expect(sourceLink).toHaveAttribute('target', '_blank')
    expect(screen.getByText(SUCCESS_RESPONSE.disclaimer)).toBeVisible()
    const osmAttribution = screen.getByRole('link', {
      name: 'OpenStreetMap contributors',
    })
    expect(osmAttribution).toHaveAttribute(
      'href',
      'https://www.openstreetmap.org/copyright',
    )
    expect(osmAttribution.closest('p')?.textContent).toContain('Map data ©')
    expect(
      screen.getByRole('button', { name: 'Find a bank near you' }),
    ).toBeEnabled()
    expect(window.localStorage.length).toBe(0)
    expect(window.sessionStorage.length).toBe(0)
  })

  it('shows locating and searching status while waiting for location and network', async () => {
    const user = userEvent.setup()
    let successCallback: PositionCallback | null = null
    const getCurrentPosition = vi.fn((success: PositionCallback) => {
      successCallback = success
    })
    setGeolocation({ getCurrentPosition })
    let resolveFetch: ((response: Response) => void) | null = null
    const fetchMock = stubFetch(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve
        }),
    )
    renderFinder()

    const button = screen.getByRole('button', {
      name: 'Find a bank near you',
    })
    await user.click(button)

    expect(button).toBeDisabled()
    expect(screen.getByRole('status')).toHaveTextContent(
      'Getting your location…',
    )
    expect(fetchMock).not.toHaveBeenCalled()

    act(() => {
      successCallback?.(position())
    })

    expect(screen.getByRole('status')).toHaveTextContent(
      'Searching OpenStreetMap for nearby branches…',
    )
    expect(button).toBeDisabled()
    expect(fetchMock).toHaveBeenCalledTimes(1)

    await act(async () => {
      resolveFetch?.(jsonResponse(SUCCESS_RESPONSE))
    })

    expect(
      await screen.findByRole('heading', {
        level: 4,
        name: 'State Bank of India',
      }),
    ).toBeVisible()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(button).toBeEnabled()
  })

  it('shows an empty state when no official bank branch is in range', async () => {
    const user = userEvent.setup()
    stubGeolocationSuccess()
    stubFetch(() =>
      Promise.resolve(
        jsonResponse({ ...SUCCESS_RESPONSE, branches: [] }),
      ),
    )
    renderFinder()

    await user.click(
      screen.getByRole('button', { name: 'Find a bank near you' }),
    )

    expect(
      await screen.findByText(
        'No branches of participating banks were found in OpenStreetMap within 10 km of your location. Try again from a different place or check the official bank list.',
      ),
    ).toBeVisible()
    expect(
      screen.queryByRole('link', { name: /Directions to/ }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('heading', {
        name: 'Carry these documents when you visit',
      }),
    ).toBeVisible()
    expect(screen.getByText(SUCCESS_RESPONSE.disclaimer)).toBeVisible()
  })

  it('explains a blocked location permission without calling the API', async () => {
    const user = userEvent.setup()
    const fetchMock = stubFetch(() =>
      Promise.resolve(jsonResponse(SUCCESS_RESPONSE)),
    )
    const getCurrentPosition = vi.fn(
      (
        _success: PositionCallback,
        error?: PositionErrorCallback | null,
      ) => {
        error?.({
          code: 1,
          message: 'User denied geolocation',
        } as GeolocationPositionError)
      },
    )
    setGeolocation({ getCurrentPosition })
    renderFinder()

    await user.click(
      screen.getByRole('button', { name: 'Find a bank near you' }),
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Location permission was blocked. Allow location access in your browser, then try again.',
    )
    expect(fetchMock).not.toHaveBeenCalled()
    expect(
      screen.getByRole('button', { name: 'Find a bank near you' }),
    ).toBeEnabled()
  })

  it.each([
    [2, 'Your location could not be determined. Check that location services are on, then try again.'],
    [3, 'Finding your location took too long. Please try again.'],
  ])(
    'explains geolocation error code %i',
    async (code, expectedMessage) => {
      const user = userEvent.setup()
      stubGeolocationError(code)
      stubFetch(() => Promise.resolve(jsonResponse(SUCCESS_RESPONSE)))
      renderFinder()

      await user.click(
        screen.getByRole('button', { name: 'Find a bank near you' }),
      )

      expect(await screen.findByRole('alert')).toHaveTextContent(
        expectedMessage,
      )
    },
  )

  it('explains when the browser has no geolocation support', async () => {
    const user = userEvent.setup()
    setGeolocation(undefined)
    const fetchMock = stubFetch(() =>
      Promise.resolve(jsonResponse(SUCCESS_RESPONSE)),
    )
    renderFinder()

    await user.click(
      screen.getByRole('button', { name: 'Find a bank near you' }),
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This browser cannot share your location. Check the official bank list instead.',
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('shows the server error when the branch lookup fails', async () => {
    const user = userEvent.setup()
    stubGeolocationSuccess()
    stubFetch(() =>
      Promise.resolve(
        jsonResponse(
          {
            error: {
              code: 'bank_lookup_unavailable',
              message:
                'Could not look up nearby branches right now. Please try again.',
              fields: {},
            },
          },
          503,
        ),
      ),
    )
    renderFinder()

    await user.click(
      screen.getByRole('button', { name: 'Find a bank near you' }),
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not look up nearby branches right now. Please try again.',
    )
    expect(
      screen.queryByRole('heading', {
        level: 4,
        name: 'State Bank of India',
      }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Find a bank near you' }),
    ).toBeEnabled()
  })

  it('shows a network error when the backend cannot be reached', async () => {
    const user = userEvent.setup()
    stubGeolocationSuccess()
    stubFetch(() => Promise.reject(new TypeError('Failed to fetch')))
    renderFinder()

    await user.click(
      screen.getByRole('button', { name: 'Find a bank near you' }),
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not reach the server. Check that the backend is running.',
    )
  })
})

function stubGeolocationError(code: number) {
  const getCurrentPosition = vi.fn(
    (
      _success: PositionCallback,
      error?: PositionErrorCallback | null,
    ) => {
      error?.({
        code,
        message: 'Geolocation failed',
      } as GeolocationPositionError)
    },
  )
  setGeolocation({ getCurrentPosition })
  return getCurrentPosition
}
