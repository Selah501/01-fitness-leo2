import { useNavigate } from 'react-router-dom';

const Summary = () => {
    const navigate = useNavigate();

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-[#2C3E50] text-white">

            {/* Title & Success Badge */}
            <div className="text-center animate-pop">
                <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-[#4ECDC4]/20 mb-6 relative">
                    <div className="absolute inset-0 rounded-full border-4 border-[#4ECDC4] animate-ping opacity-20"></div>
                    <svg className="w-12 h-12 text-[#4ECDC4]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                    </svg>
                </div>
                <h1 className="text-4xl font-extrabold mb-2 text-white">Day Complete!</h1>
                <p className="text-[#4ECDC4] font-medium">You're making great progress.</p>
            </div>

            {/* Stats Table (Glassmorphism on Dark) */}
            <div className="w-full max-w-sm mt-10 p-6 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 animate-pop" style={{ animationDelay: '0.1s' }}>
                <div className="flex justify-between items-center py-3 border-b border-white/10">
                    <span className="text-gray-300">Total Reps</span>
                    <span className="text-xl font-bold font-mono">150</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-white/10">
                    <span className="text-gray-300">Calories Burned</span>
                    <span className="text-xl font-bold font-mono text-[#FF6B6B]">200 kcal</span>
                </div>
                <div className="flex justify-between items-center py-3">
                    <span className="text-gray-300">Current Streak</span>
                    <span className="text-xl font-bold font-mono text-[#4ECDC4]">14 Days 🔥</span>
                </div>
            </div>

            {/* Character Success */}
            <div className="mt-8 mb-12 character-success animate-pop" style={{ animationDelay: '0.2s' }}>
                <img
                    src="/assets/characters/leo_success.png"
                    alt="Leo Success"
                    className="w-[180px] h-[180px] object-contain drop-shadow-2xl"
                />
            </div>

            {/* Bottom Actions */}
            <div className="w-full max-w-sm flex flex-col gap-3 animate-pop" style={{ animationDelay: '0.3s' }}>
                <button
                    onClick={() => navigate('/')}
                    className="w-full bg-[#FF6B6B] hover:bg-[#ff5252] text-white font-bold py-4 rounded-xl transition"
                >
                    See you tomorrow with Leo!
                </button>
                <button
                    className="w-full bg-transparent border-2 border-[#4ECDC4] text-[#4ECDC4] hover:bg-[#4ECDC4]/10 font-bold py-4 rounded-xl transition"
                >
                    Share Results
                </button>
            </div>

        </div>
    );
};

export default Summary;
