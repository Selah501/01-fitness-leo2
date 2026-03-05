/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                coral: {
                    500: '#FF6B6B',
                    600: '#ff5252',
                },
                mint: {
                    400: '#4ECDC4',
                    500: '#2DCC70',
                },
                darkblue: '#2C3E50',
            },
            fontFamily: {
                sans: ['Pretendard', 'Inter', 'sans-serif'],
                mono: ['Roboto Mono', 'monospace'],
            }
        },
    },
    plugins: [],
}
