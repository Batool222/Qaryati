
import {
  describe,
  it,
  expect,
  vi,
  afterEach
} from "vitest";

import { geoService } from "../services/geo.service";

describe("Qaryati - Geocoding Service Tests", () => {

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("rejects an empty location query", async () => {
    await expect(
      geoService.search("")
    ).rejects.toThrow("INVALID_PLACE_NAME");
  });

  it("rejects a query longer than 100 characters", async () => {
    await expect(
      geoService.search("a".repeat(101))
    ).rejects.toThrow("INVALID_PLACE_NAME");
  });

  it("returns valid Palestinian locations", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        {
          place_id: 1,
          name: "Nablus",
          display_name: "Nablus, Palestine",
          lat: "32.2211",
          lon: "35.2544",
          category: "place",
          type: "city",
          address: {
            country_code: "ps"
          }
        }
      ]
    });

    vi.stubGlobal("fetch", mockFetch);

    const results = await geoService.search(
      "geo-test-nablus"
    );

    expect(results).toHaveLength(1);
    expect(results[0].name).toBe("Nablus");
    expect(results[0].provider).toBe(
      "OpenStreetMap / Nominatim"
    );
    expect(results[0].latitude).toBeCloseTo(32.2211);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("uses cached results instead of requesting again", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => []
    });

    vi.stubGlobal("fetch", mockFetch);

    const first = await geoService.search(
      "geo-test-cache"
    );

    const second = await geoService.search(
      "geo-test-cache"
    );

    expect(first).toEqual(second);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("handles external service failures safely", async () => {
    const mockFetch = vi.fn().mockRejectedValue(
      new Error("Network unavailable")
    );

    vi.stubGlobal("fetch", mockFetch);

    await expect(
      geoService.search("geo-test-failure")
    ).rejects.toThrow("GEOCODING_UNAVAILABLE");
  });

});
