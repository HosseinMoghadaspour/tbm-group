import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  didarCustomerCode,
  findDidarPerson,
  upsertDidarDeal,
  upsertDidarPerson,
} from '@/lib/integrations/didar'

const person = {
  Id: 'person-1',
  DisplayName: 'Ali Test',
  CustomerCode: 'TBM-123',
  MobilePhone: '09121234567',
  OwnerId: 'owner-1',
  IsDeleted: false,
  VisibilityType: 'All',
}

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

const bodyOf = (init?: RequestInit) => {
  if (!init?.body || typeof init.body !== 'string') return {}
  return JSON.parse(init.body) as Record<string, unknown>
}

type Handler = (url: URL, init?: RequestInit) => Response | Promise<Response>

const installFetch = (handler: Handler) => {
  const mock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input))
    return handler(url, init)
  })
  vi.stubGlobal('fetch', mock)
  return mock
}

beforeEach(() => {
  process.env.DIDAR_API_KEY = 'test-key'
  process.env.DIDAR_BASE_URL = 'https://didar.test'
  process.env.DIDAR_OWNER_ID = 'owner-1'
  process.env.DIDAR_PIPELINE_ID = 'pipeline-1'
  process.env.DIDAR_PIPELINE_STAGE_ID = 'stage-1'
  process.env.DIDAR_VISIBILITY_TYPE = 'All'
  vi.unstubAllGlobals()
})

describe('Didar deduplication', () => {
  it('builds the stable TBM customer code from the lead id', () => {
    expect(didarCustomerCode({ id: 123 })).toBe('TBM-123')
    expect(didarCustomerCode({ id: 'abc' })).toBe('TBM-abc')
  })

  it('updates an existing person found by customer code instead of creating one', async () => {
    const saveCalls: Record<string, unknown>[] = []
    installFetch((url, init) => {
      if (url.pathname === '/api/contact/PersonSearch') {
        const body = bodyOf(init) as { Criteria?: { CustomerCode?: string } }
        return jsonResponse({
          Response: {
            TotalCount: body.Criteria?.CustomerCode === 'TBM-123' ? 1 : 0,
            List: body.Criteria?.CustomerCode === 'TBM-123' ? [person] : [],
          },
        })
      }
      if (url.pathname === '/api/contact/save') {
        saveCalls.push(bodyOf(init))
        return jsonResponse({ Response: person })
      }
      return jsonResponse({}, 404)
    })

    const result = await upsertDidarPerson(
      { id: 123, name: 'Ali Test', phone: '09121234567' },
      'owner-1',
    )

    expect(result.created).toBe(false)
    expect(result.matchedBy).toBe('customerCode')
    expect(saveCalls).toHaveLength(1)
    expect((saveCalls[0].Contact as Record<string, unknown>).Id).toBe('person-1')
  })

  it('creates once when no person matches', async () => {
    const saveCalls: Record<string, unknown>[] = []
    installFetch((url, init) => {
      if (url.pathname === '/api/contact/PersonSearch') {
        return jsonResponse({ Response: { TotalCount: 0, List: [] } })
      }
      if (url.pathname === '/api/contact/getbyphonenumber') {
        return jsonResponse({ Response: [] })
      }
      if (url.pathname === '/api/contact/save') {
        saveCalls.push(bodyOf(init))
        return jsonResponse({ Response: { ...person, Id: 'person-new' } })
      }
      return jsonResponse({}, 404)
    })

    const result = await upsertDidarPerson(
      { id: 124, name: 'New Lead', phone: '09120000000' },
      'owner-1',
    )

    expect(result.created).toBe(true)
    expect(saveCalls).toHaveLength(1)
    expect((saveCalls[0].Contact as Record<string, unknown>).Id).toBeUndefined()
    expect((saveCalls[0].Contact as Record<string, unknown>).CustomerCode).toBe('TBM-124')
  })

  it('re-searches and updates when Didar rejects the first create as duplicate', async () => {
    let codeSearches = 0
    const saveCalls: Record<string, unknown>[] = []
    installFetch((url, init) => {
      if (url.pathname === '/api/contact/PersonSearch') {
        const body = bodyOf(init) as { Criteria?: { CustomerCode?: string } }
        if (body.Criteria?.CustomerCode) {
          codeSearches += 1
          // First search (before create) finds nothing; the retry after the
          // duplicate error finds the record created by the other request.
          return jsonResponse({
            Response: {
              TotalCount: codeSearches === 1 ? 0 : 1,
              List: codeSearches === 1 ? [] : [person],
            },
          })
        }
        return jsonResponse({ Response: { TotalCount: 0, List: [] } })
      }
      if (url.pathname === '/api/contact/getbyphonenumber') {
        return jsonResponse({ Response: [] })
      }
      if (url.pathname === '/api/contact/save') {
        saveCalls.push(bodyOf(init))
        if (saveCalls.length === 1) {
          return jsonResponse({ Error: { Message: 'MobilePhone is duplicate.' } }, 422)
        }
        return jsonResponse({ Response: person })
      }
      return jsonResponse({}, 404)
    })

    const result = await upsertDidarPerson(
      { id: 123, name: 'Ali Test', phone: '09121234567' },
      'owner-1',
    )

    expect(result.created).toBe(false)
    expect(saveCalls).toHaveLength(2)
    expect((saveCalls[1].Contact as Record<string, unknown>).Id).toBe('person-1')
  })

  it('finds a person by phone variants before creating', async () => {
    const searchBodies: Record<string, unknown>[] = []
    installFetch((url, init) => {
      if (url.pathname === '/api/contact/PersonSearch') {
        const body = bodyOf(init) as Record<string, unknown>
        searchBodies.push(body)
        return jsonResponse({ Response: { TotalCount: 0, List: [] } })
      }
      if (url.pathname === '/api/contact/getbyphonenumber') {
        return jsonResponse({ Response: [{ Id: 'person-phone', PhoneNumber: '09121234567' }] })
      }
      if (url.pathname === '/api/contact/GetContactDetail') {
        return jsonResponse({ Response: { ...person, Id: 'person-phone' } })
      }
      return jsonResponse({}, 404)
    })

    const match = await findDidarPerson({ id: 999, name: 'Phone Match', phone: '+98 912 123 4567' })

    expect(match?.person.Id).toBe('person-phone')
    expect(match?.matchedBy).toBe('mobile')
    expect(searchBodies.length).toBeGreaterThanOrEqual(1)
  })

  it('updates an existing TBM deal instead of creating a second one', async () => {
    const saveCalls: Record<string, unknown>[] = []
    installFetch((url, init) => {
      if (url.pathname === '/api/deal/search_v2') {
        return jsonResponse({
          Response: {
            List: [
              {
                Id: 'deal-1',
                Title: 'TBM-123 - Ali Test - مشاوره',
                Status: 'Pending',
                PersonId: 'person-1',
              },
            ],
          },
        })
      }
      if (url.pathname === '/api/deal/save_v2') {
        saveCalls.push(bodyOf(init))
        return jsonResponse({ Response: { Id: 'deal-1' } })
      }
      return jsonResponse({}, 404)
    })

    const result = await upsertDidarDeal(
      { id: 123, name: 'Ali Test', phone: '09121234567', requestType: 'مشاوره' },
      'person-1',
      'owner-1',
    )

    expect(result.skipped).toBe(false)
    if (!result.skipped) {
      expect(result.created).toBe(false)
    }
    expect(saveCalls).toHaveLength(1)
    expect((saveCalls[0].Deal as Record<string, unknown>).Id).toBe('deal-1')
  })

  it('does not create a new deal when the person already has another open deal', async () => {
    let dealSaves = 0
    installFetch((url) => {
      if (url.pathname === '/api/deal/search_v2') {
        return jsonResponse({
          Response: {
            List: [
              {
                Id: 'deal-existing',
                Title: 'معامله دستی تیم فروش',
                Status: 'Pending',
                PersonId: 'person-1',
              },
            ],
          },
        })
      }
      if (url.pathname === '/api/deal/save_v2') {
        dealSaves += 1
        return jsonResponse({ Response: { Id: 'deal-new' } })
      }
      return jsonResponse({}, 404)
    })

    const result = await upsertDidarDeal(
      { id: 123, name: 'Ali Test', phone: '09121234567' },
      'person-1',
      'owner-1',
    )

    expect(result.skipped).toBe(true)
    if (result.skipped) {
      expect(result.dealId).toBe('deal-existing')
    }
    expect(dealSaves).toBe(0)
  })
})
