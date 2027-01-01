// Server-only module. Never import this from a browser component.
export type AnalyticsEvent = 'visit' | 'chat' | 'github' | 'linkedin'
export const EVENTS: AnalyticsEvent[] = ['visit', 'chat', 'github', 'linkedin']
const prefix = 'barb-portfolio:v1'
const TOTAL = prefix + ':total'
const BROWSERS = prefix + ':browsers'
const TTL = 60 * 60 * 48

export function configured() {
  return Boolean((process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL) &&
    (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN))
}
export async function redis<T>(command: (string | number)[]): Promise<T> {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN
  if (!url || !token) throw new Error('Analytics is not configured')
  if (!url.startsWith('https://')) throw new Error('Redis must use HTTPS')
  const response = await fetch(url.replace(/\/$/, ''), {
    method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(command), cache: 'no-store', signal: AbortSignal.timeout(5000),
  })
  if (!response.ok) throw new Error('Analytics storage unavailable')
  const payload = await response.json() as { result: T; error?: string }
  if (payload.error) throw new Error('Analytics command failed')
  return payload.result
}
export const dateKey = (date = new Date()) => date.toISOString().slice(0, 10)
export function isId(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
}
export type EventPayload = { kind: AnalyticsEvent; visitId: string; browserId: string; eventId: string }
export function validEvent(value: unknown): value is EventPayload {
  if (!value || typeof value !== 'object') return false
  const v = value as EventPayload
  return EVENTS.includes(v.kind) && isId(v.visitId) && isId(v.browserId) && isId(v.eventId)
}
// Atomic dedupe, aggregation and per-visit interaction cap. No chat content is stored.
export const recordScript = `
local kind = ARGV[1]
if kind == 'visit' then
  if redis.call('SET', KEYS[1], '0', 'NX', 'EX', ARGV[3]) then
    redis.call('HINCRBY', KEYS[3], 'visit', 1)
    redis.call('HINCRBY', KEYS[4], 'visit', 1)
    redis.call('PFADD', KEYS[5], ARGV[2])
  end
else
  local count = redis.call('GET', KEYS[1])
  if count and tonumber(count) < 100 and redis.call('SET', KEYS[2], '1', 'NX', 'EX', ARGV[3]) then
    redis.call('INCR', KEYS[1])
    redis.call('HINCRBY', KEYS[3], kind, 1)
    redis.call('HINCRBY', KEYS[4], kind, 1)
  end
end
return tonumber(redis.call('HGET', KEYS[3], 'visit') or '0')
`
export async function recordEvent(event: EventPayload) {
  return redis<number>(['EVAL', recordScript, 5, prefix + ':visit:' + event.visitId,
    prefix + ':event:' + event.eventId, TOTAL, prefix + ':day:' + dateKey(),
    BROWSERS, event.kind, event.browserId, TTL])
}
export async function totalVisits() {
  return Number(await redis<string | null>(['HGET', TOTAL, 'visit']) || 0)
}
export type Daily = { date: string; visits: number; chats: number; github: number; linkedin: number }
export type Dashboard = { total: number; unique: number; chats: number; github: number; linkedin: number; days: Daily[] }
const fields = ['visit', 'chat', 'github', 'linkedin']
const nums = (values: (string | null)[]) => fields.map((_, i) => Number(values[i] || 0))
export async function dashboard(): Promise<Dashboard> {
  const dates = Array.from({ length: 30 }, (_, i) => dateKey(new Date(Date.now() - (29 - i) * 86400000)))
  const [totals, unique, ...history] = await Promise.all([
    redis<(string | null)[]>(['HMGET', TOTAL, ...fields]), redis<number>(['PFCOUNT', BROWSERS]),
    ...dates.map(d => redis<(string | null)[]>(['HMGET', prefix + ':day:' + d, ...fields])),
  ])
  const [total, chats, github, linkedin] = nums(totals)
  return { total, unique: Number(unique), chats, github, linkedin, days: dates.map((date, i) => {
    const [visits, chats, github, linkedin] = nums(history[i])
    return { date, visits, chats, github, linkedin }
  }) }
}
