import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

const base = __ENV.BASE_URL || 'http://host.docker.internal:3001/api/v1';
const token = __ENV.K6_TOKEN;
const writeFailures = new Rate('write_check_failures');

// Minimal controlled load: 1 user, max 6 CRUD cycles, no existing village modified.
export const options = {
  scenarios: {
    safe_village_crud: {
      executor: 'shared-iterations', vus: 1, iterations: 6, maxDuration: '60s',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.05'],
    write_check_failures: ['rate<0.05'],
  },
};

const json = { 'Content-Type': 'application/json' };

export function setup() {
  if (!token) throw new Error('Missing K6_TOKEN. Supply a fresh ADMIN JWT through the environment.');
}

export default function () {
  const headers = { ...json, Authorization: `Bearer ${token}` };
  const unique = `${Date.now()}-${__VU}-${__ITER}`;
  const create = http.post(`${base}/villages`, JSON.stringify({
    nameArabic: `k6 test ${unique}`,
    nameEnglish: `k6 test ${unique}`,
    governorate: 'TEST ONLY',
  }), { headers, tags: { operation: 'create' } });

  let id;
  try { id = create.json('data.id'); } catch (_) { id = null; }
  let ok = check(create, { 'create HTTP 201 and id': (r) => r.status === 201 && Number(id) > 0 });
  if (!id || create.status !== 201) {
    writeFailures.add(true);
    sleep(0.3);
    return;
  }

  // Attempt delete even if update fails to keep the test database tidy.
  const update = http.patch(`${base}/villages/${id}`,
    JSON.stringify({ nameArabic: `k6 updated ${unique}` }),
    { headers, tags: { operation: 'update' } });
  ok = check(update, { 'update HTTP 200': (r) => r.status === 200 }) && ok;

  const remove = http.del(`${base}/villages/${id}`, null,
    { headers, tags: { operation: 'delete' } });
  ok = check(remove, { 'delete HTTP 200': (r) => r.status === 200 }) && ok;
  writeFailures.add(!ok);
  sleep(0.3);
}
