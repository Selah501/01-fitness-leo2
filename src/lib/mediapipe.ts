import { Pose, type Results } from '@mediapipe/pose';
import { Camera } from '@mediapipe/camera_utils';

export interface PoseLandmark {
    x: number;
    y: number;
    z: number;
    visibility?: number;
}

// 3개의 랜드마크 사이의 각도를 구하는 함수 (ex: 엉덩이-무릎-발목)
export const calculateAngle = (a: PoseLandmark, b: PoseLandmark, c: PoseLandmark): number => {
    const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
    let angle = Math.abs(radians * 180.0 / Math.PI);
    if (angle > 180.0) {
        angle = 360 - angle;
    }
    return angle;
};

// 스쿼트 상태 관리 클래스 (로직 캡슐화)
export class SquatAnalyzer {
    private isDown: boolean = false;
    private reps: number = 0;
    private onRep: (reps: number) => void;
    private onStateChange: (isDown: boolean) => void;

    constructor(onRep: (reps: number) => void, onStateChange: (isDown: boolean) => void) {
        this.onRep = onRep;
        this.onStateChange = onStateChange;
    }

    public getReps() { return this.reps; }

    public processResults(results: Results) {
        if (!results.poseLandmarks) return;

        const landmarks = results.poseLandmarks;

        // 왼쪽 관절 기준: Hip(23), Knee(25), Ankle(27)
        // 오른쪽 관절 기준: Hip(24), Knee(26), Ankle(28)
        // 여기서는 화면에 잘 보이는 쪽을 쓰거나 평균을 내지만, 단순화를 위해 왼쪽 세트 우선 확인 (가리지 않았다면)
        const hip = landmarks[23] || landmarks[24];
        const knee = landmarks[25] || landmarks[26];
        const ankle = landmarks[27] || landmarks[28];

        if (hip && knee && ankle && (hip.visibility || 0) > 0.5 && (knee.visibility || 0) > 0.5 && (ankle.visibility || 0) > 0.5) {
            const angle = calculateAngle(hip, knee, ankle);

            // 스쿼트 판별 Heuristics
            // 내려가는 기준: 무릎 각도 90도 이하
            if (angle < 90) {
                if (!this.isDown) {
                    this.isDown = true;
                    this.onStateChange(true);
                }
            }
            // 올라오는 기준: 무릎 각도 150도 이상
            if (angle > 150) {
                if (this.isDown) {
                    this.isDown = false;
                    this.reps += 1;
                    this.onStateChange(false);
                    this.onRep(this.reps);
                }
            }
        }
    }
}

// 카메라 및 MediaPipe Pose 초기화 유틸
export const initMediaPipe = (
    videoElement: HTMLVideoElement,
    canvasElement: HTMLCanvasElement,
    onResults: (results: Results) => void
) => {
    const pose = new Pose({
        locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`;
        }
    });

    pose.setOptions({
        modelComplexity: 1,
        smoothLandmarks: true,
        enableSegmentation: false,
        smoothSegmentation: false,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
    });

    pose.onResults((results) => {
        // Canvas 그리기 처리 (디버깅용 가이드라인 등)
        const ctx = canvasElement.getContext('2d');
        if (ctx) {
            ctx.save();
            ctx.clearRect(0, 0, canvasElement.width, canvasElement.height);
            // 배경으로 카메라 영상 직접 그리지 않음 (비디오가 뒤에 깔려있으므로)
            // 만약 랜드마크를 그리고 싶다면 추가:
            // drawConnectors(ctx, results.poseLandmarks, POSE_CONNECTIONS, {color: '#00FF00', lineWidth: 4});
            // drawLandmarks(ctx, results.poseLandmarks, {color: '#FF0000', lineWidth: 2});
            ctx.restore();
        }
        onResults(results);
    });

    const camera = new Camera(videoElement, {
        onFrame: async () => {
            await pose.send({ image: videoElement });
        },
        width: 640,
        height: 480
    });

    return { pose, camera };
};
