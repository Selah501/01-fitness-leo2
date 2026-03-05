# 3. Antigravity 개발 및 아키텍처 구현 기획 (Development PRD)

## 📌 문서 개요
본 문서는 Antigravity 에이전트가 Phase 3(구현 단계)에서 React 컴포넌트 구조, 상태 관리 로직, MediaPipe를 활용한 모션 추적 알고리즘을 코딩할 때 따라야 할 핵심 지침입니다. 최신 React 18+ 규칙을 기반으로 하며, AI 코칭 핵심 플로우 완성을 목표로 합니다.

---

## 🛠️ 1. 기술 스택 및 라이브러리 (Tech Stack)
*   **프레임워크**: React (Vite 기반 템플릿 사용 권장).
*   **언어**: TypeScript 선호 (안정성 확보), JavaScript 사용 시 ES6+ 문법 엄수.
*   **스타일링**: 순수 CSS3 (Modular CSS) 또는 TailwindCSS (Stitch 출력물 형태에 맞춰 결정).
*   **AI 모션 트래킹**: `@mediapipe/pose` 및 `@mediapipe/camera_utils` (버전 강제 지정: v0.5.1675469404 계열 등 최신 안정 버전 사용, Webpack/Vite 번들링 이슈 방지 위해 CDN 로드 혼용 가능 여부 체크).
*   **상태 관리**: `Context API` 및 `React Hooks` (useState, useEffect, useRef).
*   **라우팅**: `react-router-dom` (온보딩 -> 운동 룸 -> 결과 대시보드로 이어지는 3단계 SPA 뷰).

---

## 📸 2. 카메라 모듈 및 MediaPipe 알고리즘 (Motion Tracking Core)
MVP의 성능과 정확성을 결정짓는 가장 핵심적인 부분입니다. 스마트폰이나 저사양 웹캠에서도 30fps 이상이 나오도록 WebGL/WebGPU 백엔드를 활용해야 합니다.

*   **컴포넌트 구조:**
    ```html
    <div className="camera-container">
        <video ref={videoRef} className="input_video" playsInline autoPlay ></video>
        <canvas ref={canvasRef} className="output_canvas" ></canvas>
        <div className="ui-overlay">{/* UI 요소들 */}</div>
    </div>
    ```

*   **스쿼트 카운팅 알고리즘 (Angle-based Heuristics)**
    *   MediaPipe Pose Landmarker가 반환하는 결과 중 골반(Hip, 23/24번 랜드마크), 무릎(Knee, 25/26), 발목(Ankle, 27/28)의 좌표를 추출합니다.
    *   세 점 사이의 **내각(Angle)**을 계산합니다 (Cosine Rule 활용).
    *   **상태 머신 로직 (State Machine)**:
        *   `isDown = false` (초기 상태: 서 있음, 각도 150도 이상).
        *   엉덩이가 무릎 높이에 가깝게 내려와 각도가 **90도 이하**가 되면 `isDown = true` 전환.
        *   다시 일어서서 각도가 **150도 이상**이 되면 1회(Rep) 증가시키고 `isDown = false` 전환.
    *   **노이즈 필터링 (Jitter 방지)**: 각도 결과에 지수 이동 평균(EMA) 등 로우패스 필터를 약간 적용하여 덜덜 떨리는 것을 막습니다.

---

## 🦊 3. 이미지 교체 로직 가이드 (Image Replacement Guide)
Phase 3에서 Antigravity 에이전트는 본 문서를 읽고, Stitch가 임의로 생성한 `placeholder` 영역을 `generate_image` 로 생성한 **실제 캐릭터 이미지**로 교체해야 합니다.

### 🖼️ 이미지 매핑 표 (Mapping Table)
현재 '01-Fitness-Leo2' 폴더에 제공된 원본 "캐릭터" 리소스를 바탕으로 파생 이미지를 생성하여 아래 형태로 프론트엔드 코드에 연결합니다.
| UI 화면/상태 | Stitch 요소를 찾을 CSS 클래스/ID | Antigravity `generate_image` 생성 방향성 | 용도 |
| :--- | :--- | :--- | :--- |
| 온보딩 모달 & 홈 | `.character-idle` 또는 `#leo-welcome` | 주황/코랄 여우 레오가 손을 흔들며 환영하는 포즈 (투명 WebP) | 서비스 첫인상 및 애착 형성 |
| 운동 중 (준비/Up) | `.action-up` | 레오가 기본 스쿼트 자세를 준비하며 파이팅 넘치게 서 있는 포즈 (투명 WebP) | 운동 시작 동기부여 |
| 운동 중 (내려감/Down) | `.action-down` | 레오가 무릎을 굽히고 다리를 부들부들 떠는 힘든 스쿼트 자세 (투명 WebP) | AI가 동작을 인식했음을 시각 피드백 |
| 운동 성공 결과 | `.character-success` | 꽃가루/파티클과 함께 환호하며 트로피나 메달을 들고 있는 레오 (동적 Lottie 또는 WebP) | 보상(Reward) 경험 극대화 |

> ⚠️ **구현 경고**: `<img>` 태그를 사용할 때 상태(State) 기반 렌더링을 적용하세요.
> 예시: `<img src={isDown ? '/assets/leo_down.webp' : '/assets/leo_up.webp'} />`

---

## 🛠️ 4. PWA (Progressive Web App) 대응
설치율 극대화와 모바일 앱과 같은 몰입감을 주기 위해 다음 파일을 필수 세팅합니다.
1.  **manifest.json**: 앱 이름, 아이콘(192x, 512x), 테마 컬러, `display: "standalone"`, `orientation: "portrait"`.
2.  **Service Worker**: 오프라인 렌더링 캐싱 로직 구성 (Workbox 플러그인 등 사용 추천). 다만 앱 핵심인 MediaPipe는 카메라 연동이 필수이므로 모델 가중치 파일들(`.binarypb` / `.tflite`)이 런타임에 오프라인 상태에서도 가져올 수 있도록 캐시 스토리지 처리해야 합니다.
3.  **Safari 제약 대응**: iOS 단말에서 PWA로 홈 화면에 추가한 후 카메라 권한 호출(getUserMedia)이 초기 버전에서는 일부 버그가 발생할 수 있습니다. 이를 방지하기 위해 사용자 상호작용(Button Click) 안에서 카메라 초기화를 지연 바인딩(Lazy Binding) 합니다.
