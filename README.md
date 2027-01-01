# Mantine Next Template

Using the Mantine + Next requires only just a few button clicks.
Click `Use this template` button at the header of repository or [follow this link](https://github.com/mantinedev/mantine-next-template/generate) and
create a new repository with `@mantine` packages. Note that you have to be logged in to GitHub to generate template.

## Features

This template comes with several essential features:

- Server side rendering setup for Mantine
- Color scheme is stored in a cookie to avoid color scheme mismatch after hydration
- Storybook with color scheme toggle
- Jest with the React testing library
- ESLint setup with [eslint-config-mantine](https://github.com/mantinedev/eslint-config-mantine)

## npm scripts

### Build and dev scripts

- `dev` – start dev server
- `build` – bundle application for production
- `export` – exports static website to `out` folder
- `analyze` – analyzes an application bundle with [@next/bundle-analyzer](https://www.npmjs.com/package/@next/bundle-analyzer)

### Testing scripts

- `typecheck` – checks TypeScript types
- `lint` – runs ESLint
- `prettier:check` – checks files with Prettier
- `jest` – runs jest tests
- `jest:watch` – starts jest watch
- `test` – runs `jest`, `prettier:check`, `lint` and `typecheck` scripts

### Other scripts

- `storybook` – starts storybook dev server
- `storybook:build` – build production storybook bundle to `storybook-static`
- `prettier:write` – formats all files with Prettier

[![GitHub Stats](https://github-stats-extended.vercel.app/api?username=girlCoder8&rank_icon=github&custom_title=Barb%27s%20GitHub%20Stats&show_icons=true&include_all_commits=true&theme=omni)](https://github-stats-extended.vercel.app/api?username=girlCoder8&rank_icon=github&custom_title=Barb%27s%20GitHub%20Stats&show_icons=true&include_all_commits=true&theme=omni)


## Barb AI & visitor analytics
See [setup, privacy, and Vercel deployment](docs/CAREER_ASSISTANT_AND_ANALYTICS.md). The career assistant needs no AI key; real visitor counts require durable Upstash Redis configuration. Private analytics is available at /analytics after setting a strong administrator password.
