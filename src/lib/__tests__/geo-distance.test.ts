import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DUPLICATE_RADIUS_METERS,
  haversineMeters,
} from "../geo-distance";

describe("geo-distance", () => {
  it("returns 0 meters for identical coordinates", () => {
    const dist = haversineMeters(-6.7623, 108.481, -6.7623, 108.481);
    assert.equal(dist, 0);
  });

  it("detects nearby coordinates inside 150m duplicate threshold", () => {
    // ~90 meters north of Sumber center
    const dist = haversineMeters(-6.7623, 108.481, -6.7615, 108.481);
    assert.ok(dist > 70 && dist < 110, `Expected ~89m, got ${dist}m`);
    assert.ok(dist <= DUPLICATE_RADIUS_METERS);
  });

  it("separates distant Kabupaten Cirebon districts outside 150m threshold", () => {
    // Sumber to Kedawung (~6 km)
    const dist = haversineMeters(-6.7623, 108.481, -6.7165, 108.5326);
    assert.ok(dist > 5000 && dist < 9000, `Expected ~7.6km, got ${dist}m`);
    assert.ok(dist > DUPLICATE_RADIUS_METERS);
  });
});
