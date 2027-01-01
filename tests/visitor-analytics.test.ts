import type { NextApiRequest, NextApiResponse } from 'next'
import { validEvent, recordEvent, configured, type EventPayload } from '../src/features/visitor-analytics/redis'
import handler from '../src/pages/api/visits'
const id = '550e8400-e29b-41d4-a716-446655440000'
const event: EventPayload = { kind:'visit', visitId:id, browserId:id, eventId:id }
const prior = { ...process.env }
function response() {
  const res = { setHeader: jest.fn(), status: jest.fn(), json: jest.fn() }
  res.status.mockReturnValue(res)
  res.json.mockReturnValue(res)
  return res
}
beforeEach(() => {
  process.env.UPSTASH_REDIS_REST_URL = 'https://unit-test.invalid'
  process.env.UPSTASH_REDIS_REST_TOKEN = 'test-secret'
})
afterEach(() => { process.env = { ...prior }; jest.restoreAllMocks() })
test('validates events; rejects unexpected kinds and malformed IDs', () => {
  expect(validEvent(event)).toBe(true)
  expect(validEvent({ ...event, kind:'delete' })).toBe(false)
  expect(validEvent({ ...event, visitId:'anything' })).toBe(false)
  expect(validEvent(null)).toBe(false)
})
test('atomic Redis command is server-side, reuses dedupe key and does not store chat text', async () => {
  const fetchMock = jest.spyOn(global, 'fetch').mockImplementation(async () => new Response(JSON.stringify({result:1})))
  expect(await recordEvent(event)).toBe(1)
  await recordEvent(event)
  const first = fetchMock.mock.calls[0][1]!
  const second = fetchMock.mock.calls[1][1]!
  const args = JSON.parse(first.body as string)
  expect(args[0]).toBe('EVAL')
  expect(args[1]).toContain("'NX'")
  expect(args[1]).toContain("'HINCRBY'")
  expect(args[1]).toContain("'PFADD'")
  expect(args.slice(2)).toEqual(JSON.parse(second.body as string).slice(2))
  expect(first.headers).toMatchObject({Authorization:'Bearer test-secret'})
})
test('missing Redis credentials return unavailable, never invented numbers', async () => {
  delete process.env.UPSTASH_REDIS_REST_URL; delete process.env.UPSTASH_REDIS_REST_TOKEN
  delete process.env.KV_REST_API_URL; delete process.env.KV_REST_API_TOKEN
  expect(configured()).toBe(false)
  const res = response()
  await handler({method:'GET',headers:{}} as NextApiRequest,res as unknown as NextApiResponse)
  expect(res.status).toHaveBeenCalledWith(503)
  expect(res.json).toHaveBeenCalledWith({error:'Analytics not configured'})
})
test('POST rejects invalid payload and cross-origin browser requests', async () => {
  const res = response()
  await handler({method:'POST',headers:{host:'example.com',origin:'https://elsewhere.com'},body:event} as unknown as NextApiRequest,res as unknown as NextApiResponse)
  expect(res.status).toHaveBeenCalledWith(403)
  await handler({method:'POST',headers:{},body:{kind:'bad'}} as NextApiRequest,res as unknown as NextApiResponse)
  expect(res.status).toHaveBeenCalledWith(400)
})
test('API reports real storage result and handles failure', async () => {
  const res = response()
  const spy = jest.spyOn(global,'fetch').mockResolvedValue(new Response(JSON.stringify({result:'7'})))
  await handler({method:'GET',headers:{}} as NextApiRequest,res as unknown as NextApiResponse)
  expect(res.json).toHaveBeenCalledWith({total:7})
  spy.mockRejectedValue(new Error('network unavailable'))
  await handler({method:'POST',headers:{},body:event} as NextApiRequest,res as unknown as NextApiResponse)
  expect(res.status).toHaveBeenCalledWith(503)
})
