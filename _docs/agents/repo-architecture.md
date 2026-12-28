---
title: tidas Architecture Notes
docType: guide
scope: repo
status: active
authoritative: false
owner: tidas
language: en
whenToUse:
  - when selecting the layer that owns a public page, Schema download, locale, runtime, or publication change
  - when a TIDAS docs task names a capability without an exact path
whenToUpdate:
  - when site layers, path groups, localization, Schema delivery, or publication ownership changes
checkPaths:
  - _docs/agents/repo-architecture.md
  - .docpact/config.yaml
  - app/**
  - components/**
  - lib/**
  - content/schema-inventory.json
  - content/docs/**
  - public/schemas/**
  - package.json
  - .nvmrc
  - scripts/build.mjs
  - scripts/check-env.mjs
  - scripts/*.test.mjs
  - edgeone.json
  - .github/workflows/publish-docs.yml
lastReviewedAt: "2026-12-28"
lastReviewedCommit: "9edf2d14e536a9b009288833c8a559decd67d519"
lastReviewedNote: "TIDAS #134: reviewed Tier-3 audit fixes aligning /api/search with category-index filtering, removing unused Algolia runtime branch/dependency, removing unused VideoEmbed and orphan public/img assets, and hardening spec-compare/sync/verify scripts; site architecture unchanged."
related:
  - ../../AGENTS.md
  - ../../.docpact/config.yaml
  - ./repo-validation.md
  - ../../README.md
---

Historical review note, 2026-08-25: Issue #56 established one exact fail-closed Node 24.19.0, pnpm 11.23.0, and TypeScript 7.0.2 contract with deterministic pnpm-only CI tooling.

## Site shape

The repository publishes a Next.js App Router static export using Fumadocs. EdgeOne Pages checks out the selected Git commit, runs the repository build command, and deploys `out/`. GitHub Actions provides pull-request validation only.

## Stable path map

| Path group | Role |
| --- | --- |
| `app/(entry)/**` | root `x-default` homepage and document shell |
| `app/(locale)/[lang]/**` | locale homepages and documentation routes |
| `app/api`, `app/llms.txt`, `app/search-records.json`, `app/sitemap.ts`, `app/robots.ts`, `app/og` | generated discovery, search, crawler, and sharing surfaces |
| `components/docs-home.tsx`, `components/docs-portal.tsx`, `components/site-brand.tsx`, `app/global.css` | neutral Fumadocs foundation, landing identity, compact/full responsive brand, and documentation-root navigation |
| `components/category-directory.tsx` | localized section directories derived from the Fumadocs page tree |
| `components/data-relationships-diagram.tsx`, `components/data-relationships-diagram.module.css` | localized, server-rendered relationship network with reference, generation/reuse and provenance edges; SVG text with separate desktop/mobile graph layouts |
| `components/schema-inventory-summary.tsx`, `content/schema-inventory.json` | rendered Schema role/count summary and its machine-readable asset authority |
| `components/json-schema-viewer.tsx` | lazy semantic Schema structure table and taxonomy table |
| `components/search.tsx`, `components/provider.tsx` | locale-scoped search and UI context |
| `content/docs/**` | four-language public specification presentation and guidance |
| `public/schemas/**` | directly downloadable JSON Schema files |
| `public/spec/<version>/**` | immutable, versioned TIDAS release closure: manifest, index, schema lock, localized schemas, and methodology assets |
| `scripts/spec-pin.json`, `scripts/sync-versioned-spec.mjs` | pinned release identity and atomic archive-to-public synchronization/verification |
| `public/img/**`, `public/assets/**`, `public/logo-*.svg` | public media and brand assets |
| `lib/i18n.ts`, `lib/source.ts`, `lib/layout.shared.tsx`, `lib/metadata.ts`, `lib/seo-policy.mjs` | content loading, navigation, localization, and metadata policy; `seo-policy.mjs` holds the home-path, alternate, page-summary, JSON-LD (`WebSite`, `TechArticle`, `BreadcrumbList`), and head-meta rules that `scripts/seo-policy.test.mjs` exercises directly |
| `scripts/build.mjs`, `scripts/check-env.mjs`, `scripts/*.test.mjs`, `scripts/verify-*.mjs` | bounded Node 24 and exact package-tool enforcement, deterministic build pipeline, and static-site gates |
| `scripts/vendor/workspace-seo/**`, `.gitattributes` | generated shared-checker snapshot consumed read-only; `.gitattributes` pins its line endings so the digest that CI checks stays portable |
| `edgeone.json` | EdgeOne install, build, output, and Node contract |
| `.github/workflows/publish-docs.yml` | pull-request validation; it checks the vendored shared checker against its manifest before installing, then runs that snapshot after the build against the export and uploads the JSON report |
| `.github/dependabot.yml` | bounded npm/Actions proposal discovery; the focused dependency-maintenance guide owns acceptance and traffic guidance |

## Canonical URLs, summaries, and trails

The canonical Chinese home is `/`. The explicit `/zh/` home is generated with canonical `/`, and is excluded from sitemap/hreflang. Hosting does not redirect explicit language paths. Documentation keeps its `/{lang}/docs/**` URL in every locale.

`lib/seo-policy.mjs` is the single source for the rules that follow, and `lib/metadata.ts` re-exports them for the app. It avoids the `@/` alias and framework-only imports so plain `node --test` can exercise it.

- **Alternates** are emitted only for locales that really publish that page, resolved with `source.getPage`. The default-language counterpart is the `x-default`; when it does not exist the `x-default` is omitted rather than pointed at an unrelated page.
- **Sitemap** entries list only pages that exist and carry no `lastmod`, because the build's only date is the deployment commit time.
- **Page summaries** are authored frontmatter first, then the page's own first block of prose after link cleanup; code, JSX, tables, list runs and navigation labels are rejected rather than trimmed into a sentence. A page with neither publishes no page-specific description, so Next inherits the layout's site description. That inherited value is a site default, not a page summary, and `verify:out` reports the URL as editorial content debt without changing indexability or blocking the build.
- **Structured data and head metadata**: Every locale home emits `WebSite` JSON-LD and every documentation page emits `TechArticle` JSON-LD referencing the shared TianGong Initiative organization (`https://www.tiangong.earth/#organization`), without fabricating deployment dates or site-default descriptions. Document heads emit `<meta name="applicable-device" content="pc,mobile">` merged with the optional build-supplied `BAIDU_SITE_VERIFICATION` marker.
- **Breadcrumbs** are built from resolved pages only. An ancestor that is a folder without a page of its own is skipped rather than linked to a URL that would 404, and home or index pages emit no trail.

## Request and build flow

```text
content/docs + schema inventory + public/schemas + UI components
                              │
                              ▼
                      Next.js static build
                              │
                    ┌─────────┴──────────┐
                    ▼                    ▼
               out/**/*.html      search / llms / sitemap / OG
                    │                    │
                    └─────────┬──────────┘
                              ▼
                      static quality gates
                              │
                              ▼
                        EdgeOne deploy
```

Before static generation, the build requires Node `>=24.18.0 <25`, exact pnpm `11.24.0`, and exact TypeScript `7.0.2`, then executes the environment/toolchain Node contracts. Local work selects the current Node 24 through `.nvmrc`; EdgeOne uses preinstalled Node `24.18.0`; PR CI uses reviewed Node `24.19.0` with immutable executable action commits.

Large Schema JSON files remain separate public assets. MDX passes a public `src` to the viewer, so the static HTML contains only the explorer shell. A reader explicitly opens the explorer before the browser fetches and interprets the Schema.

The MDX link mapping uses native anchors for JSON/YAML downloads under
`/schemas/` and `/spec/`. These files do not have App Router prefetch payloads;
ordinary documentation and external links retain the default Fumadocs mapping.

`content/schema-inventory.json` classifies every published JSON asset and owns the public count vocabulary. It separates 8 dataset-object contracts, 9 classification-vocabulary contracts, 1 shared-types contract, and 1 derived viewer projection. The viewer projection is non-normative and presentation-only. The 18 contract file names match the logical entries in the `tidas-tools` schema lock, but the public directory is not an automatic mirror and the inventory does not claim structural or byte-for-byte equality.

Versioned releases are separate from that legacy baseline. `scripts/spec-pin.json` records the exact immutable `tidas-spec` archive, source revision, imported-source commit, and digests. The sync script verifies the archive's manifest and asset closure before atomically writing `public/spec/<version>/`; the build verifies the committed closure without requiring network access. A localized schema-version page links to the release index and explicitly keeps `/schemas/**` as the unversioned compatibility baseline until a later migration decision.

Localized section roots are real content pages as well as navigation folders. Each section `meta*.json` points `pagesIndex` at `index` and excludes `index` from its child list; `components/category-directory.tsx` resolves the current folder from `source.getPageTree(language)` and renders its children. This preserves existing URLs, removes folder/index duplicate labels, and makes new children discoverable without duplicating manual card lists.

Taxonomy schemas are identified by root `oneOf` branches that contain constant `#text`, `@catId` or `@classId`, and `@level` fields. They render as a bounded flat native table: only the name cell is indented, identifier and child-count columns remain aligned, branches are interactive, and leaves remain non-button rows. Search uses the same columns and adds the parent breadcrumb. Other schemas render as a lazy flat structure table whose branch labels prefer title, constants, enums, and references over ordinal names.

When every taxonomy identifier is a numeric dot path whose segment depth equals
its declared level, the viewer resolves each unique parent identifier at the
preceding level independently of `oneOf` order. Missing or ambiguous parents
remain unparented rows. Other schemes retain ordered-level interpretation,
including compact product identifiers and process groups such as `A → 01`.
This presentation policy preserves all source entries and sibling order; it does
not modify the published vocabulary or assert specification conformance.

The landing page uses Fumadocs neutral primitives and a TIDAS-specific system stack that presents LCA work requirements, data-entry rules, and reference data in beginner-facing language. Primary controls keep the accessible TIDAS brand purple as a solid color while supporting surfaces remain neutral; the system map and Schema tables are the deliberately custom product surfaces. Each locale links directly to its root glossary, which centralizes LCA terminology and separates structural checks from data quality, independent review, and named compliance claims.

The shared brand has one complete accessible name. Wide unconstrained navigation may show `TIDAS / TianGong Data System`; the fixed documentation sidebar and mobile header deliberately render `TIDAS` rather than clipping or ellipsizing part of the product name.

The four `content/docs/index*.mdx` sources render `components/docs-portal.tsx` inside the ordinary Fumadocs document layout. The portal preserves the document title and sidebar, then adds recommended entry points, a definition-to-operation system matrix, and representative Schema links. It shares the same three-part information hierarchy as the TianGong LCA documentation hub but exposes a distinct `data-docs-portal="tidas-system-hub"` and `data-docs-portal-map="tidas-system-matrix"` product signature instead of the LCA task route.

## Locale and URL model

- `/` is a static Chinese homepage, the Chinese canonical and `x-default`; browser visits to this neutral entry negotiate language.
- `/zh/`, `/en/`, `/de/`, and `/fr/` are generated explicit locale homepages. `generateStaticParams` includes all four; no explicit locale URL is negotiated.
- `/{lang}/docs/...` is the only documentation route family, and it keeps its locale segment in all four languages, including `zh`.
- The `/zh/` home remains valid navigation, with canonical `/`; it is excluded from alternates and sitemap. Hosting has no locale redirects.
- First-party links are locale-absolute. Static verification resolves every emitted href from the public URL of its source HTML, so a relative link cannot silently become a nested retired route.
- Dot-locale sources are independent; `fallbackLanguage` is disabled.
- Canonical metadata, hreflang links, sitemap alternates, search tags, and HTML language attributes must describe the same locale graph.
- Removed URL families receive 404. There is no compatibility copy or hosting redirect.

## Cross-repository handoffs

`/{lang}/docs/core-modules/data-relationships/` presents the general Model,
Process and Flow relationships. Its accessible static network distinguishes dataset
references, calculation/persistence/reuse and conditional provenance tracing; supporting evidence and
responsibility records are not quantity-flow edges. The selected specification
version remains authoritative. The TianGong LCA docs site retains the separate
`/{lang}/docs/overview/data-relationships/` platform Save/results workflow and
links to this conceptual explanation; neither site duplicates ownership of
software save behavior or specification semantics.

- `tidas` explains the specification and publishes Schema downloads.
- `tidas-tools` implements conversion, validation, import, export, and reproducible release behavior.
- `tidas-sdk` owns generated package surfaces.
- `lca-workspace` owns the final submodule pointer and cross-repository integration.

`public/schemas/**` is a deliberate published site surface, not an automatic mirror. Compare it explicitly with the maintained tool assets when refreshing schemas.

## Common misreads

- A green Next.js build does not prove links, images, hydration, localization, or page-size budgets; the repository gates do.
- Importing a large JSON Schema from MDX serializes it into HTML and RSC payloads even if the visible tree is collapsed.
- Locale-labelled English copies are not translations.
- A merged child PR does not complete workspace delivery.

The shared navigation and static homepage link to all five sibling TianGong sites (Portal, Prism, Docs, PCR, and LCDN). Chinese pages link to canonical sibling Chinese routes (`/` for static siblings Prism, Docs, and PCR; `/zh-CN/lca-database` for Portal; `/` for LCDN) rather than non-canonical `/zh/` aliases. For EN/ZH-only siblings (Prism and PCR), English, German, and French readers receive the English entry (`/en/`), with the destination language identified for German and French readers. These links do not create additional sibling locales or change TIDAS schemas, content ownership, or the four-language TIDAS site contract.

## Browser language preference

The static `/` artifact remains the Chinese canonical and `x-default` home. In a browser, only neutral `/` negotiates: a valid manually saved language in localStorage (`tiangong.manual-language`) wins, then the first supported `navigator.languages` entry (regional/script variants map to `zh`, `en`, `de`, or `fr`), then English. An empty language list uses `navigator.language`. Automatic selection never writes storage. Every explicit locale URL, including `/zh/` and `/zh/docs/**`, retains its language. Manual switching saves the chosen language and keeps the page path, query and fragment; every manual home destination is explicit `/{lang}/`. Storage access failures do not block navigation. `/zh/` renders Chinese with canonical `/` and is omitted from sitemap/hreflang to avoid advertising a duplicate. Hosting must not redirect it back to neutral `/`.
