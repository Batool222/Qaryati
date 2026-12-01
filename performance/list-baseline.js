
import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  stages: [
    { duration: "10s", target: 5 },
    { duration: "20s", target: 10 },
    { duration: "10s", target: 0 }
  ],
  thresholds: {
    http_req_failed: ["rate<0.05"],
    http_req_duration: ["p(95)<1000"]
  }
};

const BASE_URL =
  __ENV.BASE_URL || "http://host.docker.internal:3001";

export default function () {
  const response = http.get(
    `${BASE_URL}/api/v1/villages?page=1&limit=10&sortBy=nameArabic&order=asc`
  );

  check(response, {
    "status is 200": (r) => r.status === 200,
    "response successful": (r) => {
      try {
        const body = r.json();
        return body.success === true &&
          Array.isArray(body.data);
      } catch {
        return false;
      }
    }
  });

  sleep(1);
}
