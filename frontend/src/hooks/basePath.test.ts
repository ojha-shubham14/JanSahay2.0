import { describe, expect, it } from 'vitest'

import { normalizeBaseUrl, splitTarget, stripBase, withBase } from './basePath'

describe('base path helpers', () => {
  it('normalizes bases to one leading and trailing slash', () => {
    expect(normalizeBaseUrl('/')).toBe('/')
    expect(normalizeBaseUrl('')).toBe('/')
    expect(normalizeBaseUrl('/JanSahay2.0/')).toBe('/JanSahay2.0/')
    expect(normalizeBaseUrl('/JanSahay2.0')).toBe('/JanSahay2.0/')
    expect(normalizeBaseUrl('JanSahay2.0/')).toBe('/JanSahay2.0/')
  })

  it('prefixes internal routes with the deployment base and keeps query and hash', () => {
    expect(withBase('/', '/JanSahay2.0/')).toBe('/JanSahay2.0/')
    expect(withBase('/schemes', '/JanSahay2.0/')).toBe(
      '/JanSahay2.0/schemes',
    )
    expect(withBase('/schemes/pm-kisan?tab=rules#top', '/JanSahay2.0/')).toBe(
      '/JanSahay2.0/schemes/pm-kisan?tab=rules#top',
    )
    expect(withBase('/#faqs', '/JanSahay2.0/')).toBe('/JanSahay2.0/#faqs')
    expect(withBase('/schemes', '/JanSahay2.0/')).toBe(
      withBase('/schemes', '/JanSahay2.0/'),
    )
  })

  it('leaves dev routes unchanged when the base is the root', () => {
    expect(withBase('/', '/')).toBe('/')
    expect(withBase('/schemes', '/')).toBe('/schemes')
    expect(withBase('/#faqs', '/')).toBe('/#faqs')
  })

  it('never rewrites external links', () => {
    expect(withBase('mailto:janSahay@gmail.com', '/JanSahay2.0/')).toBe(
      'mailto:janSahay@gmail.com',
    )
    expect(withBase('https://example.org/x', '/JanSahay2.0/')).toBe(
      'https://example.org/x',
    )
    expect(withBase('//cdn.example.org/a', '/JanSahay2.0/')).toBe(
      '//cdn.example.org/a',
    )
  })

  it('strips the deployment base from browser pathnames', () => {
    expect(stripBase('/JanSahay2.0/', '/JanSahay2.0/')).toBe('/')
    expect(stripBase('/JanSahay2.0', '/JanSahay2.0/')).toBe('/')
    expect(stripBase('/JanSahay2.0/schemes', '/JanSahay2.0/')).toBe('/schemes')
    expect(stripBase('/JanSahay2.0/schemes/pm-kisan', '/JanSahay2.0/')).toBe(
      '/schemes/pm-kisan',
    )
    expect(stripBase('/JanSahay2.00/schemes', '/JanSahay2.0/')).toBe(
      '/JanSahay2.00/schemes',
    )
  })

  it('leaves dev pathnames unchanged when the base is the root', () => {
    expect(stripBase('/', '/')).toBe('/')
    expect(stripBase('/schemes', '/')).toBe('/schemes')
  })

  it('splits a target into path, query and hash', () => {
    expect(splitTarget('/#faqs')).toEqual({
      pathname: '/',
      search: '',
      hash: '#faqs',
    })
    expect(splitTarget('/schemes?group=student#list')).toEqual({
      pathname: '/schemes',
      search: '?group=student',
      hash: '#list',
    })
    expect(splitTarget('/contact')).toEqual({
      pathname: '/contact',
      search: '',
      hash: '',
    })
  })
})
