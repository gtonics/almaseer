import type { Config } from 'tailwindcss';
const config: Config = { content: ['./app/**/*.{js,ts,jsx,tsx,mdx}','./components/**/*.{js,ts,jsx,tsx,mdx}'], theme: { extend: { colors: { navy: '#071D35', blue: '#123B62', gold: '#C9A56A', cream: '#F5F3EF' } } }, plugins: [] };
export default config;
