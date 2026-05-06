# 수학친구 (Math Tutor) — Performance, SEO & Build Review

**Reviewer:** Performance/SEO/Build Agent  
**Date:** 2026-03-22  
**Severity Scale:** 🔴 Critical | 🟠 High | 🟡 Medium | 🔵 Low | ⚪ Info

---

## 🔴 CRITICAL Issues

### 1. Hardcoded API Key in Source Code
- **File:** `app/api/solve-image/route.ts:4`
- **Issue:** Gemini API key is hardcoded as a fallback string:
  ```ts
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'AIzaSyDgl1Ww5...')
  ```
- **Risk:** Anyone who inspects the repo or build output can steal the API key. This will be billed to your Google Cloud account.
- **Fix:** Remove the hardcoded fallback. Use only `process.env.GEMINI_API_KEY` and throw an error if missing.

### 2. Massive `problem-bank.json` Served as Static Asset (~40 MB)
- **File:** `public/problem-bank.json` (40,876 KB)
- **Issue:** This ~40 MB JSON file is served from `public/` and likely fetched client-side. It will massively slow initial load and burn mobile data.
- **Fix:** Move to a server-side data source (API route, database, or pre-split chunks). At minimum, split by grade/topic and lazy-load only what's needed.

### 3. 132,821 AIHub Data Files in `data/aihub/`
- **File:** `data/aihub/` directory
- **Issue:** Over 130K JSON files shipped with the project. Even if not directly served, they inflate deployment size and may slow build/deploy on Vercel (Vercel has file count limits: 100K for serverless).
- **Fix:** Move to external storage (GCS bucket, database) and serve via API. Do NOT include in deployment bundle.

---

## 🟠 HIGH Issues

### 4. No `next/image` Usage — All Images Are Raw `<img>` Tags
- **Files:** `app/page.tsx:164` (`<motion.img>`), `components/ui/Card.tsx`, badge/avatar images
- **Issue:** 30 PNG images in `public/` averaging 1,000 KB each (total ~30 MB). None use Next.js `<Image>` component. No automatic WebP/AVIF conversion, no responsive srcsets, no lazy loading optimization.
- **Fix:** Replace `<img>` and `<motion.img>` with `next/image` (wrap with `motion()` if animation needed). This alone could cut image payload by 60-80%.

### 5. No Per-Page Metadata (SEO)
- **Files:** All `app/*/page.tsx` files
- **Issue:** Only `app/layout.tsx` exports metadata. No individual page has `export const metadata` or `generateMetadata`. This means:
  - All pages share the same title/description
  - Google Search Console will show duplicate meta descriptions
  - Social shares from `/practice` or `/solve` pages will show generic info
- **Fix:** Add `export const metadata: Metadata` to each page with unique title/description.

### 6. No `sitemap.xml` or `robots.txt`
- **Files:** Missing `app/sitemap.ts` and `app/robots.ts` (or static equivalents)
- **Issue:** Search engines can't efficiently discover pages. No crawl directives.
- **Fix:** Create `app/sitemap.ts` and `app/robots.ts` using Next.js conventions.

### 7. PWA Manifest Missing Required Icon Sizes
- **File:** `public/manifest.json`
- **Issue:** Only one icon entry: `{"src": "/icon.svg", "sizes": "any", "type": "image/svg+xml"}`. Missing:
  - 192×192 PNG (required for Android install prompt)
  - 512×512 PNG (required for splash screen)
  - `purpose: "maskable"` icon variant
- **Note:** `icon-512.png` exists in `public/` but is NOT referenced in manifest. `icon-192.png` doesn't exist at all (but `apple-touch-icon` in layout.tsx references it).
- **Fix:** Add proper icon entries to manifest.json referencing the existing `icon-512.png` and create a 192px variant.

### 8. No Service Worker — PWA Won't Work Offline
- **Files:** No `public/sw.js`, no `next-pwa` config, no service worker registration
- **Issue:** manifest.json is present but without a service worker, the app:
  - Won't pass Chrome's installability criteria
  - Has zero offline capability
  - Won't cache static assets
- **Fix:** Add `next-pwa` or `@serwist/next` to enable service worker generation.

---

## 🟡 MEDIUM Issues

### 9. KaTeX CSS Loaded Globally via CDN (Render-Blocking)
- **File:** `app/layout.tsx:30-33`
- **Issue:** KaTeX CSS (~25 KB gzipped) loaded from CDN as a render-blocking `<link rel="stylesheet">` in `<head>` for ALL pages, including those that don't use math rendering (privacy, terms, settings).
- **Positive:** KaTeX JS is dynamically imported in `MathRenderer.tsx:7` — good lazy loading pattern.
- **Fix:** Load KaTeX CSS conditionally or use `media="print" onload="this.media='all'"` trick. Consider self-hosting for reliability.

### 10. Pretendard Font Loaded from CDN (Reliability Risk)
- **File:** `app/layout.tsx:34-37`
- **Issue:** Font loaded from `cdn.jsdelivr.net`. If CDN is down, text rendering degrades. Also, no `font-display` control.
- **Fix:** Consider `next/font` for self-hosted font with automatic `font-display: swap` and preload.

### 11. No Code Splitting / Dynamic Imports for Heavy Pages
- **Files:** All page components
- **Issue:** Only one dynamic import in the entire project (`katex` in MathRenderer). Heavy pages like `/learn` (camera + chat + KaTeX + gamification) load everything upfront.
- **Fix:** Use `next/dynamic` for:
  - `ConfettiEffect` (only needed on success)
  - `CameraInput` (only needed on /solve and /learn)
  - `TopicChart` (only on /profile, /progress)
  - `OnboardingFlow` (only on first visit to /profile)

### 12. Framer Motion Imported in 11+ Components
- **Files:** See list below
- **Issue:** `framer-motion` is ~100 KB min+gz. It's imported in 11+ files including `Skeleton.tsx` and `Badge.tsx`. Framer Motion v12 does tree-shake, but `AnimatePresence` in `BottomNav.tsx` pulls in significant additional code. Every page loads BottomNav → every page pays the framer-motion cost.
- **Fix:** Consider `motion/react` (lightweight subset) for simple animations. Use CSS animations for `Skeleton.tsx` pulsing. Evaluate if `AnimatePresence` is truly needed in BottomNav.

### 13. No Canonical URLs in Metadata
- **File:** `app/layout.tsx:4-17`
- **Issue:** Open Graph metadata lacks `url` field. No `metadataBase` set in layout, so OG images and canonical URLs won't resolve properly.
- **Fix:** Add `metadataBase: new URL('https://your-domain.com')` and `alternates: { canonical: '/' }` to layout metadata.

### 14. No Open Graph Image
- **File:** `app/layout.tsx:11-14`
- **Issue:** OG tags have title/description but no `images` property. Social media shares will show no preview image.
- **Fix:** Create a 1200×630 OG image and add to metadata.

### 15. Google Cloud Project ID Hardcoded
- **File:** `app/api/chat/route.ts:4`
  ```ts
  const vertexAI = new VertexAI({ project: 'momoi-486213', location: 'asia-northeast3' })
  ```
- **Issue:** Project ID in source code. Less critical than API key but still a hygiene issue.
- **Fix:** Move to environment variable: `process.env.GCP_PROJECT_ID`.

---

## 🔵 LOW Issues

### 16. No ESLint / Prettier Configuration
- **Files:** Missing `.eslintrc.*`, `eslint.config.*`, `.prettierrc*`
- **Issue:** No linting or formatting enforcement. Code quality will drift over time.
- **Fix:** Add `eslint.config.mjs` with `@next/eslint-plugin-next` and a `.prettierrc`.

### 17. No `not-found.tsx` Custom 404 Page
- **File:** Missing `app/not-found.tsx`
- **Issue:** Users hitting invalid URLs see Next.js default 404. Missed branding opportunity.
- **Fix:** Create a styled 404 page matching the app theme.

### 18. `userScalable: false` Accessibility Concern
- **File:** `app/layout.tsx:22`
  ```ts
  userScalable: false,
  ```
- **Issue:** Prevents pinch-to-zoom, which is an accessibility violation (WCAG 1.4.4). Some app stores may flag this.
- **Fix:** Remove `userScalable: false` or set `maximumScale: 5`.

### 19. Theme Color Mismatch
- **Files:** `app/layout.tsx:23` (`themeColor: '#10B981'` emerald) vs `public/manifest.json` (`theme_color: '#6c5ce7'` purple)
- **Issue:** Different theme colors between viewport meta and PWA manifest will cause inconsistent address bar/splash screen colors.
- **Fix:** Align to one consistent brand color.

### 20. `suppressHydrationWarning` on `<html>`
- **File:** `app/layout.tsx:27`
- **Issue:** Used to suppress theme script mismatch — this is acceptable and common practice. However, if it's hiding OTHER hydration bugs, they'll be invisible.
- **Severity:** ⚪ Info — acceptable pattern for theme switching.

### 21. No `loading.tsx` Files for Streaming/Suspense
- **Files:** Missing `app/*/loading.tsx`
- **Issue:** No loading states for page transitions. Users see nothing during navigation.
- **Fix:** Add `loading.tsx` files with skeleton UIs to leverage Next.js streaming.

---

## ⚪ INFO / Positive Notes

### ✅ What's Done Well
1. **TypeScript strict mode enabled** (`tsconfig.json` → `"strict": true`) ✅
2. **Standalone output** configured (`next.config.ts` → `output: 'standalone'`) — good for Docker/Cloud Run ✅
3. **KaTeX lazy-loaded** via dynamic `import()` in `MathRenderer.tsx:7` ✅
4. **Confetti is CSS-only** — no heavy `canvas-confetti` dependency ✅
5. **`lang="ko"`** set on `<html>` element ✅
6. **Apple touch icon** configured ✅
7. **Remote image patterns** properly configured in `next.config.ts` ✅
8. **Incremental TypeScript** enabled ✅

---

## 📊 Deployment Readiness (Vercel)

| Check | Status | Notes |
|-------|--------|-------|
| `next build` | ⚠️ Likely succeeds | But may hit size limits with `data/aihub/` |
| Environment vars | 🔴 Needs setup | `GEMINI_API_KEY`, `WOLFRAM_APP_ID`, GCP project |
| File count limit | 🔴 Exceeds 100K | 132K+ files in `data/aihub/` |
| Bundle size | 🟠 Concerning | 40 MB problem-bank + unoptimized images |
| Serverless functions | ✅ OK | API routes are standard Next.js |
| Edge compatibility | ✅ OK | No Node.js-specific APIs in client code |

### Verdict: **NOT deployable to Vercel as-is**
- 🔴 `data/aihub/` exceeds file limits → must be externalized
- 🔴 `public/problem-bank.json` (40 MB) will cause slow deployments and high bandwidth
- 🔴 Hardcoded API key must be removed before any deployment

---

## 🎯 Recommended Priority Order

1. **🔴 Remove hardcoded API key** (security — immediate)
2. **🔴 Externalize `data/aihub/` and `problem-bank.json`** (deployment blocker)
3. **🟠 Add `next/image`** for all public PNG images (performance — biggest user-facing impact)
4. **🟠 Complete PWA manifest + add service worker** (installability)
5. **🟠 Add per-page metadata + sitemap + robots.txt** (SEO)
6. **🟡 Add dynamic imports** for heavy components (bundle size)
7. **🟡 Self-host fonts, optimize KaTeX CSS loading** (reliability)
8. **🔵 Add ESLint, Prettier, 404 page, loading states** (polish)

---

*Report generated by Performance/SEO/Build Review Agent*
