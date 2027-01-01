// Anonymous browser and tab-session IDs are stored locally. No personal details are sent.
type Identity = { browserId: string; visitId: string }
let volatileIdentity: Identity | undefined
const browserKey = 'barb-portfolio-browser-v1'
const sessionKey = 'barb-portfolio-visit-v1'

function identity(): Identity {
  if (!volatileIdentity) volatileIdentity = { browserId: crypto.randomUUID(), visitId: crypto.randomUUID() }
  try {
    const browserId = localStorage.getItem(browserKey) || volatileIdentity.browserId
    localStorage.setItem(browserKey, browserId)
    const visitId = sessionStorage.getItem(sessionKey) || volatileIdentity.visitId
    sessionStorage.setItem(sessionKey, visitId)
    volatileIdentity = { browserId, visitId }
  } catch { /* Storage disabled: use in-memory identity for this page only. */ }
  return volatileIdentity
}
let visitRequest: Promise<number | null> | undefined
async function send(kind: 'visit' | 'chat' | 'github' | 'linkedin') {
  try {
    const ids = identity()
    const res = await fetch('/api/visits', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...ids, kind, eventId: kind === 'visit' ? ids.visitId : crypto.randomUUID() }),
      keepalive: true,
    })
    if (!res.ok) return null
    const data = await res.json()
    return typeof data.total === 'number' ? data.total : null
  } catch { return null }
}
export function registerVisit() {
  if (!visitRequest) visitRequest = send('visit')
  return visitRequest
}
export async function trackInteraction(kind: 'chat' | 'github' | 'linkedin') {
  await registerVisit()
  return send(kind)
}
