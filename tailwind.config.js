/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#0A0A0B', 2: '#111113', 3: '#18181B', 4: '#222226' },
        bone: { DEFAULT: '#ECE8E1', 2: '#CFCAC1' },
        mute: '#8F8B85',
        ember: { DEFAULT: '#FF5A36', soft: '#FF8A6B', deep: '#C7381A' },
        // Per-demo brand tokens, set as RGB triplets on each demo's root element.
        d: {
          bg: v('--d-bg'),
          fg: v('--d-fg'),
          card: v('--d-card'),
          muted: v('--d-muted'),
          line: v('--d-line'),
          accent: v('--d-accent'),
          accent2: v('--d-accent2'),
          onaccent: v('--d-onaccent'),
        },
      },
      fontFamily: {
        sans: ['"Inter Tight Variable"', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
        'd-display': 'var(--d-display)',
        'd-body': 'var(--d-body)',
      },
      fontSize: {
        mega: ['clamp(3.5rem, 9.4vw, 11rem)', { lineHeight: '0.94', letterSpacing: '-0.045em' }],
        huge: ['clamp(2.6rem, 7vw, 7.5rem)', { lineHeight: '0.92', letterSpacing: '-0.04em' }],
        big: ['clamp(2rem, 4.6vw, 4.6rem)', { lineHeight: '0.98', letterSpacing: '-0.035em' }],
      },
      maxWidth: { site: '1440px' },
      transitionTimingFunction: {
        expo: 'cubic-bezier(0.16, 1, 0.3, 1)',
        silk: 'cubic-bezier(0.65, 0, 0.35, 1)',
      },
      keyframes: {
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        spin: { to: { transform: 'rotate(360deg)' } },
        pulse2: { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.35 } },
      },
      animation: {
        marquee: 'marquee 38s linear infinite',
        'spin-slow': 'spin 22s linear infinite',
        pulse2: 'pulse2 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
