import Head from 'next/head'
import Link from 'next/link'
import { Container, Title, Text, Stack } from '@mantine/core'
export default function Privacy() {
  return <Container size="sm" py={48}><Head><title>Privacy | Barb Gordon</title></Head>
    <Stack spacing="md"><Link href="/">Back to portfolio</Link><Title order={1}>Portfolio privacy</Title>
    <Text>Barb AI answers questions using the published portfolio. Your chat messages stay in your browser and are not sent to an AI service or stored by the assistant. Closing or reloading the page clears the conversation; optional read-aloud uses your browser’s speech service, which may use its own provider.</Text>
    <Text>When analytics is enabled, the site sends randomly generated browser and tab-session identifiers and event types (visit, chat submission, GitHub or LinkedIn click) to the site’s server. It does not send question text, names, email addresses or full referral URLs to the analytics store.</Text>
    <Text>Event deduplication records expire after 48 hours. Visit counts, daily totals and an approximate unique-browser count are retained for the site owner. Browser identifiers are stored in local storage and tab-session identifiers in session storage. Clear site data in your browser to remove them; previously aggregated totals cannot identify individual visitors.</Text>
    <Text>Hosting, external links and embedded GitHub images may have separate privacy practices. Please contact Barb via her public <a href="https://www.linkedin.com/in/barb-gordon-aka-batgirl/">LinkedIn profile</a> with privacy questions.</Text>
    </Stack></Container>
}
