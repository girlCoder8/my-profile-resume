import type { GetServerSideProps } from 'next'
import { timingSafeEqual, createHash } from 'node:crypto'
import { Container, Title, Text, Paper, SimpleGrid, Stack, Button, Table, Group } from '@mantine/core'
import Head from 'next/head'
import Link from 'next/link'
import { configured, dashboard, type Dashboard } from '../features/visitor-analytics/redis'

type Props = { data: Dashboard | null; error: string | null }
function equal(a: string, b: string) {
  return timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest())
}
export const getServerSideProps: GetServerSideProps<Props> = async ({ req, res }) => {
  res.setHeader('Cache-Control', 'private, no-store')
  res.setHeader('X-Robots-Tag', 'noindex, nofollow')
  const password = process.env.ANALYTICS_ADMIN_PASSWORD
  if (!password || password.length < 20) return { notFound: true }
  const expected = 'Basic ' + Buffer.from('admin:' + password).toString('base64')
  if (!equal(req.headers.authorization || '', expected)) {
    res.statusCode = 401
    res.setHeader('WWW-Authenticate', 'Basic realm="Portfolio Analytics", charset="UTF-8"')
    return { props: { data: null, error: 'Sign in with your analytics administrator credentials.' } }
  }
  if (!configured()) return { props: { data: null, error: 'Connect durable analytics storage in Vercel to begin tracking.' } }
  try { return { props: { data: await dashboard(), error: null } } }
  catch { return { props: { data: null, error: 'Analytics storage is unavailable. Check server configuration.' } } }
}
export default function Analytics({ data, error }: Props) {
  function download() {
    if (!data) return
    const csv = ['date_utc,visits,chat_submissions,github_clicks,linkedin_clicks', ...data.days.map(d => [d.date,d.visits,d.chats,d.github,d.linkedin].join(','))].join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a'); link.href = url; link.download = 'portfolio-analytics.csv'; link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return <Container size="lg" py={40}><Head><title>Private visitor analytics | Barb Gordon</title><meta name="robots" content="noindex,nofollow"/></Head>
    <Stack spacing="lg"><Link href="/">Back to portfolio</Link><Title order={1}>Portfolio visitor analytics</Title>
      {error && <Paper p="lg" withBorder><Text>{error}</Text></Paper>}
      {data && <>
        <Text color="dimmed">Since tracking was enabled. Counts are anonymous and approximate; days use UTC.</Text>
        <SimpleGrid cols={3} breakpoints={[{ maxWidth: 'sm', cols: 2 }]}>
          {([['Total visits', data.total], ['Unique browsers (est.)', data.unique], ['Today (UTC)', data.days[data.days.length - 1].visits], ['Chat submissions', data.chats], ['Tracked GitHub clicks', data.github], ['Tracked LinkedIn clicks', data.linkedin]] as [string, number][]).map(([label, value]) => <Paper key={label} withBorder p="lg" radius="md"><Text color="dimmed" size="sm">{label}</Text><Title order={2}>{value.toLocaleString()}</Title></Paper>)}
        </SimpleGrid>
        <Paper p="lg" withBorder radius="md"><Group position="apart"><Title order={3}>Visits over the last 30 days</Title><Button onClick={download}>Export CSV</Button></Group>
          <div style={{display:'flex',height:150,alignItems:'end',gap:3,marginTop:20}} role="img" aria-label="Daily visit chart; exact numbers in the table below">
          {data.days.map(d => <div key={d.date} title={d.date + ': ' + d.visits} style={{ flex:1, minWidth:2, height: Math.max(2, d.visits / Math.max(1, ...data.days.map(x=>x.visits))*100)+'%', background:'#197b96', borderRadius:3 }}/>)}</div>
          <Group position="apart" mt="xs"><Text size="xs">{data.days[0].date}</Text><Text size="xs">{data.days[data.days.length-1].date}</Text></Group>
          <div style={{overflowX:'auto',marginTop:20}}><Table striped><thead><tr><th>UTC date</th><th>Visits</th><th>Chat submissions</th><th>GitHub</th><th>LinkedIn</th></tr></thead><tbody>{[...data.days].reverse().map(d=><tr key={d.date}><td>{d.date}</td><td>{d.visits}</td><td>{d.chats}</td><td>{d.github}</td><td>{d.linkedin}</td></tr>)}</tbody></Table></div>
        </Paper>
      </>}
    </Stack>
  </Container>
}
