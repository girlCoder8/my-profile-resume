import {
  ActionIcon,
  Container,
  createStyles,
  Group,
  Text,
  UnstyledButton,
} from '@mantine/core'
import {
  IconBrandGithub,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandTwitter,
} from '@tabler/icons-react'
import Link from 'next/link'
import React from 'react'
import { trackInteraction } from '../../features/visitor-analytics/client'

const useStyles = createStyles((theme) => ({
  footer: {
    marginTop: 120,
    borderTop: `1px solid ${
      theme.colorScheme === 'dark' ? theme.colors.dark[5] : theme.colors.gray[2]
    }`,
  },

  inner: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: theme.spacing.xl,
    paddingBottom: theme.spacing.xl,

    [theme.fn.smallerThan('xs')]: {
      flexDirection: 'column',
    },
  },

  links: {
    [theme.fn.smallerThan('xs')]: {
      marginTop: theme.spacing.md,
    },
  },

}))

function Footer() {
  const { classes } = useStyles()

  return (
    <div className={classes.footer}>
      <Container className={classes.inner} size={1280}>
        <Link href="https://github.com/girlCoder8" passHref>
          <UnstyledButton component="a" target="_blank" rel="noreferrer" onClick={() => { void trackInteraction('github') }}>
            <Group noWrap spacing="xs">
              <IconBrandGithub size={28} />
              <Text style={{ fontWeight: 600 }}>@girlCoder8</Text>
            </Group>
          </UnstyledButton>
        </Link>

        <Group spacing={0} className={classes.links} position="right" noWrap>
          <Link href="https://www.linkedin.com/in/barb-gordon-aka-batgirl/" passHref>
            <ActionIcon size="lg" component="a" target="_blank" rel="noreferrer" onClick={() => { void trackInteraction('linkedin') }}>
              <IconBrandLinkedin size={18} stroke={1.5} />
            </ActionIcon>
          </Link>

          <Link href="https://twitter.com/" passHref>
            <ActionIcon size="lg" component="a" target="_blank">
              <IconBrandTwitter size={18} stroke={1.5} />
            </ActionIcon>
          </Link>

          <Link href="https://www.instagram.com/" passHref>
            <ActionIcon size="lg" component="a" target="_blank">
              <IconBrandInstagram size={18} stroke={1.5} />
            </ActionIcon>
          </Link>
        </Group>
      </Container>

    </div>
  )
}

export default Footer
