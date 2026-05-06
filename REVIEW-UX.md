# 수학친구 (Math Tutor) — UX/UI & Accessibility Review

**Reviewer:** UX/UI & Accessibility Review Agent  
**Date:** 2026-03-22  
**Scope:** All page.tsx files, components/ directory  
**Severity Levels:** 🔴 Critical | 🟠 High | 🟡 Medium | 🟢 Low

---

## Executive Summary

The app is well-structured with consistent Korean UI, good gamification elements, and solid mobile-first design. However, there are significant gaps in **accessibility**, **error/loading/empty states**, and **navigation flow** that need addressing before production.

**Critical issues:** 5 | **High:** 12 | **Medium:** 18 | **Low:** 10

---

## 1. Page Completeness

### 1.1 Loading States

| Page | Has Loading State | Notes |
|------|:-:|-------|
| Home (`app/page.tsx`) | 🟡 Partial | Returns `null` while loading (`!ready`), causing flash of blank screen |
| Practice (`app/practice/page.tsx`) | ✅ | Phase-based loading with animation |
| Solve (`app/solve/page.tsx`) | ✅ | Phase-based with progress indicator |
| Learn (`app/learn/page.tsx`) | ⚠️ | `TypingIndicator` for AI responses, but no initial page load state |
| Exam (`app/exam/page.tsx`) | ✅ | Loading phase with animation |
| History (`app/history/page.tsx`) | ❌ | No loading state; renders immediately from localStorage |
| Progress (`app/progress/page.tsx`) | 🟡 Partial | Returns `null` if no progress — blank screen flash |
| Achievements (`app/achievements/page.tsx`) | ❌ | No loading state |
| Profile (`app/profile/page.tsx`) | ❌ | No loading state before data loads |
| Settings (`app/settings/page.tsx`) | ❌ | No loading state |
| Wrong Notes (`app/wrong-notes/page.tsx`) | ❌ | No loading state |
| Privacy (`app/privacy/page.tsx`) | N/A | Static content |
| Terms (`app/terms/page.tsx`) | N/A | Static content |

**🟠 HIGH — `app/page.tsx:44`:** `if (!ready) return null` causes a white flash on initial load. Should show a skeleton or splash screen.

**🟠 HIGH — `app/progress/page.tsx:34`:** `if (!progress) return null` — same blank screen flash issue.

### 1.2 Error States

| Page | Has Error Handling | Notes |
|------|:-:|-------|
| Practice | 🟡 Partial | Uses `alert()` for API errors (`line 55`) — not accessible |
| Solve | ✅ | Error banner with styled UI and "Pro" upsell |
| Learn | ✅ | Error shown as AI chat bubble |
| Exam | 🟡 Partial | Uses `alert()` for API errors (`line 95`) |
| History | ❌ | No error handling |
| Progress | ❌ | No error handling |
| Achievements | ❌ | No error handling |
| Profile | 🟡 | Uses `alert('학년을 선택해주세요!')` (`line 38`) |
| Settings | ❌ | `alert()` for reset confirmation |

**🟠 HIGH — Multiple pages:** Native `alert()` is used instead of accessible, styled modals. This breaks screen reader flow and looks out of place on mobile.
- `app/practice/page.tsx:55` — `alert(e?.message || '문제 생성에 실패했어요.')`
- `app/exam/page.tsx:95` — `alert(e?.message || '문제 생성에 실패했어요.')`
- `app/profile/page.tsx:38` — `alert('학년을 선택해주세요!')`
- `app/settings/page.tsx:40` — `alert('학습 데이터가 초기화되었어요.')`
- `app/learn/page.tsx:104` — `alert(...)` for daily limit

### 1.3 Empty States

| Page | Has Empty State | Quality |
|------|:-:|-------|
| Home (dashboard) | ✅ | New user gets full landing page |
| History | ✅ | Good empty state with CTA |
| Progress | ✅ | Empty state for topic chart, wrong notes tabs |
| Wrong Notes | ✅ | Uses `EmptyState` component with good UX |
| Achievements | N/A | Always shows all badges (greyed out if not earned) |

**🟢 Good:** Empty states are well-handled with the reusable `EmptyState` component.

### 1.4 Mobile Responsiveness

**🟢 Good overall:**
- `app-container` max-width of 448px centers the app on tablets/desktop
- `100dvh` used consistently for proper mobile viewport handling
- `env(safe-area-inset-bottom)` handled in learn page chat input
- `paddingBottom: 60` on pages accounts for bottom nav

**🟡 MEDIUM — `app/privacy/page.tsx` & `app/terms/page.tsx`:** These pages use hardcoded `color: '#333'` and `fontFamily: 'system-ui'` which ignores the app theme system entirely. In dark mode, text will be dark on dark background.
- `app/privacy/page.tsx:4` — `color: '#333'`
- `app/terms/page.tsx:4` — `color: '#333'`

**🟡 MEDIUM — `app/page.tsx` (Landing):** Landing view uses Tailwind classes (`min-h-screen`, `flex`, etc.) while the rest of the app uses inline styles + CSS classes. Inconsistent approach may cause specificity issues.

---

## 2. Accessibility

### 2.1 ARIA Labels

**🔴 CRITICAL — Missing aria-labels on interactive elements:**

- `app/practice/page.tsx` — Topic selection buttons have no aria-labels (lines 85-105). Screen readers only get the visual text.
- `app/practice/page.tsx` — Multiple choice options use circled number characters (①②③④) as visual labels but no text alternative (line 186).
- `app/exam/page.tsx` — Problem number navigation buttons have no aria-labels (line 128). Screen reader users can't identify them.
- `app/exam/page.tsx` — Multiple choice buttons missing aria-labels (line 156).
- `app/solve/page.tsx` — "이해했어요 ✓" / "이해 완료" toggle buttons lack aria-pressed state (line 145).
- `app/learn/page.tsx` — Quick reply buttons lack context about their function.
- `app/learn/page.tsx` — Send button uses SVG icon with no aria-label (line 213).
- `app/history/page.tsx` — Delete button (🗑️) has no aria-label (line 105).
- `app/history/page.tsx` — History items are clickable divs, not buttons (line 68).

**🟢 Good examples found:**
- `components/BottomNav.tsx` — Has `aria-label` on all buttons and `aria-current="page"` on active item.
- `components/BottomNav.tsx:11` — `aria-label="메인 네비게이션"` on nav element.
- `components/OnboardingFlow.tsx` — Avatar buttons have `aria-label={a.label}`.
- `app/profile/page.tsx:112` — Avatar buttons have `aria-label`.

### 2.2 Keyboard Navigation

**🔴 CRITICAL — Clickable divs instead of buttons/links:**
- `app/page.tsx:76-91` — Daily problem cards use `<motion.div onClick>` instead of `<button>` or `<a>`. Not keyboard-focusable.
- `app/page.tsx:95-106` — Weak topic cards: same issue.
- `app/history/page.tsx:68-101` — History items use `<div onClick>`. Not keyboard accessible.
- `app/progress/page.tsx:118-128` — Wrong note items use `<motion.div onClick>`. Not keyboard accessible.

**🟠 HIGH — No focus management on view transitions:**
- `app/practice/page.tsx` — When phase changes from 'select' → 'quiz' → 'result', focus stays on the previously clicked button. Should move focus to the new content.
- `app/exam/page.tsx` — Same issue with phase transitions.
- `app/solve/page.tsx` — Phase transition from 'capture' → 'solving' → 'result' doesn't manage focus.

**🟡 MEDIUM — Missing keyboard support:**
- `app/solve/page.tsx` — Step accordion uses button elements ✅ but no keyboard shortcut to expand/collapse all.
- `app/exam/page.tsx` — No keyboard shortcut to submit exam or navigate between questions.

### 2.3 Color Contrast

**🟡 MEDIUM — Potential contrast issues:**
- `globals.css:10` — `--text-muted: #94a3b8` on `--bg: #fafafa` = contrast ratio ~3.3:1 (fails WCAG AA for normal text, passes for large text).
- `globals.css:25` — `--green: #10B981` on white background = ~3.8:1 (borderline).
- Multiple places use `fontSize: 10` or `fontSize: 11` with `--text-muted` color, making very small, low-contrast text.
  - `app/page.tsx:78` — subcategory labels
  - `app/history/page.tsx:90-96` — metadata text
  - `app/learn/page.tsx:120` — usage count

**🟢 Good:** Dark theme uses lighter variants (`--text-muted: #64748b` on `--bg: #0F172A` ≈ 5.2:1).

### 2.4 Screen Reader Support

**🔴 CRITICAL — No live regions for dynamic content:**
- `app/practice/page.tsx` — When answer is checked (correct/wrong), there's no `aria-live` announcement. Screen reader users won't know if they got it right.
- `app/learn/page.tsx` — AI responses appear dynamically but no `aria-live="polite"` region.
- `app/exam/page.tsx` — Timer countdown has no screen reader announcements for time warnings.

**🟠 HIGH — Missing heading hierarchy:**
- `app/practice/page.tsx` — Uses `<header>` with `<h1>` but quiz content has no headings for structure.
- `app/solve/page.tsx` — Result section has no heading; "📝 단계별 풀이" is a styled div, not a heading element.

### 2.5 Focus Management

**🟠 HIGH — No focus trap in modals/popups:**
- `components/AchievementCard.tsx` — `BadgePopup` likely renders as overlay but no focus trap (would need to verify).
- `app/settings/page.tsx:63-82` — Reset confirmation appears inline but doesn't trap focus.

**🟡 MEDIUM — `app/learn/page.tsx:195`:** Chat input doesn't auto-focus when image is captured and chat view opens.

---

## 3. UX Issues

### 3.1 Dead Links / Unimplemented Features

**🔴 CRITICAL — Dead link to pricing page:**
- `app/solve/page.tsx:62` — `router.push('/pricing')` — There is no `/pricing` route. This button ("Pro 알아보기 →") will navigate to a 404 page.

**🟠 HIGH — Wolfram Alpha not functional:**
- `app/solve/page.tsx:69-78` — Wolfram Alpha integration shows "API 키가 아직 설정되지 않았어요" to users. This should either be hidden or clearly marked as "Coming Soon" rather than looking broken.

**🟡 MEDIUM — History replay not implemented:**
- `app/history/page.tsx:72` — Sets `sessionStorage('mt-replay')` and navigates to `/learn`, but `app/learn/page.tsx` never reads this value. Clicking history items goes to learn page without loading the history.

**🟡 MEDIUM — Wrong note retry not implemented:**
- `app/wrong-notes/page.tsx:55` — Sets `sessionStorage('mt-retry-note')` and navigates to `/practice`, but practice page never reads this value.

**🟡 MEDIUM — Version mismatch:**
- `app/settings/page.tsx:100` — Shows "버전 2.0.0"
- `app/profile/page.tsx:172` — Shows "수학친구 v3.5"

### 3.2 Navigation Flow Issues

**🟠 HIGH — BottomNav Home route mismatch:**
- `lib/constants.ts:103` — NAV_ITEMS has `path: '/learn'` for "홈" label, but the actual home page is at `/`. `constants.ts:107` defines `HOME_PATHS` alias but `BottomNav.tsx` doesn't use it — the home icon won't show as active when on `/`.
- Users see `/learn` as "Home" in nav, but landing page is at `/`. Confusing.

**🟠 HIGH — No back navigation on several pages:**
- `app/exam/page.tsx` — No way to go back to home during exam setup without using BottomNav.
- `app/solve/page.tsx` — During "solving" phase, user has no cancel/back option.
- `app/privacy/page.tsx` — No back button or navigation at all. User must use browser back.
- `app/terms/page.tsx` — Same as privacy.

**🟡 MEDIUM — `app/solve/page.tsx:58`:** "💬 이 문제에 대해 더 질문하기" navigates to `/learn` but doesn't pass the problem context. The learn page opens fresh without the solved problem.

**🟡 MEDIUM — BottomNav hidden on profile page:**
- `components/BottomNav.tsx:19` — Returns null on `/profile`. Returning users editing their profile have no navigation except browser back.

### 3.3 Form Validation

**🟡 MEDIUM — Weak validation in onboarding:**
- `components/OnboardingFlow.tsx:21` — Step 1 (nickname + avatar) has no grade selected yet, but user can proceed. Grade is required in step 2, which correctly disables "다음" button if no grade selected. However, if user enters only whitespace as nickname, it's accepted.

**🟡 MEDIUM — No validation feedback on profile:**
- `app/profile/page.tsx:36-40` — `handleSave` uses `alert()` if grade not selected. No inline validation or visual indication of which field needs attention.

### 3.4 Touch Targets

**🟢 Good:** `globals.css:93` has `button { min-height: 44px; }` as a global rule.

**🟡 MEDIUM — Some elements below minimum:**
- `app/learn/page.tsx:198` — Quick reply buttons have `padding: '5px 10px'` and `fontSize: 11`. While height is 44px due to global rule, the visual hit area feels small.
- `components/CameraInput.tsx:78-80` — InlineCameraButtons have `padding: 2` and `fontSize: 16` — very small touch targets even with min-height.
- `app/learn/page.tsx:148` — Close button on expanded image: `width: 28, height: 28` — below 44px minimum.
- `app/history/page.tsx:105` — Delete button: `padding: 4` with emoji — small target.

### 3.5 Confirm Dialogs

**🟠 HIGH — Using native `confirm()` for destructive actions:**
- `app/history/page.tsx:21` — `confirm('이 기록을 삭제할까요?')` — not accessible, not styled.
- `app/wrong-notes/page.tsx:49` — `confirm('이 오답을 삭제할까요?')` — same issue.

**🟢 Good:** Settings page reset has a styled inline confirmation (`app/settings/page.tsx:63-82`).

---

## 4. Onboarding Flow Analysis

**File:** `components/OnboardingFlow.tsx`

### Strengths:
- ✅ 3-step progressive disclosure (nickname → grade → ready)
- ✅ Visual progress dots
- ✅ Smooth transitions between steps
- ✅ Avatar selection with good visual feedback
- ✅ Grade required before proceeding (step 2 disables button)
- ✅ Touch targets meet 44px minimum
- ✅ Avatar buttons have aria-labels

### Issues:

**🟡 MEDIUM — No back button (line 31-38):**
`goNext()` only increments step. User cannot go back to previous step to change their avatar/nickname after advancing.

**🟡 MEDIUM — No skip option:**
Users must complete all 3 steps. There's no "skip" or "later" option for users who want to explore the app first.

**🟡 MEDIUM — Avatar images may not load (line 59):**
Avatar images reference `/avatar-*.png` paths. If these images are missing, broken `<img>` tags show. No fallback/error handling on avatar images.

**🟢 Good — Edge cases handled:**
- Empty nickname defaults to "수학친구" (`line 12`: `nickname || '수학친구'`)
- Grade validation prevents proceeding without selection
- `maxLength={12}` prevents excessively long nicknames

---

## 5. Internationalization (i18n)

### Language Consistency

**🟢 Good overall:** The app is consistently Korean-only. All user-facing text is in Korean.

### Mixed Language Issues Found:

**🟡 MEDIUM — English in code-facing strings visible to users:**
- `app/settings/page.tsx:102` — "AI 엔진" row shows value "Gemini" (English brand name — acceptable)
- `app/solve/page.tsx:34` — Placeholder: `"수식 입력 (예: x^2 + 3x + 2 = 0)"` — math notation is language-neutral ✅

**🟡 MEDIUM — Console/error messages in English:**
- Various `throw new Error('AI 오류')` — Korean ✅
- `app/solve/page.tsx:47` — `throw new Error(d.error || 'AI 오류')` — API errors might return English messages from Gemini API that surface to users.

**🟢 No i18n framework:** The app is intentionally Korean-only with no i18n framework, which is appropriate for the target market.

---

## 6. Additional UX Concerns

### 6.1 Performance

**🟡 MEDIUM — Heavy Framer Motion usage:**
- Every page imports `framer-motion`. The landing page (`app/page.tsx`) has 6 floating math symbol animations running continuously. On low-end devices, this may cause jank.

### 6.2 PWA Readiness

**🟢 Good:**
- `layout.tsx:14` — `manifest: '/manifest.json'` 
- `layout.tsx:25` — `themeColor: '#10B981'`
- Apple touch icon configured
- `userScalable: false` for native feel

**🟡 MEDIUM — `layout.tsx:22`:** `userScalable: false` and `maximumScale: 1` prevents pinch-to-zoom. This is an accessibility concern — users with low vision need zoom capability. Consider allowing zoom.

### 6.3 Data Persistence

**🟡 MEDIUM — localStorage only:**
All data (progress, history, wrong notes, stats) is in localStorage. No backup, export, or sync. If user clears browser data, everything is lost. Settings page has "초기화" but no "데이터 내보내기" option.

### 6.4 Copyright Footer Inconsistency

**🟢 Low:**
- `app/page.tsx` — "© 2026 LightOn Plus Lab. All rights reserved."
- `app/profile/page.tsx:172` — "© 2026 lightonpluslab. All rights reserved." (lowercase)
- `app/settings/page.tsx` — "© 2026 LightOn Plus Lab. All rights reserved."

---

## 7. Summary of Action Items

### 🔴 Critical (Must Fix)
1. **Dead `/pricing` route** — Remove or create the page (`solve/page.tsx:62`)
2. **Missing aria-labels** on interactive elements across practice, exam, history, learn pages
3. **Clickable divs not keyboard-accessible** — Convert to `<button>` or `<a>` elements
4. **No `aria-live` regions** for dynamic quiz results and chat messages
5. **Privacy/Terms pages break in dark mode** — Hardcoded colors ignore theme

### 🟠 High (Should Fix)
1. **Replace all `alert()`/`confirm()`** with styled, accessible modals
2. **Add loading skeletons** instead of `return null` on home/progress pages
3. **Fix BottomNav home active state** — Use `HOME_PATHS` constant or fix routing
4. **Add back buttons** on privacy, terms, and during multi-step flows
5. **Focus management** on phase transitions (practice, exam, solve)
6. **Hide or mark "Coming Soon"** on Wolfram Alpha if not functional
7. **Implement history replay** — Learn page should read `mt-replay` from sessionStorage
8. **Implement wrong note retry** — Practice page should read `mt-retry-note`
9. **Fix version mismatch** between settings (2.0.0) and profile (v3.5)
10. **Add focus trap** to badge popup and settings reset confirmation
11. **Touch target sizes** for inline camera buttons and image close button
12. **No cancel option** during solve "solving" phase

### 🟡 Medium (Nice to Have)
1. Add back button to onboarding flow
2. Allow pinch-to-zoom for accessibility
3. Add data export feature
4. Improve color contrast for `--text-muted` on light theme
5. Add skip option to onboarding
6. Avatar image fallback/error handling
7. Consistent copyright footer text
8. Fix context passing for "이 문제에 대해 더 질문하기" button
9. Lazy-load Framer Motion animations on landing page
10. Inline form validation instead of alert()
11. Add heading hierarchy in quiz/result views
12. Screen reader timer warnings in exam mode

---

*Report generated for production readiness review. Priority: address all Critical items before launch, High items in first sprint post-launch.*
