# Trace Lab — GitHub Pages + Cloudflare Worker

27 independent experiments, a searchable directory, a four-step tour and a research library. The site uses local SVG artwork and Inter fonts. The canonical site is `https://privacy.bearcsclub.com`; the existing Worker is `https://privacy.evandou0908.workers.dev`. No database or application-level logging. Network tests run on explicit interaction. GitHub and Cloudflare may independently process and retain platform/security logs. Random lab IDs are stored only in the browser and can be cleared.

## Preview and test

Run `python3 -m http.server 8000 --directory docs` and open [the directory](http://localhost:8000/). The catalog filters and tour run without sending search terms or saving progress. Live tests that check the site origin require the official HTTPS host.

Run `node --test tests/*.mjs` with a recent Node.js version. No frontend build is required. The catalog, tour and research index are static HTML. Shared styling lives in `lab.css`, with page-specific rules in `catalog.css`, `lesson.css` and `scenes.css`. Inter Latin subsets are distributed under the [SIL Open Font License](docs/assets/LICENSE-inter.txt).

## 1. Cloudflare Worker (existing `privacy` Worker)

Back up the current Worker code first. Cloudflare Dashboard → Workers & Pages → privacy → Edit code. Replace the default script with all the contents of `worker/worker.mjs`, then click Deploy. No bindings, secrets, custom API domain or second Worker required. Keep workers.dev enabled. Check the root URL returns JSON with `version: "0.5"`. Avoid enabling application request logging for this demo. Alternatively, after reviewing the existing Worker's settings, use `cd worker` then `npx wrangler@4 login` and `npx wrangler@4 deploy`. Dashboard edit is recommended to preserve existing unrelated configuration.

## 2. GitHub Pages

Create a repository and upload the contents of this ZIP (not an extra enclosing directory). Settings → Pages → Deploy from a branch → `main` and `/docs`. In Cloudflare DNS, create CNAME `privacy` pointing to `<GitHub owner>.github.io` (replace with actual repository owner, not the repo URL); DNS only initially. Verify there is no conflicting record or Worker custom domain on `privacy.bearcsclub.com`. In GitHub Pages set Custom domain to `privacy.bearcsclub.com` and enable Enforce HTTPS when available. Verify ownership using GitHub's domain verification instructions. The docs/CNAME and docs/.nojekyll files are already supplied; include hidden files when uploading.

The canonical site is needed for network tests, because the Worker only allows that origin by default. Browser-local tests can be opened from docs/index.html before deployment. No Node build is needed for Pages.

## 3. Test deployed site

* Open the homepage. Search and topic filters run locally. Select IP address & referrer → Show what the server knows. The Worker returns its actual received metadata. GitHub Pages cannot echo server request headers, so the other control is direct top-level navigation to the Worker, not a same-origin API on Pages.
* Cross-site storage: load the tracker frame and create/check/clear sample IDs. Compare against the Worker as a top-level tab. No second independent top-level website is configured by default.
* Request map: request a real same-origin static CSS file and two cross-site Worker resources. Failure is inconclusive; pixel is fetched through CORS, not a covert beacon.
* HTTP-only cookie: open the top-level Worker control. Create, reload, check, and clear. Cookie is host-only, HttpOnly, Secure, SameSite=Strict, expires after 24 hours. It is not a cookie on the GitHub Pages host.
* Optional Site B: deploy optional-site-b/ to a distinct registrable domain (e.g. a new pages.dev project); fill its exact HTTPS origin in SITE_B_ORIGIN in worker.mjs and redeploy. The tracker URL in Site B is already filled. Compare the two embedded contexts, and clear the random IDs in each context. Different subdomains of bearcsclub.com are not distinct sites.

## Tests and limitations

`node --test tests/worker.test.mjs` passes six local mock Request/Response tests (health, CORS, metadata filtering, navigation, pixel, embedded script syntax, cookie create/check/clear). The catalog tests check local navigation, assets and tour links. No live deployment performed. Actual Cloudflare TLS, GitHub Pages DNS, browser CORS and cookie behavior require live testing after deployment. GitHub Pages does not apply Cloudflare Pages `_headers`; the original referrer meta tag is retained, and Worker responses carry their own security headers.

GitHub custom domain instructions: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site

## Frontend v0.9
The local experiments retain their existing scope. The mouse trail uses bounded adaptive sampling (maximum 600 displayed points); repeat story visits do not affect the toy recommendation; typing counts grapheme clusters when supported; reading scroll is clamped; browser comparisons use the same canvas drawing as the standalone experiment and distinguish unavailable signals. Snapshot format v2 requires a fresh baseline. Run `node --test tests/algorithms.test.mjs tests/worker.test.mjs` with a recent Node.js version. No Worker API or deployment changes are required.

## Frontend v1.0 — guided explainer
All 15 experiments include an everyday scenario, a three-step mechanism, explicit evidence limits, a follow-up comparison, optional knowledge check, and links to a related experiment and MDN. The device clues example uses a fixed fictional population, not real user data or a uniqueness estimate. No new analytics, storage, or Worker endpoints are introduced.

## Frontend v1.2
Five additional independent experiments: fixed-record IndexedDB, a narrowly scoped Service Worker answering one sample URL, low-entropy Client Hints, fixed-message BroadcastChannel, and a simulated Beacon lifecycle. All actions are explicit; no visitor identifiers or uploads. The worker registration is limited to `docs/experiments/sw-lab/` and can be unregistered from the experiment. No changes to the deployed Cloudflare Worker.
