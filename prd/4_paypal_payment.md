# 4. 프리미엄 구독 결제 연동 기획 (PayPal Billing PRD)

## 📌 문서 개요
이 문서는 '01-Fitness-Leo2'의 최종 목표인 '습관 형성에 대한 과금(Freemium)' 및 '비즈니스 모델 검증'을 위한 PayPal 구독(Subscription) 아키텍처 연동 지침입니다. "1000 True Fans" 미들-티켓 전략에 따라 코어 팬층을 타겟으로 한 지불 장벽(Paywall) 설계를 다룹니다.

---

## 💸 1. 비즈니스 모델: Freemium + 21일 코칭 챌린지

*   **무료 구간 (Freemium)**: 사용자가 앱에 처음 접속해 권한을 승인하고, 카메라를 통해 스쿼트 카운팅 로직을 테스트해 보는 최초 **3회~5회 카운트**까지는 무료로 제공됩니다. 레오가 횟수를 세어주는 "아하 모멘트"를 여기서 경험합니다.
*   **가치 제안 (Value Proposition)**: "자세가 매우 좋습니다! 하지만 습관을 만들려면 21일의 지속성이 필요합니다. 레오와 함께 3주 챌린지에 도전하시겠습니까?"
*   **유료 구간 (Premium)**: 연 $100 수준의 구독 또는 월간 $20~$30 수준의 챌린지 참가비.
    결제를 완료해야 자신의 진척도(Streak), 누적 칼로리, 달성 뱃지가 저장되며 전체 데일리 세션을 언락(Unlock) 할 수 있습니다.

---

## 💳 2. PayPal 버튼 및 결제 아키텍처
기본적인 승인(Authorize) 및 캡처(Capture) 기반의 단건 결제가 아닌, 정기 구독 또는 스탠다드 결제 플로우를 연동합니다.

### 클라이언트 사이드 (프론트엔드 - React)
*   **SDK 연동**: `@paypal/react-paypal-js` 라이브러리를 사용합니다.
*   **UI 컴포넌트**: 페이월 모달에 `<PayPalScriptProvider>` 래퍼를 두어 스크립트 로드 타이밍을 제어하고, `<PayPalButtons>` 컴포넌트를 사용하여 사용자의 로컬 캐시나 스마트폰 환경에 맞는 빠른 결제 수단(PayPal, Apple Pay, 신용카드 등)을 렌더링합니다.

### 서버 사이드 검증 (Firebase Functions / Backend 연동 계획 고도화용)
*   MVP 단계이므로 백엔드 서버 구축을 생략하거나 Firebase Functions를 최소화합니다.
*   프론트엔드에서 `onApprove` 콜백이 떨어지면, 획득한 `orderId` 또는 `subscriptionId`를 기반으로 현재 Firebase Auth 환경상 사용자의 UID 내 프로필 속성 `isPremium: true`로 즉시 덮어씁니다.
    > ⚠️ **MVP 취약점 고지**: 악의적인 클라이언트 변조로 `isPremium` 변경이 가능(취약점)할 수 있으나, 현재는 빠른 아이디어 검증(Lean Startup) 목적의 MVP이므로 구현 복잡도를 낮추기 위해 클라이언트 주도의 상태 반영을 우선 허용합니다.

---

## 🔄 3. 결제 시나리오 및 사용자 플로우 (User Flow)

1.  **운동 중단 및 페이월 트리거 (Trigger)**: 체험용 스쿼트가 5회 달성될 때 운동이 멈추며 팝업이 등장.
2.  **가치 전달 (Value Communcation)**: 레오가 땀을 닦는 이미지와 함께 "21일 습관 메이킹 챌린지 100% 시작" 유도.
3.  **PayPal 페이월 (Paywall)**: 요금제 카드(ex. `$19.99 / 21 Days`) 노출 및 하단 페이팔 원클릭 결제 버튼 활성화.
4.  **결제 성공 (Success Callback)**: 팡파레 효과음과 함께 결제 성공 알림창(Toast). Firestore의 사용자 정보가 업데이트되며 잠겼던 버튼들이 활성화됨.
5.  **챌린지 대시보드 강제 이동**: 즉각적으로 "Day 1 / Set 1" 챌린지가 적용된 UI 모드로 홈 화면 갱신.

---

## 🔐 4. 자격 증명 관리 정책
*   `Client ID`와 `Secret` 등 PayPal Sandbox 관련 정보는 **코드 베이스 내 리포지토리에 절대 하드코딩해서는 안 됩니다.**
*   `credentials.env` 환경 변수 파일을 로드하여, Vite의 `import.meta.env.VITE_PAYPAL_CLIENT_ID` 형태로 참조되도록 구축합니다.
*   에이전트는 제공받은 credentials를 사용하여 `.env.local`를 자동 구성하고 개발 서버를 시작해야 합니다.
