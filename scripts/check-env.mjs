// Runs automatically before `npm run build` (npm "prebuild" hook).
// Stops a release build that has no server address, so the app can never again ship in silent demo mode
// (demo mode shows fake data: no real comments, no real Spotlight tool).
import { existsSync, readFileSync } from 'node:fs';

// `node scripts/check-env.mjs play` checks the Google Play build's settings (.env.play); with no argument, the normal build's.
const mode = process.argv[2] === 'play' ? 'play' : 'production';
const files = [`.env.${mode}.local`, `.env.${mode}`, '.env.local', '.env'];
let url = process.env.VITE_API_BASE_URL || '';
for (const file of files) {
  if (url || !existsSync(file)) continue;
  const match = readFileSync(file, 'utf8').match(/^\s*VITE_API_BASE_URL\s*=\s*(\S+)\s*$/m);
  if (match) url = match[1].replace(/^["']|["']$/g, '');
}

if (!url && process.env.ALLOW_DEMO_BUILD !== '1') {
  console.error('\n✖ VITE_API_BASE_URL is not set, so this build would run in DEMO mode (fake data).');
  console.error(`  Set it in .env.${mode}, for example:`);
  console.error('    VITE_API_BASE_URL=https://ainews-6bc7.onrender.com/api');
  console.error('  (or run with ALLOW_DEMO_BUILD=1 if a demo build is really what you want)\n');
  process.exit(1);
}
console.log(url ? `✔ API server: ${url}` : '⚠ Building in demo mode (ALLOW_DEMO_BUILD=1)');
