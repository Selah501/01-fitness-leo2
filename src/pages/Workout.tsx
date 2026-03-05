import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { initMediaPipe, SquatAnalyzer } from '../lib/mediapipe';

const Workout = () => {
    const navigate = useNavigate();
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const [reps, setReps] = useState(0);
    const [isDown, setIsDown] = useState(false);
    const targetReps = 20;

    useEffect(() => {
        let camera: any = null;
        let pose: any = null;

        if (videoRef.current && canvasRef.current) {
            const analyzer = new SquatAnalyzer(
                (currentReps) => {
                    setReps(currentReps);
                    if (currentReps >= targetReps) {
                        setTimeout(() => navigate('/summary'), 1500); // 1.5초 후 결과 화면으로
                    }
                },
                (currentState) => {
                    setIsDown(currentState);
                }
            );

            const mediapipe = initMediaPipe(videoRef.current, canvasRef.current, (results) => {
                analyzer.processResults(results);
            });

            pose = mediapipe.pose;
            camera = mediapipe.camera;

            camera.start().catch((e: Error) => {
                console.error("Camera start failed:", e);
                alert("카메라 권한을 허용해주세요!");
            });
        }

        return () => {
            if (camera) camera.stop();
            if (pose) pose.close();
        };
    }, [navigate]);

    return (
        <div className="camera-container">
            {/* Background Camera */}
            <video ref={videoRef} className="input_video" playsInline autoPlay muted></video>
            <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none w-full h-full" width={640} height={480}></canvas>

            <div className="ui-overlay p-6 pointer-events-none">

                {/* Top Header Glass Card */}
                <div className="glass-card w-48 p-4 mt-8 pointer-events-auto">
                    <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Set 1</div>
                    <div className="flex items-baseline gap-2">
                        <span className="font-mono-numbers text-3xl font-black text-[#FF6B6B]">{reps}</span>
                        <span className="font-mono-numbers text-lg font-bold text-gray-200">/ {targetReps}</span>
                        <span className="text-sm font-bold text-gray-200 ml-1">Reps</span>
                    </div>
                </div>

                {/* Center Guide (Subtle) */}
                <div className="flex-1 flex items-center justify-center pointer-events-none">
                    <div className="w-64 h-64 border-2 border-dashed border-[#FF6B6B]/30 rounded-3xl backdrop-blur-[1px]"></div>
                </div>

                {/* Bottom Area */}
                <div className="flex justify-between items-end pb-8 pointer-events-auto">
                    <div className="glass-card px-4 py-2 text-sm font-bold text-white bg-[#2C3E50]/80">
                        [자세 분석 중...]
                    </div>

                    {/* Leo Feedback Animation */}
                    <div className={`transition-transform duration-200 ${isDown ? 'translate-y-4 scale-95' : 'translate-y-0 scale-100'}`}>
                        <img
                            src={isDown ? "/assets/characters/leo_squat_down.png" : "/assets/characters/leo_idle.png"}
                            alt="Leo Feedback"
                            className="w-[150px] h-[150px] object-contain drop-shadow-2xl"
                        />
                        <div className="text-center mt-2 glass-card bg-white/80 py-1 px-3 inline-block mx-auto text-xs font-bold text-[#FF6B6B]">
                            {isDown ? "KEEP GOING!" : "READY?"}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Workout;
