# Responsive Blog Editorial Layout

A static editorial article page built for the responsive blog layout technical test. The app uses React, TypeScript, Vite, and Tailwind CSS with local typed content, semantic landmarks, mobile-first layout, and a desktop sticky sidebar.

## Commands

```bash
npm install
npm run dev
npm run test
npm run build
npm run preview
```

Optional layout verification, after `npm run build` and while preview is running:

```bash
npm run preview -- --host 127.0.0.1 --port 4173
npm run test:layout
```

`test:layout` uses Google Chrome headless through the Chrome DevTools Protocol. Set `CHROME_BIN` if Chrome is installed somewhere other than `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`, and set `LAYOUT_CHECK_URL` if preview uses a different URL.

## Architecture

- `src/content/article.ts` holds typed local article data, author metadata, tags, related links, cover image metadata, and `deriveTocItems`.
- `src/App.tsx` composes the page shell, header, theme toggle, article, sidebar, author card, table of contents, tag list, related links, and footer.
- `src/styles.css` defines Tailwind layers, base document styles, reduced-motion behavior, and shared focus styling.
- `scripts/verify-layout.mjs` runs no-dependency browser checks for viewport overflow, sidebar stacking/sticky behavior, first keyboard focus, and unexpected third-party resources.

The table of contents is derived from structured heading blocks so labels and anchors stay tied to article content. Article blocks render as React elements rather than raw HTML, avoiding `dangerouslySetInnerHTML`.

## Responsive Behavior

- Mobile and tablet widths use a single-column document flow with the article before the sidebar.
- Desktop widths use a two-column CSS grid with the article and sticky sidebar side by side.
- Article text is constrained to readable line lengths, while code blocks use contained horizontal scrolling.
- Long copy, labels, tags, and links use wrapping classes so they do not create page-level horizontal overflow.

## Accessibility

- Includes a skip link to the `main` landmark.
- Uses semantic `header`, `main`, `article`, `aside`, `nav`, and `footer` landmarks.
- Uses one `h1`, hierarchical headings, semantic `time`, meaningful cover image alt text, and visible `focus-visible` styles.
- The scroll-synced table of contents uses `IntersectionObserver`, `aria-current="location"`, and a non-color-only active indicator.
- The dark mode toggle is a keyboard-reachable button with `aria-label`, `aria-pressed`, and `color-scheme` updates.
- Smooth scrolling is disabled for users who prefer reduced motion.

## Security and Privacy

- No backend, analytics, credentials, secrets, storage, or runtime data fetching.
- No `eval`, script injection, or unsanitized HTML rendering.
- External new-tab links use `rel="noopener noreferrer"`.
- The cover image is a local asset in `public/`, so the production page does not rely on remote image requests.

## Trade-Offs and Limitations

- Content is static local data rather than Markdown or a CMS pipeline, which keeps the exercise focused and safe but less author-friendly.
- Scroll sync and dark mode are implemented as the selected optional bonuses.
- Dark mode is intentionally not persisted to local/session storage; it resets on reload to keep the privacy footprint minimal.
- Live deployment is not implemented.
- The layout verification script depends on a local Chrome installation and is intended as reviewer support, not a replacement for human design review.
- Formal automated contrast auditing is not included; colors were selected from high-contrast Tailwind pairs and reviewed during implementation.
