/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,jsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: '#9F7AEA',
                    50: '#F8F7FF',
                    100: '#F3F1FF',
                    200: '#EBE7FF',
                    300: '#D6BCFA',
                    400: '#B794F4',
                    500: '#9F7AEA',
                    600: '#805AD5',
                    700: '#6B46C1',
                    800: '#553C9A',
                    900: '#44337A',
                },
                secondary: {
                    DEFAULT: '#E9D8FD',
                    light: '#F3F1FF',
                    dark: '#D6BCFA',
                },
            },
            fontFamily: {
                sans: ['Noto Sans Thai', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
            },
            boxShadow: {
                'glow': '0 0 30px rgba(159, 122, 234, 0.2)',
                'glow-lg': '0 0 40px rgba(159, 122, 234, 0.3)',
            },
            animation: {
                'float': 'float 6s ease-in-out infinite',
            },
            keyframes: {
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-20px)' },
                },
            },
        },
    },
    plugins: [],
}
