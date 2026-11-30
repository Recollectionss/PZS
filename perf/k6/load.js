// Load test for the Game Library backend (REST API + SSR pages) and, optionally, the Next.js frontend.
//
//   k6 run -e BASE_URL=http://localhost:5010 -e FRONT_URL=http://localhost:5011 perf/k6/load.js
//
// Normally started through perf/run.sh, which also stores the results.
import http from 'k6/http';
import { check, sleep } from 'k6';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.2/index.js';

const BASE = (__ENV.BASE_URL || 'http://localhost:5010').replace(/\/$/, '');
const FRONT = (__ENV.FRONT_URL || '').replace(/\/$/, '');
const VUS = Number(__ENV.VUS || 20);
const DURATION = __ENV.DURATION || '30s';
const LABEL = __ENV.LABEL || 'run';
const RESULTS_DIR = __ENV.RESULTS_DIR || '/results';
const ADMIN_EMAIL = __ENV.ADMIN_EMAIL || 'admin@library.com';
const ADMIN_PASSWORD = __ENV.ADMIN_PASSWORD || 'admin123';
const MIN_GAMES = Number(__ENV.MIN_GAMES || 100);

// every request is tagged with one of these names, so the summary has per-endpoint numbers
const ENDPOINTS = [
  'api_list',
  'api_search',
  'api_filter',
  'api_one',
  'ssr_main',
  'ssr_games',
  'ssr_games_search',
  'sign_in',
  ...(FRONT ? ['front_main', 'front_games'] : []),
];

const scenarios = {
  api: { executor: 'constant-vus', exec: 'api', vus: VUS, duration: DURATION },
  ssr: {
    executor: 'constant-vus',
    exec: 'ssr',
    vus: Math.max(1, Math.round(VUS / 2)),
    duration: DURATION,
  },
  // bcrypt makes sign-in CPU-heavy, so it gets a fixed low rate
  auth: {
    executor: 'constant-arrival-rate',
    exec: 'auth',
    rate: 2,
    timeUnit: '1s',
    duration: DURATION,
    preAllocatedVUs: 5,
    maxVUs: 20,
  },
};
if (FRONT) {
  scenarios.front = {
    executor: 'constant-vus',
    exec: 'front',
    vus: Math.max(1, Math.round(VUS / 2)),
    duration: DURATION,
  };
}

// thresholds are only here to make k6 report per-tag sub-metrics; they never fail the run
const thresholds = {};
for (const name of ENDPOINTS) {
  thresholds[`http_req_duration{name:${name}}`] = ['max>=0'];
  thresholds[`http_req_failed{name:${name}}`] = ['rate>=0'];
}

export const options = {
  scenarios,
  thresholds,
  summaryTrendStats: ['avg', 'min', 'med', 'p(90)', 'p(95)', 'p(99)', 'max'],
  insecureSkipTLSVerify: true,
};

const JSON_HEADERS = { 'Content-Type': 'application/json' };

// Same data set on every server: make sure there are at least MIN_GAMES games.
export function setup() {
  const login = http.post(
    `${BASE}/api/auth/sign-in`,
    JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
    { headers: JSON_HEADERS, tags: { name: 'setup' } },
  );
  const first = http.get(`${BASE}/api/game?limit=1`, { tags: { name: 'setup' } });
  if (first.status !== 200) {
    throw new Error(`Backend is not reachable at ${BASE} (status ${first.status})`);
  }
  let total = first.json('total');

  if (login.status === 200 && total < MIN_GAMES) {
    const auth = {
      headers: { ...JSON_HEADERS, Authorization: `Bearer ${login.json('accessToken')}` },
      tags: { name: 'setup' },
    };
    for (let i = total; i < MIN_GAMES; i++) {
      http.post(
        `${BASE}/api/game`,
        JSON.stringify({
          title: `Load test game ${i + 1}`,
          description: 'Generated for the performance test',
          releaseDate: `20${10 + (i % 15)}-0${1 + (i % 9)}-15`,
        }),
        auth,
      );
    }
    total = MIN_GAMES;
  }

  const ids = http
    .get(`${BASE}/api/game?limit=20`, { tags: { name: 'setup' } })
    .json('items')
    .map((g) => g.id);
  return { ids, total };
}

const ok = (res, what) => check(res, { [`${what}: status 200`]: (r) => r.status === 200 });

export function api(data) {
  const page = 1 + Math.floor(Math.random() * 4);
  ok(http.get(`${BASE}/api/game?limit=20&page=${page}`, { tags: { name: 'api_list' } }), 'list');
  ok(http.get(`${BASE}/api/game?search=game&limit=20`, { tags: { name: 'api_search' } }), 'search');
  ok(
    http.get(`${BASE}/api/game?releaseFrom=2012-01-01&sortBy=title&order=asc&limit=20`, {
      tags: { name: 'api_filter' },
    }),
    'filter',
  );
  const id = data.ids[Math.floor(Math.random() * data.ids.length)];
  ok(http.get(`${BASE}/api/game/${id}`, { tags: { name: 'api_one' } }), 'one');
  sleep(0.2);
}

export function ssr() {
  ok(http.get(`${BASE}/`, { tags: { name: 'ssr_main' } }), 'ssr main');
  ok(http.get(`${BASE}/games`, { tags: { name: 'ssr_games' } }), 'ssr games');
  ok(http.get(`${BASE}/games?search=game&page=2`, { tags: { name: 'ssr_games_search' } }), 'ssr search');
  sleep(0.3);
}

export function auth() {
  ok(
    http.post(
      `${BASE}/api/auth/sign-in`,
      JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
      { headers: JSON_HEADERS, tags: { name: 'sign_in' } },
    ),
    'sign in',
  );
}

export function front() {
  ok(http.get(`${FRONT}/`, { tags: { name: 'front_main' } }), 'front main');
  ok(http.get(`${FRONT}/games`, { tags: { name: 'front_games' } }), 'front games');
  sleep(0.3);
}

export function handleSummary(data) {
  const pick = (m) => (m ? m.values : null);
  const perEndpoint = {};
  for (const name of ENDPOINTS) {
    perEndpoint[name] = {
      duration: pick(data.metrics[`http_req_duration{name:${name}}`]),
      failed: pick(data.metrics[`http_req_failed{name:${name}}`]),
    };
  }
  const summary = {
    label: LABEL,
    base_url: BASE,
    front_url: FRONT || null,
    vus: VUS,
    duration: DURATION,
    min_games: MIN_GAMES,
    total: {
      requests: pick(data.metrics.http_reqs),
      duration: pick(data.metrics.http_req_duration),
      failed: pick(data.metrics.http_req_failed),
      checks: pick(data.metrics.checks),
      data_received: pick(data.metrics.data_received),
    },
    endpoints: perEndpoint,
  };
  return {
    [`${RESULTS_DIR}/k6.json`]: JSON.stringify(summary, null, 2),
    stdout: textSummary(data, { indent: ' ', enableColors: false }),
  };
}
