# sankalppandey.in: domain, deployment, and SEO log

Date: 2026-12-21 (Asia/Calcutta)

This is a durable summary of the conversation and current project state, not a verbatim chat transcript.

## Domain purchase and add-ons

- Sankalp bought `sankalppandey.in` through BigRock using the ₹99 first-year offer/coupon.
- The checkout showed ₹99 before GST and ₹116.82 after GST. The BigRock price UI showed a higher renewal price (₹899/year for `.in` in the pricing panel); confirm the renewal amount in the account before renewal.
- BigRock’s optional Domain Protect+ add-on was ₹499. Recommendation: skip for now. It is not needed to own or host the site; `.in` registry policy does not permit WHOIS privacy/proxy service. BigRock lists domain theft protection with its domain services.
- The GitHub repository `sankalp771/portt` was public. Recommendation: keep it public for portfolio visibility as long as no secrets are committed. No tracked environment file or obvious secret was found during the initial check.

## Hosting and DNS

- The portfolio is a Vite + React + React Three Fiber static site deployed on Vercel. BigRock is the registrar and DNS provider; no BigRock hosting add-on is needed.
- Vercel has `sankalppandey.in` set to redirect (`308`) to `www.sankalppandey.in` and the `www` hostname assigned to Production.
- BigRock nameservers are still the defaults: `dns1.bigrock.in`, `dns2.bigrock.in`, `dns3.bigrock.in`, `dns4.bigrock.in`.
- DNS records added in BigRock to match Vercel:
  - Root/apex A record: host `@` (BigRock displays the root as `sankalppandey.in`), value `216.198.79.1`.
  - `www` CNAME: `0b3f89c4e90f9c40.vercel-dns-017.com`.
- Vercel initially showed Invalid Configuration and the browser showed an HTTPS warning while records propagated. A later live browser check opened `https://www.sankalppandey.in/` with the `https:` protocol and the portfolio loaded. The user also reports the rest of the site works.
- After ownership verification and SEO changes, the Vercel check for commit `e85f46ea09ff336d5181de519accc0a1d8105a51` completed successfully. Latest deployment link: https://vercel.com/sankalp-pandeys-projects/portt/HPpx68E2GGJS1EahYWMaphZhVw89

## SEO and crawlability work

- Initial production build succeeded. It reported a ~1.09 MB minified JavaScript bundle (~300 KB gzipped); that is still an optimization opportunity.
- Existing scene is built from procedural Three.js geometry; no `.glb`/`.gltf` model assets were found. Canvas already uses `dpr={[1, 2]}`.
- To avoid disturbing the working harbor scene or UI, no scene, model, texture, or render code was compressed or changed.
- Added to the homepage: descriptive title/description, canonical URL, Open Graph and Twitter text metadata, and `Person`/`WebSite` JSON-LD.
- Added `robots.txt`, a sitemap, `llms.txt`, and conservative Vercel response headers (`nosniff`, frame denial, referrer policy, and restrictive camera/mic/geo permissions).
- Added an accessible portfolio text layer to the React app. A later live browser accessibility-tree check showed the name, bio, skills, all five projects, experience, and contact links.
- Added one plain, visible static profile/work page at `/about/` with skills, experience, and all five project summaries. The homepage has a Full profile link and each project panel links to its section on `/about/`. The sitemap was updated to include `/about/`.
- Deliberately did not create five separate case-study pages after the user asked whether that many files were necessary. One page is the current first pass; dedicated project pages can be considered later if query data supports them.
- The static About page and project links are on GitHub `main` in commit `e85f46ea09ff336d5181de519accc0a1d8105a51`; Vercel status for the commit is success.
- The `llms.txt` file is optional and is not a Google ranking factor. It does not guarantee visibility in AI search.
- The browser confirmed `/robots.txt` and `/sitemap.xml` load. The browser inspection showed HTTPS on `www`; rendered page text was present in its accessibility tree. Raw initial HTML for the JavaScript homepage was not inspected because the browser blocked `view-source:`. The static `/about/` page provides non-canvas HTML content for crawlers.
- HSTS was held back until HTTPS was valid. A CSP was not added because it requires a safe resource audit; Google Fonts and the WebGL scene should not be accidentally blocked.

## Google Search Console

- User tried Google AI Mode and it could not retrieve their portfolio information. The domain is new; Search Console indexing and AI Mode visibility are not immediate or guaranteed.
- User added `sankalppandey.in` as a Domain property in Google Search Console and completed BigRock TXT DNS verification.
- Search Console reported **Ownership verified — Domain name provider**.
- Keep the Google verification TXT record in BigRock DNS. Do not remove it.
- User submitted `https://sankalppandey.in/sitemap.xml` in Search Console. It reports **Success**, with two discovered pages. URL Inspection initially showed the apex homepage as unknown to Google and no referring sitemap detected.
- Vercel redirects the apex domain to `www`, so canonical, Open Graph, JSON-LD, robots sitemap URL, and sitemap locations have now been aligned to `https://www.sankalppandey.in/`. Resubmit the `www` sitemap URL and inspect/request indexing for the canonical `www` URLs.

## Agreed SEO direction and remaining work

1. Technical foundations and the single visible profile/work page are in place; keep the 3D scene unchanged.
2. Complete Search Console setup: submit the sitemap, request indexing for `/` and `/about/`, and later inspect query/impression data.
3. Improve authority through consistent LinkedIn, GitHub, npm, live-demo, and event/hackathon profiles that link to the portfolio. Do not use spammy paid links. No external profile updates or outreach have been made.
4. The user wants to rank for relevant searches for skilled developers. Current grounded focus: software developer/product builder, backend systems, applied AI, Mumbai/India, remote/hybrid. Exact geography/role targeting should be refined with Search Console data.
5. Potential later improvements: add a genuine Open Graph image; evaluate the heavy JS chunk and low-power/mobile performance without changing the scene; consider HSTS after HTTPS is confirmed reliably; consider dedicated case-study pages only if actual search queries justify them.

## Repository and build state

- Workspace: `C:\Users\PC\OneDrive\Desktop\portt`
- Vercel project: `portt`
- Latest site implementation commit before canonical alignment: `e85f46ea09ff336d5181de519accc0a1d8105a51`. A follow-up log commit is `c112135fb6a540dda50a710a703352f723a575d6`.
- `pnpm build` passed after changes.
- Local Git index writes were denied by workspace permissions, so commits were published through the connected GitHub integration. No Git force-push was used.


## Performance smoothness follow-up — 2026-12-23

- User reported that scene movement became abrupt and laggy after the SEO rollout.
- Compared the latest canonical-only commit with its parent: it changed metadata, sitemap/robots/llms files, the static profile page, and the update log; it did not alter the scene animation code.
- Reduced avoidable render work in the React app: memoized the static accessibility/SEO text layer, stabilized the port-selection callback with a telemetry ref, and memoized the HarborScene component so telemetry updates do not needlessly reconcile the Canvas tree.
- Capped React Three Fiber device pixel ratio at 1.5 (previous maximum 2) to reduce GPU pixel work on high-density displays. This can make rendering slightly softer on Retina/high-DPI screens while preserving the scene and interactions.
- `pnpm build` passed. The existing ~1.09 MB minified JS chunk warning remains; no scene assets or geometry were compressed.

