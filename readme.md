# OnGoingBridge

Static Astro website for ongoingbridge.com.

## Shared foundation

The six indexable pages use `src/layouts/BaseLayout.astro`. `src/data/published-pages.ts` supplies the navigation labels, canonical paths, page metadata, sitemap allowlist and editorial `contentUpdatedOn` dates. Update a page date when its main content, links or structured data change substantially. Astro generates `/sitemap-index.xml`, which is advertised by `robots.txt`. Cloudflare redirects the legacy `/sitemap.xml` URL to the sitemap index. The build checks that the sitemap entries and dates match the generated canonical HTML.

| Directory | Purpose |
| --- | --- |
| `src/components/layout/` | Shared header, navigation, accessibility controls and footer |
| `src/components/ui/` | Reusable elements such as the optional horizontal `SectionDivider.astro` |
| `src/components/sections/` | Page-specific sections |
| `src/assets/images/` | Source images for Astro optimisation, grouped by page with a `shared/` directory |
| `src/styles/` | Palette and sizing tokens, local font faces and foundational styles |
| `src/scripts/` | Navigation, disclosure and preference interactions |
| `src/assets/fonts/`, `public/fonts/` | Fingerprinted WOFF2 fonts for the main text, full-coverage fallbacks and font licences |
| `public/icons/`, `public/files/` | Icons and downloadable files served as supplied |

The Accessibility tools button opens a toolbar above the navigation. Preferences apply across pages in the current tab while the toolbar is open. Reset Toolbar restores the defaults, and closing the toolbar clears all preferences. Animations and 3D graphics follow the system reduced-motion preference by default.

## What Hani Does

Edit the four steps in `src/data/work-steps.ts`. The Earth texture and static poster are derived from NASA Earth Observatory’s Blue Marble Next Generation with Topography and Bathymetry, August 2004. The globe combines the terrain with cloud and night-light maps adapted from [Solar System Scope](https://www.solarsystemscope.com/textures/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The two maps are packed into resolution-specific WebP textures, and the static poster shows the opening view. The diagram draws illustrative routes from Hani to the land coordinates in `src/data/earth-destinations.ts` and updates the routes when visitors rotate the globe. [NASA Earth Observatory](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/) · [Natural Earth land polygons](https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/)

## Local development

```sh
npm install
npm run dev
```

Create a production build with:

```sh
npm run build
```

Astro writes the static output to `dist/`.

## Cloudflare Pages

- Repository: `eng-Abdulhamid/co-translator.com`
- Production branch: `main`
- Framework preset: Astro
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/`

Cloudflare Pages will automatically build and deploy new commits pushed to `main` after the repository is connected in the Cloudflare dashboard.

The canonical origin is `https://ongoingbridge.com`. Keep the permanent root redirect to `/AboutMe/`. Use a Cloudflare Bulk Redirect for the production `co-translator-com.pages.dev` alias, preserving path suffixes and leaving deployment subdomains out of the rule. The alias also has a host-scoped `noindex` header. After deploying, submit `https://ongoingbridge.com/sitemap-index.xml` in Google Search Console and Bing Webmaster Tools.

### IndexNow

Keep the Cloudflare Git integration and `main` as the production branch. In Cloudflare Pages, set `INDEXNOW_KEY` for the Production build environment. Use a random key such as that produced by `openssl rand -hex 16`. The build publishes the protocol's public key file at `/<key>.txt`.

In GitHub Actions, set the repository variables `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_PAGES_PROJECT`. Set the secrets `INDEXNOW_KEY` to the same key and `CLOUDFLARE_PAGES_READ_TOKEN` to a Cloudflare API token with Cloudflare Pages Read access for the account. Allow the workflow's `GITHUB_TOKEN` to write the `indexnow-state` branch.

The workflow runs after successful Cloudflare checks for `main`, with an hourly reconciliation and manual dispatch available for retries. It verifies the active Cloudflare deployment and the commit served by `ongoingbridge.com`, then compares meaningful changes in the rendered pages with the last accepted release. The first run verifies and records a baseline. Subsequent runs submit added and changed canonical pages and former canonical URLs that return 404 or 410. The state branch stores the receipt after acceptance and uses skip-CI commits. Keep this branch between deployments. To exercise the integration locally, run `node --test scripts/submit-indexnow.test.mjs`.

## Offline access and release updates

Run `npm run build` to produce the deployable site. The postbuild step formats the HTML and generates a standalone `dist/service-worker.js` from the final files. Its stable URL allows browsers to discover updates. The manifest includes the six public routes, the 404 document, bundled scripts and styles, responsive images, public certificate scans, globe textures, fonts and icons. The build caps each snapshot at 24 MiB. After the first page loads, the worker downloads up to four resources at a time and verifies their SHA-256 digests. Offline access starts once that installation completes. Updates reuse resources with matching digests.

The worker serves known public URLs from the last complete release and checks for updates in the background on visits, reconnects and while the site is visible. The browser also runs its normal Service Worker update checks. A replacement activates only after its entire snapshot is verified. Open documents stay in place. The next full navigation uses the newly activated release. The worker retains the previous snapshot and any older snapshots still needed by open tabs, then removes superseded caches on later activations. Failed installations leave the active snapshot available. If storage is evicted, the worker can rebuild it when the site reconnects. A small HTML fallback links back to the cached home page when a navigation cannot be retrieved.

Cloudflare Pages reads `public/_headers` from the build output. HTML, the Service Worker and unversioned files revalidate. Fingerprinted `/_astro/` files use a one-year immutable policy and retain their original Astro output bytes. Keep custom CDN rules consistent with these headers and avoid transforms that modify the release bytes. The build remains a static Pages deployment.

The cache contains build-listed public files only. Requests with authorisation or range headers, cross-origin requests and non-GET requests bypass the worker. Query URLs and unknown content are fetched from the network and never written to Cache Storage. Private or `no-store` responses are excluded, and precache fetches omit credentials. The offline layer uses no cookies or third-party storage. Review the manifest if adding pages or assets that are public on the server but unsuitable for offline distribution.

### Verification

Use `npx wrangler pages dev dist` to check Pages routing and headers on localhost. In a fresh browser profile, wait for the worker to control the page, cut network access, and open the other pages and a certificate preview. An unknown URL should display the fallback. To test the release lifecycle, serve two independently built outputs at the same origin. Keep two tabs open, switch the served output, and reconnect. Check that the next navigation shows the new release, that the old tabs are left in place, and that blocking one resource in the new build leaves the previous snapshot usable offline.

Browser storage is best effort. Private browsing, insufficient quota or storage eviction can limit offline access. Background checks depend on the browser running the site. A suspended or closed browser checks when the site next opens.

Earlier local checks covered offline navigation, certificate previews and the fallback across desktop Chrome, Edge, Firefox and WebKit, plus mobile Chrome and WebKit profiles. A local release-switching test covered slow installation, repeat visits, multiple open tabs, cleanup, simulated eviction and rejection of HTTP errors, incorrect release bytes and private responses.

Verify CDN behaviour on the deployed host. WebKit emulation covers the browser engine and mobile viewport. Check installed Safari and physical mobile devices separately.
