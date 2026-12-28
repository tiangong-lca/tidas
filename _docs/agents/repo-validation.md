---
title: tidas Validation Guide
docType: guide
scope: repo
status: active
authoritative: false
owner: tidas
language: en
whenToUse:
  - when a TIDAS site change is ready for proof
  - when deciding the minimum checks for content, Schema, UI, localization, metadata, or publication changes
  - when writing PR validation evidence
whenToUpdate:
  - when canonical commands, page budgets, browser coverage, or publication checks change
checkPaths:
  - _docs/agents/repo-validation.md
  - package.json
  - .nvmrc
  - scripts/build.mjs
  - scripts/check-env.mjs
  - scripts/check-env.test.mjs
  - scripts/content-contract.test.mjs
  - scripts/toolchain-contract.test.mjs
  - scripts/verify-out.mjs
  - scripts/verify-site.mjs
  - content/schema-inventory.json
  - content/docs/**
  - public/schemas/**
  - app/**
  - components/**
  - .github/workflows/**
lastReviewedAt: "2026-12-28"
lastReviewedCommit: "9edf2d14e536a9b009288833c8a559decd67d519"
lastReviewedNote: "TIDAS #134: reviewed Tier-3 audit fixes adding compare-tidas-spec unit tests, explicit-archive fail-fast tests, offline public/schemas SHA-256 checks, split sync negative tests, 4-locale retired-path verification, Windows verify-site fixes, and Algolia/dead-asset removal."
related:
  - ../../AGENTS.md
  - ../../.docpact/config.yaml
  - ./repo-architecture.md
  - ../../README.md
---

Historical review note, 2026-08-25: Issue #56 made exact Node 24.19.0, pnpm 11.23.0, and TypeScript 7.0.2 checks, full Node contracts, local markdownlint, and immutable CI setup required proof.

## Default baseline

Run from the repository root:

```bash
pnpm lint
pnpm typecheck
DEPLOY_ENV=ci \
CANONICAL_ORIGIN=http://localhost:3000 \
NEXT_PUBLIC_SEARCH_MODE=static \
pnpm build
```

`pnpm build` runs the bounded Node 24 and exact package-tool environment contract, all toolchain tests, static export, output contract, and site-quality gate. A green compile without the final gates is incomplete proof. Run `pnpm test` or the named `test:env`, `test:content`, `test:toolchain`, and `test:seo` commands for focused early feedback; they need not be repeated separately when running the full baseline because build already runs the complete suite.

The build-owned native image regression resolves Sharp through the installed Next dependency context and fails when that native dependency cannot load, even though OG rendering can fall back to WASM. It checks bounded, in-memory SVG resize/PNG pixels, RGBA PNG and lossless WebP metadata and exact decoded pixels, plus malformed-input rejection without network or fonts. Its diagnostics record Node, platform, architecture, resolved Sharp and libvips identities; results qualify only the platform actually running the suite.

The canonical suite also runs `scripts/schema-taxonomy.test.mjs`. It checks real
elementary entries appended after unrelated groups, reordered dotted inputs,
missing or ambiguous parents, and compatibility with undotted product/process
identifiers. Browser evidence must still verify the actual hierarchy, lazy
expansion, search, keyboard access, alignment and rendering budgets below.

## Change matrix

| Change | Required proof |
| --- | --- |
| prose or navigation | `pnpm test:content`, lint, full build, generated-link gate, spot-check affected locale pages |
| section index or Schema inventory | `pnpm test:content`, full build, verify folder/index de-duplication in all locales, reconcile every public JSON asset and 8/9/1/1 roles, confirm the viewer projection is non-normative |
| versioned specification release | fixed-archive sync and verify, tracked-output verify without network, `pnpm test`, lint, typecheck, full build, and confirm the index's digest/reference closure plus four localized entry pages |
| German or French translation | lint, full build, compare source meaning, verify no English body copy remains, inspect navigation and search in that locale |
| site UI or responsive layout | baseline plus browser screenshots at 390, 1440, 1633, 2048, and 2560 widths, light and dark themes, keyboard focus, no horizontal overflow |
| root or language behavior | run locale-preference tests; verify neutral `/` selects stored manual preference, then ordered browser languages, then English; explicit homes/deep links retain language; manual switches preserve query/hash and survive a fresh root visit; blocked storage still permits navigation |
| Schema explorer | baseline plus generic structure and taxonomy interaction checks, raw download, error state, search cap, lazy expansion, and the budgets below |
| media | full build image gate plus light/dark browser inspection |
| metadata, sitemap, robots, search, or OG | inspect generated HTML/endpoints and verify canonical, alternate, locale, commit, and environment consistency |
| canonical home, explicit `/zh/`, or alternate resolution | baseline plus `pnpm test:seo`; confirm `out/zh/index.html` is Chinese with canonical `/`, no alternate or sitemap entry names `/zh/`, and hosting has no locale redirects |
| page summary or description coverage | baseline; read the `verify:out` authored/derived/unresolved measurement and its sorted unresolved URL list. Unresolved pages are editorial debt, never a build failure and never an auto-noindex |
| breadcrumb or structured data | baseline; `verify-site` requires valid `WebSite` JSON-LD on homes, `TechArticle` JSON-LD on doc pages (both referencing `https://www.tiangong.earth/#organization`), and ordered, absolute `BreadcrumbList` targets that resolve to real exported pages |
| publication config | baseline with the same environment variables configured in EdgeOne; inspect `edgeone.json` and PR validation workflow |
| toolchain, package manager, environment checker, or CI actions | clean frozen install, `pnpm test:env`, `pnpm test:toolchain`, lint, typecheck, and full build; require Node `>=24.18.0 <25`, exact pnpm `11.24.0`, exact TypeScript `7.0.2`, EdgeOne `24.18.0`, local `.nvmrc` major `24`, and reviewed executable action commits |
| search-console ownership marker | build with `BAIDU_SITE_VERIFICATION` set and confirm `verify:out` reports the exact marker on the document heads; build without it and confirm the same gate reports absence across every page. Neither run may print the value |
| repository docs or Docpact | strict config validation, coverage, list-rules, route, governed diff lint, and review marks when required |

Dependency proposals reuse the existing PR workflow and baseline. A lockfile-only
change requires compatibility validation but no automatic review stamps in
runtime documents; manifest, source, toolchain and specification changes keep
their semantic rules. See [dependency maintenance](./dependency-maintenance.md)
for bounded discovery and the live merge-authority check before bot intake.

## Static site gates

`scripts/verify-out.mjs` checks the build/output contract, including system endpoints, commit/digest evidence, locale counts, language attributes, robots behavior, and internal-path exclusion. It also checks the optional search-console ownership marker: when `BAIDU_SITE_VERIFICATION` is set the exact value must appear on the probed document heads, and when it is unset no page may carry the marker at all. The gate reports presence, absence or a mismatch, and never echoes the value. It also requires the explicit `/zh/` home to be exported with the same `/` canonical as the root, that `edgeone.json` has no locale redirects, that the sitemap omits `lastmod` and never names the alias, that every sitemap URL and alternate resolves to a real artifact, that the retired `/docs/intro/**` shapes stay absent, and that every source page exports an artifact. It measures page summaries from the artifacts as authored, derived, or unresolved, and prints the unresolved URLs as advisory editorial debt that blocks nothing.

`scripts/verify-site.mjs` checks:

- every generated first-party page and media link resolves;
- relative, root-absolute, and same-origin absolute links resolve from the public URL of their source page, and every internal fragment names a real target element;
- public MDX contains no path-relative document link, and retired `/docs/intro/integration/**` or `/docs/intro/use-case/**` targets fail the build;
- public MDX does not contain raw `<a>` or `<p>` hydration hazards;
- public MDX does not depend on GitHub user-attachment URLs whose build-time image probing can make exports nondeterministic;
- Schema pages do not contain anonymous `oneOf N` labels;
- Schema HTML is at most 300,000 bytes;
- a Schema page contains fewer than 500 rendered buttons and 6,000 static elements.
- the TIDAS identity, system-map signature, flat taxonomy-table markers, and gradient- and shadow-free custom CSS contract remain present.
- all four documentation roots retain the TIDAS system-hub and system-matrix markers.
- every page that declares an hreflang alternate declares the same set in the HTML and in the sitemap, and each target resolves to a real exported file; a page declaring none, or a check that would inspect zero pages, fails rather than passing silently;
- every `WebSite`, `TechArticle`, and `BreadcrumbList` JSON-LD payload is valid JSON: locale homes emit `WebSite` and documentation pages emit `TechArticle` referencing `https://www.tiangong.earth/#organization`, and every `BreadcrumbList` uses ordered `ListItem` entries whose absolute URLs resolve to real exported pages;
- every locale home renders static SSR `<a href>` links to all five required sibling hosts (`www`, `prism`, `docs`, `pcr`, `lcdn`) and no exported page links to non-canonical Chinese `/zh/` aliases on static siblings.

`scripts/content-contract.test.mjs` checks the source-side contracts that must fail before static generation: substantive four-locale section indexes, `pagesIndex` de-duplication, page-tree-derived directories, responsive brand labels, complete Schema inventory coverage and role counts, offline SHA-256 parity of all 18 normative `public/schemas/*.json` files and `tidas_data_types_viewer.json` against `content/tidas-spec-source.json`, viewer derivation boundaries, CLI release authority, locale-preserving platform links, beginner-facing homepage and inventory language, four root glossaries, and the boundary between automated checks and professional LCA judgement.

For the loaded taxonomy page, browser proof must also show:

- at least the elementary and product taxonomies expose `[data-schema-taxonomy]`;
- fewer than 6,000 live DOM nodes and 500 buttons;
- document height below 30,000px;
- search renders no more than 50 results;
- collapsed branches do not materialize their descendants;
- every taxonomy ID column has one stable horizontal position regardless of hierarchy depth;
- hierarchy indentation affects the name cell only, leaf rows are not buttons, and search results retain ID, label, and parent breadcrumb;
- `const`, `$ref`, tuple items, and semantic union labels are visible in the generic explorer.
- required structure rows keep the disclosure SVG and field-name text vertically aligned within 2px, with a disclosure hit target of at least 24×24px.

## Browser smoke

Use Playwright or the in-app browser against the current static build or development server. Record:

1. root homepage, one normal document, and the flows Schema page;
2. desktop and mobile viewport screenshots;
3. dark-theme media and contrast;
4. console errors, failed network requests, and hydration warnings;
5. keyboard access to navigation, language, search, Schema load, taxonomy expand, and search results.

The browser smoke should traverse every sitemap page when content structure changes. Any console error, failed first-party asset, invalid nesting warning, or horizontal overflow is a failure.

For documentation-root changes, inspect every locale at 390px and 1440px, then the shared layout at 1633px, 2048px, and 2560px in light and dark themes. Every `[data-docs-portal]` link must stay within the current locale, resolve successfully, remain visible on mobile, and the page must have no horizontal overflow.

## PR evidence

Record the commands that ran, the browser viewports/themes checked, relevant page budgets, locale coverage, and whether published schemas changed independently of executable assets in `tidas-tools`.

## Docpact proof

Use the workspace wrapper with an absolute repository root:

```bash
/Users/davidli/projects/workspace/scripts/docpact validate-config --root "$PWD" --strict
/Users/davidli/projects/workspace/scripts/docpact coverage --root "$PWD" --format json
/Users/davidli/projects/workspace/scripts/docpact list-rules --root "$PWD" --format json
```

After coding, run governed diff lint against the task base and inspect individual diagnostics before recording review evidence.

## Generated shared SEO checker

The workspace source repository is private. Public CI runs the generated
`scripts/vendor/workspace-seo/check.py` snapshot locally, verifies its SHA-256
against `manifest.json`, and retains the JSON report. It does not fetch a private
GitHub Action or require a PAT. The snapshot is maintained only in workspace
source; do not edit its generated bytes in this repository. Its files use LF
checkout rules so the receipt is portable. Python 3.10 or later is sufficient.

From an authorized workspace checkout, update or verify this consumer with
`python3 scripts/seo/export.py --commit <reviewed-full-sha> --target <child-root>`
(add `--check` for read-only exact-source verification). The public CI hash
check proves local integrity, not the private source identity; workspace
integration additionally compares the selected Git blob.

Run the browser regression against a served static export with `node scripts/test-locale-browser.mjs <preview-origin>`. It uses an existing Playwright installation; set `PLAYWRIGHT_MODULE` to its absolute module entry when the package is outside the repository. The thirteen desktop/mobile cases cover real language-switcher clicks, new tabs, regional preferences, query/fragments, explicit Chinese homes and documents, storage getter/read/write failures, and browser back/forward.
