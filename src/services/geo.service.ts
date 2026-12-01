
type NominatimPlace = {
  place_id: number;
  name?: string;
  display_name: string;
  lat: string;
  lon: string;
  category: string;
  type: string;
  address?: {
    country_code?: string;
  };
};

type GeoResult = {
  name: string;
  displayName: string;
  latitude: number;
  longitude: number;
  category: string;
  type: string;
  provider: string;
};

const API_URL = "https://nominatim.openstreetmap.org/search";
const CACHE_TTL = 24 * 60 * 60 * 1000;
const MIN_INTERVAL = 1100;

const cache = new Map<
  string,
  { data: GeoResult[]; expiresAt: number }
>();

let nextRequestTime = 0;
let requestQueue: Promise<void> = Promise.resolve();

function scheduleRequest<T>(task: () => Promise<T>): Promise<T> {
  const execution = requestQueue.then(async () => {
    const delay = Math.max(0, nextRequestTime - Date.now());

    if (delay > 0) {
      await new Promise<void>((resolve) =>
        setTimeout(resolve, delay)
      );
    }

    nextRequestTime = Date.now() + MIN_INTERVAL;

    return task();
  });

  requestQueue = execution.then(
    () => undefined,
    () => undefined
  );

  return execution;
}

export const geoService = {
  async search(placeName: string): Promise<GeoResult[]> {
    const query = placeName.trim();

    if (!query || query.length > 100) {
      throw new Error("INVALID_PLACE_NAME");
    }

    const cacheKey = query.toLowerCase();
    const cached = cache.get(cacheKey);

    if (cached && cached.expiresAt > Date.now()) {
      return cached.data;
    }

    const url = new URL(API_URL);

    url.searchParams.set("q", query);
    url.searchParams.set("countrycodes", "ps");
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("addressdetails", "1");
    url.searchParams.set("limit", "10");

    const results = await scheduleRequest(async () => {
      // Another request may have populated the cache.
      const recent = cache.get(cacheKey);

      if (recent && recent.expiresAt > Date.now()) {
        return recent.data;
      }

      let response: globalThis.Response;

      try {
        response = await fetch(url.toString(), {
          headers: {
            "User-Agent":
              process.env.NOMINATIM_USER_AGENT ||
              "QaryatiStudentProject/1.0 (educational project)",
            "Accept": "application/json"
          },
          signal: AbortSignal.timeout(8000)
        });
      } catch {
        throw new Error("GEOCODING_UNAVAILABLE");
      }

      if (!response.ok) {
        throw new Error("GEOCODING_UNAVAILABLE");
      }

      let places: NominatimPlace[];

      try {
        const data: unknown = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("INVALID_RESPONSE");
        }

        places = data as NominatimPlace[];
      } catch {
        throw new Error("GEOCODING_UNAVAILABLE");
      }

      const allowedTypes = new Set([
        "city",
        "town",
        "village",
        "hamlet",
        "locality"
      ]);

      const filtered = places
        .filter(
          (place) =>
            place.category === "place" &&
            allowedTypes.has(place.type) &&
            place.address?.country_code === "ps"
        )
        .map((place): GeoResult => ({
          name: place.name || query,
          displayName: place.display_name,
          latitude: Number(place.lat),
          longitude: Number(place.lon),
          category: place.category,
          type: place.type,
          provider: "OpenStreetMap / Nominatim"
        }))
        .filter(
          (place) =>
            Number.isFinite(place.latitude) &&
            Number.isFinite(place.longitude) &&
            place.latitude >= -90 &&
            place.latitude <= 90 &&
            place.longitude >= -180 &&
            place.longitude <= 180
        );

      cache.set(cacheKey, {
        data: filtered,
        expiresAt: Date.now() + CACHE_TTL
      });

      return filtered;
    });

    return results;
  }
};
