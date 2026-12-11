import fs from 'node:fs';
import path from 'node:path';

const REPORT_PATH = path.resolve('lighthouse-report.json');
const OUTPUT_PATH = path.resolve('metrics.plugin.pagespeed.svg');
const TARGET_URL = 'https://rifqi-dev.vercel.app/';

function scoreColor(score) {
  if (score >= 90) return '#3FB950';
  if (score >= 50) return '#D29922';
  return '#F85149';
}

function toScore(rawScore) {
  if (typeof rawScore !== 'number' || Number.isNaN(rawScore)) return 0;
  return Math.max(0, Math.min(100, Math.round(rawScore * 100)));
}

const rawReport = fs.readFileSync(REPORT_PATH, 'utf8');
const report = JSON.parse(rawReport);
const cats = report.categories || {};

const metrics = [
  { label: 'Performance', score: toScore(cats.performance?.score) },
  { label: 'Accessibility', score: toScore(cats.accessibility?.score) },
  { label: 'Best Practices', score: toScore(cats['best-practices']?.score) },
  { label: 'SEO', score: toScore(cats.seo?.score) },
];

const RADIUS = 25;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const CENTERS_X = [78, 206, 334, 462];
const CENTER_Y = 98;

const gaugesSvg = metrics
  .map((m, idx) => {
    const cx = CENTERS_X[idx];
    const color = scoreColor(m.score);
    const dashOffset = CIRCUMFERENCE * (1 - m.score / 100);
    return `  <g>
    <circle cx="${cx}" cy="${CENTER_Y}" r="${RADIUS}" fill="none" stroke="#21262D" stroke-width="5"/>
    <circle cx="${cx}" cy="${CENTER_Y}" r="${RADIUS}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${CIRCUMFERENCE.toFixed(2)}" stroke-dashoffset="${dashOffset.toFixed(2)}" transform="rotate(-90 ${cx} ${CENTER_Y})"/>
    <text x="${cx}" y="${CENTER_Y + 5}" text-anchor="middle" fill="#F0F6FC" font-family="ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace" font-size="16" font-weight="700">${m.score}</text>
    <text x="${cx}" y="${CENTER_Y + 46}" text-anchor="middle" fill="#8B949E" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="11.5" font-weight="500">${m.label}</text>
  </g>`;
  })
  .join('\n');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="540" height="165" viewBox="0 0 540 165" fill="none" role="img" aria-labelledby="psi-title psi-desc">
  <title id="psi-title">PageSpeed Insights</title>
  <desc id="psi-desc">Lighthouse scores for ${TARGET_URL}: ${metrics.map((m) => `${m.label} ${m.score}`).join(', ')}.</desc>
  <rect x="0.5" y="0.5" width="539" height="164" rx="6" fill="#0D1117" stroke="#21262D" stroke-width="1"/>
  <g transform="translate(20, 18)">
    <path fill="#8B949E" fill-rule="evenodd" d="M14.064 0a8.75 8.75 0 00-6.187 2.563l-.459.458c-.314.314-.616.641-.904.979H3.31a1.75 1.75 0 00-1.49.833L.11 7.607a.75.75 0 00.418 1.11l3.102.954c.037.051.079.1.124.145l2.429 2.428c.046.046.094.088.145.125l.954 3.102a.75.75 0 001.11.418l2.774-1.707a1.75 1.75 0 00.833-1.49V9.485c.338-.288.665-.59.979-.904l.458-.459A8.75 8.75 0 0016 1.936V1.75A1.75 1.75 0 0014.25 0h-.186zM10.5 10.625c-.088.06-.177.118-.266.175l-2.35 1.521.548 1.783 1.949-1.2a.25.25 0 00.119-.213v-2.066zM3.678 8.116L5.2 5.766c.058-.09.117-.178.176-.266H3.309a.25.25 0 00-.213.119l-1.2 1.95 1.782.547zm5.26-4.493A7.25 7.25 0 0114.063 1.5h.186a.25.25 0 01.25.25v.186a7.25 7.25 0 01-2.123 5.127l-.459.458a15.21 15.21 0 01-2.499 2.02l-2.317 1.5-2.143-2.143 1.5-2.317a15.25 15.25 0 012.02-2.5l.458-.458h.002zM12 5a1 1 0 11-2 0 1 1 0 012 0zm-8.44 9.56a1.5 1.5 0 10-2.12-2.12c-.734.73-1.047 2.332-1.15 3.003a.23.23 0 00.265.265c.671-.103 2.273-.416 3.005-1.148z"/>
  </g>
  <text x="44" y="30" fill="#E6EDF3" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="13" font-weight="600">PageSpeed Insights</text>
  <text x="520" y="30" text-anchor="end" fill="#8B949E" font-family="ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace" font-size="12">${TARGET_URL}</text>
  <line x1="20" y1="48" x2="520" y2="48" stroke="#21262D" stroke-width="1"/>
${gaugesSvg}
</svg>
`;

fs.writeFileSync(OUTPUT_PATH, svg, 'utf8');
fs.unlinkSync(REPORT_PATH);

console.log(
  'Rendered metrics.plugin.pagespeed.svg:',
  metrics.map((m) => `${m.label}=${m.score}`).join(', ')
);
