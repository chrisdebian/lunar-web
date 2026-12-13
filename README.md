# Lunar Linux website

The website and documentation for [Lunar Linux](https://lunar-linux.org/), a source-based Linux
distribution. It is a fully static site built with [Nuxt 4](https://nuxt.com/),
[Nuxt Content](https://content.nuxt.com/) and [Tailwind CSS](https://tailwindcss.com/).

- News and documentation are Markdown files in [`content/`](content/)
- Every page is prerendered to plain HTML; the build output can be served by any static web server

## Requirements

- Node.js 24 LTS (22.22+ also works); the version is pinned in `.nvmrc` and `.tool-versions`
- Yarn 1 (`corepack enable` or `npm i -g yarn`)
- Or only Docker: see [Develop with Docker](#develop-with-docker)

## Develop locally

```bash
yarn install
yarn dev          # http://localhost:3000, with hot reload
```

### The moonbase module index

The modules pages read one file: every moonbase module with its details, dependencies, dependents
and recent history. You don't need to build it: without it, `yarn dev` and `yarn generate` use the
copy published on the live site (`/modules/index.json`), and if that can't be fetched either, the
modules pages are empty and the build still works.

To build it yourself, from the moonbase repositories on GitHub:

```bash
yarn moonbase:index      # → .data/moonbase-index.json, picked up by a running yarn dev
```

The first run clones the 8 repositories with their history (about 110 MB, under a minute) into
`.cache/moonbase`; later runs only fetch new commits. `MOONBASE_INDEX` points the site at another
file, `MOONBASE_INDEX_URL` at another published copy.

### Develop with Docker

No Node or Yarn needed. Your checkout is mounted into a Node container, so edits reload just
the same:

```bash
docker compose up dev                     # http://localhost:3000, with hot reload
docker compose run --rm dev yarn verify   # any yarn command: lint, generate, check-links, …
```

The first start installs the dependencies (about half a minute); later starts are quick. They are
kept in Docker volumes, apart from any `node_modules` on your machine. Use another port with
`DEV_PORT=3001 docker compose up dev`; start from scratch with `docker compose down -v`.

## Build the static site

```bash
yarn generate     # → .output/public
yarn preview      # serve the build locally
```

The site can be served from a sub-path. Set the path and the public URL at build time:

```bash
NUXT_APP_BASE_URL=/lunar/ NUXT_PUBLIC_SITE_URL=https://example.org/lunar/ yarn generate
```

| Variable | Default | Purpose |
| --- | --- | --- |
| `NUXT_APP_BASE_URL` | `/` | Path the site is served from |
| `NUXT_PUBLIC_SITE_URL` | `https://lunar-linux.org/` | Public URL (with sub-path); used for RSS, sitemap and canonical links |
| `NUXT_PUBLIC_INDEXABLE` | `true` | `false` for previews: `robots.txt` disallows crawling and pages get `noindex` |
| `GITHUB_TOKEN` | (none) | Optional. The homepage's moonbase arrivals board reads recent module updates from GitHub at build time; a token avoids GitHub's limit of 60 requests an hour. Without network access the board is left out |

## Run with Docker

The image builds the static site and serves it with nginx.

```bash
docker compose up --build web  # http://localhost:8080
```

Or without Compose:

```bash
docker build -t lunar-www .
docker run --rm -p 8080:80 lunar-www
```

For a sub-path, pass the same variables as build arguments:

```bash
docker build -t lunar-www \
  --build-arg NUXT_APP_BASE_URL=/lunar/ \
  --build-arg NUXT_PUBLIC_SITE_URL=https://example.org/lunar/ .
```

## Checks

```bash
yarn lint             # ESLint (yarn lint:fix to auto-fix)
yarn typecheck        # vue-tsc
yarn test             # unit tests (Vitest): moon phases, dates, docs tree, link checker
yarn check-content    # frontmatter + internal links in content/
yarn generate
yarn check-links      # every link and #anchor in the built site (add --external for outside URLs)
yarn verify           # all of the above
```

The build itself also fails if any page links to a page that doesn't exist.
`href="#"` placeholders are reported as warnings by `check-links`.

## Continuous integration and previews

- `.github/workflows/ci.yml` runs on every push and pull request: lint, typecheck, unit tests,
  content check, root and sub-path builds with link checks, `actionlint` on the workflows, and a
  Docker build with smoke tests.
- `.github/workflows/external-links.yml` checks every link to another website each Monday. Broken
  ones are listed in a "Broken external links" issue that is updated on later runs and closed when
  they all work again. Run it any time from the Actions tab.
- `.github/workflows/pages.yml` publishes `main` to the root of the GitHub Pages site on every push,
  e.g. `https://<owner>.github.io/<repo>/`, and daily. It builds the moonbase module index first
  (with the clones cached between runs). After every moonbase push (the same signal as the
  arrivals board below, after waiting 10 minutes for a burst of pushes to settle) and hourly as a
  safety net, it compares the moonbase repositories with the index it last published and rebuilds
  only if one of them changed, or if `main` has moved on since its last deploy
  (`deployed-main.txt` on the site). The modules pages are about 15 minutes behind the board.
- `.github/workflows/pr-preview.yml` publishes every pull request to
  `https://<owner>.github.io/<repo>/pr-preview/pr-<number>/`, with a freshly built module index. Once the preview is live, it comments
  the link (and a QR code, handy for testing on a phone) on the PR and adds a *View deployment*
  button. It updates on every push and is removed when the PR is closed or merged.
- PRs from forks get a read-only token, so `pr-preview.yml` only builds them and uploads the site.
  `.github/workflows/pr-preview-fork.yml` then waits for a maintainer: open the run (*PR preview
  (forks)* in the Actions tab), look at the PR's changes, and approve it under *Review deployments*.
  It publishes that exact build to the same place and comments the link; every new commit needs a
  new approval. Nothing in it runs the fork's code: it publishes the built files only, after checking
  they are plain files built for that PR's folder.

Both build with `.github/actions/build-site` and push to the `gh-pages` branch. Everything published
there is marked `noindex`. Each deploy rewrites every page, so about once a day, after a deploy,
`pages.yml` squashes the `gh-pages` history into a single commit (run it by hand with *squash*
ticked to do it now). Working on the site doesn't need that branch: `git clone --single-branch`
leaves it out.

One-time setup, after the first push to `main` has created the `gh-pages` branch:
*Settings → Pages → Build and deployment → Source: Deploy from a branch*, branch `gh-pages`, folder
`/ (root)`. If the organization limits workflow permissions, allow *Read and write permissions* under
*Settings → Actions → General*. For fork previews, create the environment `pr-preview-fork` under
*Settings → Environments* with the maintainers as *Required reviewers*; until it has reviewers, fork
previews are not published.

Actions are pinned to full commit SHAs, with the version in a comment. Dependabot
(`.github/dependabot.yml`) opens one grouped PR a week when any of them has a new release. Its PRs
run CI but get no preview: GitHub gives Dependabot a read-only token.

### Live moonbase arrivals

The "Arrivals at the moonbase" board on the homepage lists the latest module updates. Every build
bakes in the data at that moment (`server/routes/moonbase-arrivals.json.ts`). On GitHub Pages it is
also kept live:

1. Each moonbase repository calls the shared workflow
   [`lunar-linux/.github`](https://github.com/lunar-linux/.github) `notify-website.yml` on every
   push to `master`. It sends a `moonbase-updated` signal to this repository.
2. `.github/workflows/moonbase-feed.yml` (on that signal, hourly as a safety net, or by hand)
   regenerates `moonbase-arrivals.json` with `scripts/moonbase-feed.mjs` and commits it to
   `gh-pages`, only when something changed.
3. The board loads that file in the browser; rows that changed flap in.

Other hosts (the Docker image, PR previews) keep the data from their build.

One-time setup, by an organization owner. The signal is sent by a GitHub App that belongs to the
organization (not a person), never expires, and can only write `lunar-web`'s contents (which is
what sending a dispatch requires); each run gets a token that lasts an hour.

1. Create the App: *Organization settings → Developer settings → GitHub Apps → New GitHub App*.
   Name it e.g. "Lunar website notifier", any homepage URL, untick *Webhook → Active*, set
   *Repository permissions → Contents: Read and write*, and allow installing it on this account
   only.
2. Install it (*Install App*) on `lunar-linux` with access to **only** `lunar-web`.
3. On the App's page, note the **Client ID** and *Generate a private key* (downloads a `.pem`).
4. Make both available to the moonbase repositories (the key is read from the file, so it never
   appears on screen):
   ```bash
   repos=moonbase-core,moonbase-other,moonbase-xorg,moonbase-kde,moonbase-gnome3,moonbase-gnome,moonbase-xfce,moonbase-efl
   gh variable set MOONBASE_APP_CLIENT_ID --org lunar-linux --repos "$repos" --body '<Client ID>'
   gh secret set MOONBASE_APP_PRIVATE_KEY --org lunar-linux --repos "$repos" < ~/Downloads/<app>.private-key.pem
   ```
   Then delete the downloaded `.pem`; a new key can be generated any time.
5. Test it: `gh workflow run moonbase-feed.yml -R lunar-linux/lunar-web` runs the refresh by hand;
   a push to any moonbase repository should start a "Moonbase feed" run within a minute.

## Project layout

```text
app/                  Nuxt application (pages, components, composables, layouts, styles)
content/docs/         Documentation pages (Markdown)
content/news/         News articles (Markdown), one per file: YYYY-MM-DD-slug.md
content.config.ts     Content collections and their frontmatter schemas
server/routes/        rss.xml, sitemap.xml, robots.txt, the search index (search.json), moonbase-arrivals.json and modules/index.json
server/utils/         Shared server code (moonbase.ts: the arrivals board data; moonbaseIndex.ts: reads the module index)
shared/types/         Types used by both the site and the scripts (the module index)
scripts/              Content and link checks, the moonbase feed and module index, the old-wiki import script
docker/               nginx config for the Docker image
public/               Files served as-is (favicon)
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

- Website code: [MIT](LICENSE)
- Documentation and news (`content/`): [CC BY-SA 4.0](LICENSE-CONTENT.md)
