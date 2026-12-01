
import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  scenarios: {
    write_load: {
      executor: "constant-vus",
      vus: 3,
      duration: "20s"
    }
  },
  thresholds: {
    http_req_failed: ["rate<0.05"],
    http_req_duration: ["p(95)<1000"]
  }
};

const BASE_URL =
  __ENV.BASE_URL || "http://host.docker.internal:3001";

const TOKEN = __ENV.API_TOKEN;

export function setup() {
  if (!TOKEN) {
    throw new Error("API_TOKEN is missing");
  }

  // Validate token with a deliberately invalid payload.
  // Expected result: 400 means authentication passed validation.
  const response = http.post(
    `${BASE_URL}/api/v1/sources`,
    JSON.stringify({ title: "" }),
    {
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        "Content-Type": "application/json"
      }
    }
  );

  if (response.status !== 400) {
    throw new Error(
      `Authentication pre-check failed: HTTP ${response.status}`
    );
  }
}

export default function () {
  const headers = {
    Authorization: `Bearer ${TOKEN}`,
    "Content-Type": "application/json"
  };

  const title = `k6-test-${__VU}-${__ITER}-${Date.now()}`;

  // CREATE
  const created = http.post(
    `${BASE_URL}/api/v1/sources`,
    JSON.stringify({
      title,
      author: "k6 Performance Test",
      publishedYear: 2026
    }),
    { headers }
  );

  const createOK = check(created, {
    "CREATE successful": (r) => r.status === 201
  });

  if (!createOK) {
    if (created.status === 401 || created.status === 403) {
      throw new Error(`Authentication failed: ${created.status}`);
    }
    sleep(1);
    return;
  }

  const id = created.json("data.id");

  if (!id) {
    sleep(1);
    return;
  }

  // UPDATE
  const updated = http.patch(
    `${BASE_URL}/api/v1/sources/${id}`,
    JSON.stringify({
      title: `${title}-updated`
    }),
    { headers }
  );

  check(updated, {
    "UPDATE successful": (r) => r.status === 200
  });

  // DELETE
  const deleted = http.del(
    `${BASE_URL}/api/v1/sources/${id}`,
    null,
    { headers }
  );

  check(deleted, {
    "DELETE successful": (r) => r.status === 200
  });

  sleep(1);
}
