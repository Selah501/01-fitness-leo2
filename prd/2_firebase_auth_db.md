# 2. Firebase 기반 인증 및 데이터베이스 아키텍처 기획

## 📌 문서 개요
이 문서는 '01-Fitness-Leo2'의 Firebase Auth 기반 회원 시스템 및 Firestore를 활용한 유저 운동 데이터베이스 스키마를 정의합니다. 온보딩 마찰을 최소화하는 하이브리드 인증 전략과, 향후 AI 맞춤형 운동 분석을 위한 데이터 임베딩 기반(Vision)을 마련합니다.

---

## 🔐 1. 사용자 인증 (Authentication) 및 가입 플로우
**사용자의 초기 진입 장벽(마찰)을 없애는 것이 핵심입니다.**

*   **기본 폴백 (Default Fallback): 익명 로그인 (Anonymous Auth)**
    *   **흐름:** 앱에 최초 접속(URL 방문) 시, 사용자는 **어떤 계정 생성이나 소셜 로그인 절차도 거치지 않습니다.** Firebase 익명 인증을 통해 백그라운드에서 임시 UID가 즉시 발급되며, 홈 화면(화면 1)으로 바로 이동합니다.
    *   **목적:** 사용자가 서비스(카메라 연동 스쿼트 판단 모듈)를 1회 체험하게 하여 "아하 모멘트(Aha Moment)"를 먼저 제공합니다.
*   **정식 계정 전환 (Account Linking): Google Auth 권장**
    *   **흐름:** 사용자가 첫 번째 운동 세트를 완료하거나, 유료 프리미엄 챌린지 (Freemium 모델)에 참가하려고 할 때, 비로소 구글 로그인(Google Sign-In) 모달을 띄워 정식 계정으로 전환(Link)을 유도합니다.
    *   **데이터 보존:** 임시 UID 시절에 쌓은 1회차 운동 기록 데이터는 정식 계정(이메일 기반 UID)으로 자동 병합되어 유지됩니다.

---

## 🗄️ 2. 데이터베이스 스키마 (Firestore DB)
운동 습관 루틴(21일)과 MediaPipe 모션 트래킹 결과, 그리고 프리미엄 결제 여부를 저장합니다. 데이터는 `NoSQL` 문서 기반으로 다음 컬렉션들로 구조화합니다.

### Collection: `users` (사용자 프로필 및 상태)
문서 ID: `Firebase Auth UID`
*   `uid` [String]: 사용자 고유 ID
*   `email` [String/Null]: 정식 가입 시 이메일 (익명은 null)
*   `displayName` [String]: 사용자 이름 (또는 랜덤 생성된 닉네임)
*   `isPremium` [Boolean]: 챌린지 참가 요금을 결제한 유료/프리미엄 구독 여부 (기본값: false)
*   `createdAt` [Timestamp]: 최초 접속 일시
*   `totalSquats` [Number]: 누적 스쿼트 횟수 총합 (레오 육성 뱃지를 위한 지표)
*   `currentStreak` [Number]: 연속 접속/운영 연속 일수
*   `leoLevel` [Number]: 누적 카운트에 따른 캐릭터 진화 레벨 (1~N)

### Collection: `workouts` (개별 운동 세션 기록)
단일 사용자의 운동 세션을 기록하며, `users/{uid}/workouts/{workoutId}` 형태의 서브 컬렉션 권장 또는 Root 레벨에서 uid로 쿼리.
문서 ID: 자동 생성 (Auto-ID)
*   `uid` [String]: 소유 사용자 ID
*   `type` [String]: 운동 종류 (현재는 MVP 범위로 `"SQUAT"` 고정)
*   `startTime` [Timestamp]: 운동 시작 시각
*   `endTime` [Timestamp]: 운동 종료 시각 (소요 시간 계산용)
*   `targetReps` [Number]: 목표 목표 횟수 (챌린지 지정 횟수)
*   `achievedReps` [Number]: MediaPipe로 최종 판별된 실제 수행 카운트
*   `completionRate` [Number]: 달성률 (%)
*   `caloriesBurned` [Number]: 추정 칼로리 소모량 계산값

### Collection: `analytics_raw` (고도화 비전: AI 임베딩용 원시 데이터)
MVP 단계에서는 수집만 담당하거나 향후 확장을 위해 설계됨. MediaPipe의 관절 랜드마크 데이터를 벡터화하여 보관.
*   `workoutId` [String]: 참조 운동 세션
*   `timestamp` [Timestamp]: 데이터 측정 시점
*   `poseData` [Array/JSON]: 스쿼트 진행 중 핵심 관절(골반, 무릎, 발목)의 X, Y, Z 각도 및 위치의 스냅샷 배열 세트. (향후 사용자 자세 분석 인퍼런스용)

---

## 🛡️ 3. 보안 규칙 (Security Rules) 설정 지침
*   **Users:** 사용자는 자신의 `uid`와 일치하는 문서만 Read/Write 가능. (`if request.auth != null && request.auth.uid == userId`)
*   **Workouts:** 사용자는 자신의 운동 기록만 Read/Create 가능. Update 및 Delete는 시스템 룰을 따르거나 본인 소유만 한정.
*   **Analytics:** 서비스 계정(Admin)이나 백엔드 클라우드 함수에서만 집중 처리 권장. 클라이언트는 Write (Create) 속성만 부여.

---

## 🚀 4. Firebase Hosting 배포 전략
웹 브라우저에서 동작하는 PWA 형태로 개발되므로, 최종 빌드(dist/build 파일) 결과물은 **Firebase Hosting**을 통해 배포합니다. 
`firebase.json` 설정에서 PWA 라우팅을 위해 모드 트래픽을 `index.html`로 돌리는 Rewrite 룰(`"source": "**", "destination": "/index.html"`)을 필수로 적용해야 합니다.
