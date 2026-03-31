# SaaS Board Widget

이커머스 플랫폼(Cafe24)에 임베딩되는 SaaS형 게시판 위젯 시스템입니다.
관리자 대시보드에서 게시판을 생성·관리하고, SDK 스크립트 한 줄로 쇼핑몰에 위젯을 삽입할 수 있습니다.

## 기술 스택

React 19 · TypeScript · Vite · Zustand · React Query · React Hook Form · Zod · Tiptap · Radix UI · Tailwind CSS · Styled Components

---

## 리포지토리에서 자세히 봐주었으면 하는 부분

### 1. SDK 임베딩 아키텍처 — iframe 병렬 로딩과 Race Condition 처리

`./src/embed/sdk.ts`에서 iframe 기반 위젯 임베딩을 구현했습니다.

- **iframe 생성과 토큰 검증을 병렬 처리**하여 위젯 로딩 속도를 최적화했습니다. iframe을 먼저 생성해 로딩을 시작하고, 동시에 세션 토큰을 검증합니다.
- iframe이 먼저 준비되어 `IFRAME_READY` 메시지를 보냈지만 토큰 검증이 아직 안 끝난 경우를 `pendingIframeReadyMap`으로 처리하여 **Race Condition을 방지**했습니다.
- Cafe24 비동기 API 대기 시 **지수 백오프(Exponential Backoff)** 를 적용했습니다 (10ms → 1.5배 증가 → 200ms 상한).
- `sessionTokenMap`으로 위젯별 토큰을 독립 관리하여 **한 페이지에 여러 위젯이 동시에 동작**할 수 있습니다.

### 2. Type-Safe 템플릿 레지스트리 패턴

`./src/features/widget/components/templates/templateRegistry.tsx`에서 TypeScript `as const satisfies`를 활용한 템플릿 등록 시스템을 구현했습니다.

- 각 템플릿(Gallery, Table, Group, Community)의 컴포넌트·설정 패널·기본값·아이콘을 하나의 레지스트리 객체에 등록합니다.
- `as const satisfies Record<string, TemplateRegistryItem>`으로 **타입 안전성을 보장하면서도 리터럴 타입을 유지**합니다.
- 새 템플릿 추가 시 레지스트리에 한 항목만 추가하면 되어 switch문이나 문자열 기반 분기가 필요 없습니다.

### 3. iframe ↔ 부모 페이지 양방향 URL 동기화

`./src/features/widget/hooks/useParentUrlSync.ts`에서 iframe과 부모 페이지 간의 URL 상태를 양방향으로 동기화했습니다.

- **3가지 동기화 방향**을 처리합니다: (1) 부모 → iframe 초기 로드, (2) iframe → 부모 내비게이션, (3) 부모 → iframe 브라우저 뒤로가기.
- `sellkit-` 접두사로 위젯 파라미터를 네임스페이스화하여 부모 페이지의 파라미터와 충돌을 방지합니다.
- `initialLoadRef` 플래그로 초기 로드 시 무한 루프를 방지합니다.

### 4. React Query + Zustand 이중 캐싱 전략

`./src/features/widget/hooks/useWebWidgetConfig.ts`에서 서버 데이터를 두 레이어로 관리합니다.

- React Query로 HTTP 캐싱을 하고, fetch 성공 시 `useEffect`로 Zustand 스토어에 자동 동기화합니다.
- 이를 통해 React Query의 캐시 무효화·리페칭 장점과 Zustand의 전역 접근 장점을 동시에 활용합니다.
- `enabled: !!widgetUID`로 조건부 fetching을 적용하여 불필요한 요청을 방지합니다.

### 5. iframe 높이 자동 조절 — Double rAF + ResizeObserver

`./src/features/widget/hooks/useIframeHeight.ts`에서 iframe 높이를 콘텐츠에 맞게 자동 조절합니다.

- **Double `requestAnimationFrame`** 패턴으로 CSS 재계산과 레이아웃 안정화를 기다린 후 높이를 측정합니다.
- `ResizeObserver`(콘텐츠 변경 감지)와 `window resize`(뷰포트 변경 감지)를 병행하여 모든 리사이즈 시나리오를 커버합니다.
- 디바운스로 resize 이벤트 폭주 시 `postMessage` 과다 호출을 방지합니다.

### 6. 다중 테넌트 API 클라이언트 — 동적 baseURL 라우팅

`./src/shared/api/client.ts`에서 하나의 코드베이스로 여러 클라이언트(테넌트)를 지원합니다.

- `BOARD_API_MAP`에 클라이언트별 API 엔드포인트를 매핑하고, Axios 인터셉터가 요청 시점에 `baseURL`을 동적으로 교체합니다.
- `detectClientIdFromBaseUrl()`로 SDK 없이도 CMS 환경에서 클라이언트를 자동 감지합니다.
- Protected/Public 클라이언트를 분리하여 인증 컨텍스트 누수를 방지합니다.

### 7. 크로스 도메인 메시지 타입 가드

`./src/shared/types/messages.ts`에서 `postMessage`로 수신되는 메시지의 타입 안전성을 보장합니다.

- `isQueryInvalidationMessage()` 타입 가드 함수로 `unknown` 타입의 메시지를 런타임에서 검증하고, TypeScript의 `type predicate`로 이후 코드에서 타입 추론을 자동으로 제공합니다.
- 이를 통해 iframe 간 React Query 캐시 무효화 메시지를 타입 안전하게 처리합니다.

### 8. Feature 기반 모듈 구조 + Query Key Factory

`./src/features/` 하위에 auth, board, post, widget, comment, cafe24를 독립 모듈로 구성했습니다.

- 각 feature는 `api/`, `hooks/`, `*.endpoints.ts`, `*.qk.ts`로 계층화되어 있습니다.
- Query Key Factory 패턴(`post.qk.ts`)으로 계층적 쿼리 키를 관리하여 React Query의 자동 캐시 무효화를 활용합니다.
- barrel export(`index.ts`)로 `import { usePostList, postApi } from '@/features/post'` 형태의 깔끔한 임포트를 지원합니다.

### 9. Zod 스키마 + 조건부 Refinement를 활용한 설정 검증

`./src/features/widget/components/templates/GalleryTemplate/gallery.config.ts`에서 위젯 설정값을 런타임에 검증합니다.

- TypeScript 인터페이스와 Zod 스키마를 병행하여 컴파일 타임 + 런타임 타입 안전성을 확보합니다.
- `refine()`으로 크로스 필드 검증을 구현했습니다 (예: `useTitle`이 true이면 `title`이 비어있으면 안 됨).
- 반응형 컬럼 설정(`columnsPC`, `columnsTablet`, `columnsMobile`)으로 디바이스별 레이아웃을 설정 레벨에서 지원합니다.
