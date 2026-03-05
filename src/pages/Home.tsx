import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginAnonymously, loginWithGoogle, subscribeToAuthChanges } from '../lib/firebase';
import { PayPalButtons } from '@paypal/react-paypal-js';

const Home = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState<any>(null);
    const [showPaywall, setShowPaywall] = useState(false);

    useEffect(() => {
        // 앱 진입 시 자동 익명 로그인 처리
        const unsubscribe = subscribeToAuthChanges((currentUser) => {
            if (currentUser) {
                setUser(currentUser);
            } else {
                loginAnonymously().catch(console.error);
            }
        });
        return () => unsubscribe();
    }, []);

    const handlePremiumClick = async () => {
        // 유료 참가 클릭 시 정식 가입(Google) 유도
        if (user && user.isAnonymous) {
            await loginWithGoogle().catch(() => { });
        } else if (!user) {
            await loginAnonymously().catch(() => { });
        }
        setShowPaywall(true);
    };

    return (
        <div className="flex flex-col items-center justify-between min-h-screen p-6 bg-[#F7F9FC]">
            {/* Header & Banner */}
            <div className="w-full text-center mt-8 animate-pop">
                <h1 className="text-3xl font-extrabold text-[#2C3E50] mb-4">
                    21 Days Squat <br />with Leo
                </h1>
                <div
                    onClick={handlePremiumClick}
                    className="glass-card flex items-center justify-center p-4 gap-3 cursor-pointer hover:bg-white/50 transition">
                    <span className="text-yellow-500 text-xl">✨</span>
                    <span className="font-semibold text-[#2C3E50]">Premium 챌린지 참가 (구독)</span>
                </div>
            </div>

            {/* Center Progress & Action */}
            <div className="flex flex-col items-center my-12 animate-pop" style={{ animationDelay: '0.1s' }}>
                <div className="relative w-48 h-48 rounded-full border-[12px] border-[#FF6B6B]/20 flex items-center justify-center mb-8">
                    <div className="absolute inset-0 rounded-full border-[12px] border-[#FF6B6B] border-t-transparent border-l-transparent transform rotate-45"></div>
                    <div className="text-center">
                        <div className="text-sm font-medium text-gray-500 uppercase">Current Streak</div>
                        <div className="text-4xl font-black text-[#FF6B6B]">Day 1</div>
                    </div>
                </div>

                <button
                    onClick={() => navigate('/workout')}
                    className="bg-[#FF6B6B] hover:bg-[#ff5252] text-white text-xl font-bold py-4 px-12 rounded-full shadow-lg shadow-[#FF6B6B]/30 transform hover:-translate-y-1 transition-all"
                >
                    챌린지 시작
                </button>
            </div>

            {/* Dashboard & Character */}
            <div className="w-full animate-pop" style={{ animationDelay: '0.2s' }}>
                <h3 className="font-bold text-[#2C3E50] mb-3">Your Progress</h3>
                <div className="flex gap-4 mb-6">
                    <div className="flex-1 glass-card p-4 text-center">
                        <div className="text-xs text-gray-500 mb-1">최근 뱃지</div>
                        <div className="text-sm font-bold text-[#4ECDC4]">Day 7 (Lock)</div>
                    </div>
                    <div className="flex-1 glass-card p-4 text-center">
                        <div className="text-xs text-gray-500 mb-1">리워드 포인트</div>
                        <div className="text-sm font-bold text-[#4ECDC4]">0 Pts</div>
                    </div>
                </div>

                {/* LEO Character */}
                <div className="fixed bottom-4 right-4 character-idle">
                    <img src="/assets/characters/leo_idle.png" alt="Leo Idle" className="w-[120px] h-[120px] object-contain drop-shadow-xl" />
                </div>
            </div>

            {/* Paywall Modal */}
            {showPaywall && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-sm relative animate-pop">
                        <button
                            onClick={() => setShowPaywall(false)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-800"
                        >
                            ✕
                        </button>
                        <h2 className="text-2xl font-bold text-center mb-2">프리미엄 챌린지</h2>
                        <p className="text-center text-gray-600 mb-6 font-medium">연 $100 / 월 $20 결제로<br />모든 기능을 언락하세요!</p>
                        <div className="mt-4">
                            <PayPalButtons
                                style={{ layout: "vertical" }}
                                createOrder={(_data, actions) => {
                                    return actions.order.create({
                                        intent: 'CAPTURE',
                                        purchase_units: [
                                            {
                                                amount: {
                                                    value: "19.99",
                                                    currency_code: "USD"
                                                },
                                            },
                                        ],
                                    });
                                }}
                                onApprove={(_data, actions) => {
                                    if (actions.order) {
                                        return actions.order.capture().then((details) => {
                                            alert("결제 완료! " + details.payer?.name?.given_name);
                                            setShowPaywall(false);
                                            // TODO: Firebase user isPremium = true 업데이트
                                        });
                                    }
                                    return Promise.resolve();
                                }}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Home;
