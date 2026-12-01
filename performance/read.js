import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

const base = __ENV.BASE_URL || 'http://host.docker.internal:3001/api/v1';
const readFailures = new Rate('read_check_failures');

export const options = {
  scenarios: {
    village_search: {
      executor: 'constant-vus', vus: 1, duration: '20s',
      gracefulStop: '5s',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.05'],
    read_check_failures: ['rate<0.05'],
  },
};

export default function () {
  // Parametrized and paginated read-heavy workload, no writes.
  const paths = [
    '/villages?page=1&limit=10',
    '/villages?search=%D8%A8&sortBy=nameArabic&order=asc&page=1&limit=10',
    '/villages?governorate=%D9%86%D8%A7%D8%A8%D9%84%D8%B3&page=1&limit=10',
  ];
  const path = paths[(__ITER + __VU) % paths.length];
  const response = http.get(`${base}${path}`, { tags: { workload: 'read-heavy' } });
  const ok = check(response, {
    'read HTTP 200': (r) => r.status === 200,
    'read success JSON': (r) => {
      try { return r.json('success') === true; } catch (_) { return false; }
    },
  });
  readFailures.add(!ok);
  sleep(0.5);
}
