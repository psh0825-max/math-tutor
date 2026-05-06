# 🔒 Security & API Review — 수학친구 (Math Tutor)

**Reviewed by:** Security Review Agent  
**Date:** 2026-03-22  
**Scope:** `app/api/`, `lib/`, `next.config.ts`, `.env` files  

---

## 🚨 CRITICAL Issues

### 1. Hardcoded API Key in Source Code
**File:** `app/api/solve-image/route.ts:4`  
**Severity:** 🔴 CRITICAL  
```ts
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'AIzaSyDgl1Ww5YqcFUBYzS36toESraEcxM9ipVA')
```
A real Gemini API key is hardcoded as a fallback. Anyone who reads the source (GitHub, build output, etc.) gets the key. This key can be used to make unlimited API calls at your expense.

**Fix:** Remove the hardcoded key entirely. Fail fast if `GEMINI_API_KEY` is not set:
```ts
const apiKey = process.env.GEMINI_API_KEY
if (!apiKey) throw new Error('GEMINI_API_KEY not configured')
const genAI = new GoogleGenerativeAI(apiKey)
```

### 2. GCP Project ID Hardcoded in Source Code
**File:** `app/api/chat/route.ts:4`  
**File:** `app/api/practice/route.ts:9`  
**Severity:** 🔴 CRITICAL  
```ts
const vertexAI = new VertexAI({ project: 'momoi-486213', location: 'asia-northeast3' })
```
The GCP project ID `momoi-486213` is hardcoded in two route files. While not a secret per se, combined with the leaked API key above, it exposes your billing identity and attack surface.

**Fix:** Use environment variable `GOOGLE_CLOUD_PROJECT` or similar.

---

## 🟠 HIGH Issues

### 3. No Input Validation / Schema Validation on Any API Route
**Files:** All `app/api/*/route.ts`  
**Severity:** 🟠 HIGH  

None of the 5 API routes validate their request bodies. All use raw `await req.json()` without Zod, yup, or any schema validation:

| Route | Expected Fields | Validation |
|-------|----------------|------------|
| `api/chat/route.ts:119` | `message, image, history, grade` | ❌ None |
| `api/practice/route.ts:150` | `grade, topic, problemType, count, mode` | ❌ None |
| `api/solve-image/route.ts:28` | `image, grade` | ⚠️ Only checks `!image` |
| `api/tts/route.ts:20` | `text` | ⚠️ Only checks `!text` |
| `api/wolfram/route.ts:7` | `query` | ⚠️ Only checks `!query` |

**Risks:**
- `count` in practice route accepts any number — an attacker can send `count: 1000` and generate massive AI token usage
- `history` array in chat route is unbounded — can send enormous arrays to inflate token costs
- `image` field accepts arbitrary base64 — no size limit check
- `grade` and `topic` are not validated against allowed values

**Fix:** Add Zod schemas for all routes. Example:
```ts
import { z } from 'zod'
const PracticeSchema = z.object({
  grade: z.string().max(10),
  topic: z.string().max(50),
  count: z.number().int().min(1).max(10).default(3),
  mode: z.enum(['ai', 'bank', 'hybrid']).default('ai'),
  problemType: z.enum(['multiple-choice', 'short-answer', 'fill-blank', 'mixed']).default('mixed'),
})
```

### 4. No Rate Limiting on Any API Route
**Files:** All `app/api/*/route.ts`  
**Severity:** 🟠 HIGH  

There is zero server-side rate limiting. The client-side "subscription" system (`lib/subscription.ts`) uses localStorage, which is trivially bypassed — just clear localStorage or call the API directly.

**Impact:** Any user (or bot) can:
- Spam the chat endpoint (each call = 1-4 Gemini API calls due to OCR + structure + verify pipeline)
- Generate unlimited practice problems
- Flood TTS/Wolfram endpoints

**Fix:** Implement server-side rate limiting using:
- `next-rate-limit`, `upstash/ratelimit`, or custom IP-based limiter
- Store rate limit state in Redis/KV, not localStorage

### 5. Unbounded AI API Cost Exposure
**File:** `app/api/chat/route.ts` (entire file)  
**Severity:** 🟠 HIGH  

A single chat request with an image triggers up to **4 separate Gemini API calls**:
1. `extractMathProblem()` — OCR (line 87-102)
2. `analyzeStructure()` — Structure analysis (line 63-82)
3. Main `generateContent()` — Chat response (line 149)
4. `verifySolution()` — Verification (line 153-158)

Each uses `gemini-2.5-flash` with generous `maxOutputTokens` (2048-8192). With no rate limiting, an attacker can trivially burn through your Vertex AI quota.

**Practice route** (`api/practice/route.ts`) also fires **2 API calls** per request:
1. Problem generation (line 231-240)
2. Verification (line 257-280)

**Estimated cost per request:**
- Chat with image: ~4 API calls × ~2K-8K tokens = significant cost
- Practice: ~2 API calls × ~8K tokens each

**Fix:** 
- Server-side rate limit (see #4)
- Add `maxOutputTokens` caps
- Consider caching common problem types
- Set Vertex AI budget alerts

### 6. Client-Side Subscription/Usage Enforcement Only
**File:** `lib/subscription.ts` (entire file)  
**Severity:** 🟠 HIGH  

The entire "Pro" subscription system is client-side localStorage:
```ts
// lib/subscription.ts:41
export function getSubscription(): Subscription {
  const raw = localStorage.getItem(SUB_KEY)
  ...
}
```

Any user can:
1. Open DevTools → `localStorage.setItem('mt-subscription', JSON.stringify({plan:'pro', activatedAt: Date.now(), expiresAt: null}))`  
2. Get "Pro" features for free
3. Bypass all daily usage limits

**No server-side verification exists.** The API routes don't check subscription status at all.

**Fix:** If you want to enforce limits, do it server-side. At minimum, add IP-based rate limiting on the API routes.

---

## 🟡 MEDIUM Issues

### 7. Inconsistent API Client Usage Between Routes
**Files:** `app/api/chat/route.ts:1-4` vs `app/api/solve-image/route.ts:1-3`  
**Severity:** 🟡 MEDIUM  

- `chat/route.ts` and `practice/route.ts` use `@google-cloud/vertexai` (Vertex AI SDK, service account auth)
- `solve-image/route.ts` uses `@google/generative-ai` (Gemini API key auth)

This means two different auth mechanisms and potentially two different billing paths. The solve-image route uses the leaked API key, while chat/practice use Vertex AI service account.

**Fix:** Standardize on one SDK. Prefer Vertex AI with service account (no API key needed).

### 8. Error Messages May Leak Internal Details
**File:** `app/api/tts/route.ts:30`  
**Severity:** 🟡 MEDIUM  

```ts
console.error('Chirp3 failed, trying Neural2:', await r.text())
```
While `console.error` only goes to server logs (not client), the error response from Google TTS may contain internal project details. If logging is exported to a monitoring service, this could leak.

Other routes are better — they return generic error messages to clients. But all routes do `console.error` with the full error object:
- `chat/route.ts:162` — `console.error('Chat error:', error)`
- `practice/route.ts:289` — `console.error('Practice API error:', error)`

**Fix:** Sanitize logged errors; never log full response bodies from upstream APIs.

### 9. `readFileSync` at Module Top Level
**File:** `app/api/practice/route.ts:7-12`  
**Severity:** 🟡 MEDIUM  

```ts
let problemBank: any[] = []
try {
  const bankPath = join(process.cwd(), 'public', 'problem-bank.json')
  problemBank = JSON.parse(readFileSync(bankPath, 'utf-8'))
```

Reading from `public/` directory at startup with `readFileSync`. The `public/problem-bank.json` file is also directly accessible at `https://your-domain/problem-bank.json` — meaning all problem answers are publicly downloadable.

**Fix:** Move `problem-bank.json` out of `public/` to a `data/` directory that isn't served statically.

### 10. No CORS Configuration
**File:** `next.config.ts`  
**Severity:** 🟡 MEDIUM  

No CORS headers are configured. Next.js API routes accept requests from any origin by default. This means any website can call your API endpoints (CSRF-like attacks).

**Fix:** Add CORS middleware or check `Origin`/`Referer` headers in API routes.

### 11. No Content-Length / Payload Size Limit
**Files:** All API routes  
**Severity:** 🟡 MEDIUM  

Base64 images can be huge. The `chat/route.ts` and `solve-image/route.ts` accept raw base64 image data without any size check. An attacker could send a 100MB base64 payload.

**Fix:** Add Next.js body size limit in `next.config.ts`:
```ts
export const config = {
  api: { bodyParser: { sizeLimit: '4mb' } }
}
```
Or validate image size before processing.

### 12. `fs.readFileSync` Path Traversal Potential
**File:** `app/api/practice/route.ts:8`  
**Severity:** 🟡 MEDIUM  

While the path is hardcoded (`join(process.cwd(), 'public', 'problem-bank.json')`), this is safe currently. But if future changes allow user input to influence the path, it becomes exploitable. Note for future development.

---

## 🟢 LOW Issues

### 13. No Authentication System
**Severity:** 🟢 LOW (for current use case)  

There is no user authentication. All data is localStorage-based. This is acceptable for a free educational PWA, but means:
- No way to track abuse per-user
- No way to persist data across devices
- "Pro" subscriptions are unenforceable (see #6)

**Recommendation:** If monetization is planned, authentication is mandatory (NextAuth.js, Clerk, Supabase Auth).

### 14. localStorage XSS Surface
**File:** `lib/storage.ts`, `lib/wrong-notes.ts`, `lib/analytics.ts`, `lib/learning-progress.ts`, `lib/subscription.ts`  
**Severity:** 🟢 LOW  

All user data is stored in localStorage via `JSON.parse`/`JSON.stringify`. While this is standard practice:
- Data is read with `JSON.parse()` which is safe
- Data is never injected as raw HTML (React auto-escapes)
- No `dangerouslySetInnerHTML` usage detected in lib files

The XSS risk is low because React's rendering model escapes content by default. However, if any component uses `dangerouslySetInnerHTML` with stored data, it would be exploitable.

### 15. No Environment Variable Validation at Startup
**File:** `.env.example`  
**Severity:** 🟢 LOW  

Only `GEMINI_API_KEY` is listed in `.env.example`, but the app also needs:
- `WOLFRAM_APP_ID` (used in `api/wolfram/route.ts:3`)
- GCP service account credentials (for Vertex AI)
- GCP metadata server access (for TTS)

**Fix:** Add a startup validation script or use `@t3-oss/env-nextjs`:
```ts
import { createEnv } from '@t3-oss/env-nextjs'
export const env = createEnv({
  server: {
    GEMINI_API_KEY: z.string().min(1),
    WOLFRAM_APP_ID: z.string().optional(),
    GOOGLE_CLOUD_PROJECT: z.string().min(1),
  },
})
```

### 16. GCS Bucket URL Publicly Referenced
**File:** `app/api/practice/route.ts:16`  
**Severity:** 🟢 LOW  

```ts
const IMAGE_BASE_URL = 'https://storage.googleapis.com/math-tutor-images-aihub/images'
```
The GCS bucket name `math-tutor-images-aihub` is exposed. Ensure the bucket has proper IAM policies (public-read is OK for images, but no write access).

### 17. Wolfram API Key Graceful Degradation
**File:** `app/api/wolfram/route.ts:3`  
**Severity:** 🟢 LOW (actually good)  

```ts
const WOLFRAM_APP_ID = process.env.WOLFRAM_APP_ID || ''
```
This is handled well — returns a 503 with helpful message if not configured. No hardcoded key.

---

## 📊 Summary

| Severity | Count | Key Issues |
|----------|-------|-----------|
| 🔴 CRITICAL | 2 | Hardcoded API key, GCP project ID exposure |
| 🟠 HIGH | 4 | No input validation, no rate limiting, unbounded API costs, client-only auth |
| 🟡 MEDIUM | 6 | Inconsistent SDKs, error leaks, public problem bank, no CORS, no payload limits |
| 🟢 LOW | 5 | No auth, localStorage XSS (low risk), env validation, GCS bucket |

## 🎯 Priority Fix Order

1. **IMMEDIATE:** Remove hardcoded API key from `solve-image/route.ts:4` — rotate the exposed key NOW
2. **IMMEDIATE:** Move GCP project ID to env vars
3. **This Week:** Add Zod input validation to all 5 API routes
4. **This Week:** Add server-side rate limiting (IP-based at minimum)
5. **This Week:** Cap `count` parameter and `history` array length
6. **This Sprint:** Move `problem-bank.json` out of `public/`
7. **This Sprint:** Standardize on Vertex AI SDK
8. **This Sprint:** Add CORS and payload size limits
9. **Future:** Implement real auth if Pro subscriptions are planned
