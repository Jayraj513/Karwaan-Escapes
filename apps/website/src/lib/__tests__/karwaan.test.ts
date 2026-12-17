import assert from "node:assert/strict";
import test from "node:test";
import {
  getDistantRangeHeight,
  getMidgroundHeight,
  getTrailPoint,
} from "../../components/three/terrainMath.ts";
import { DEMO_TRIPS } from "../../data/trips.ts";
import { enquirySchema } from "../validation.ts";

test("enquirySchema accepts a valid demo enquiry payload", () => {
  const result = enquirySchema.safeParse({
    fullName: "Aarav Kulkarni",
    mobileNumber: "+91 98765 43210",
    email: "aarav@example.com",
    interestedTrip: "Sahyadri Cloud-Ridge Traverse",
    numberOfTravellers: 3,
    preferredDate: "August weekend",
    message: "Interested in moderate weekend ridge trek details once announced.",
    consent: true,
  });
  assert.equal(result.success, true);
});

test("enquirySchema rejects missing consent and invalid phone number", () => {
  const result = enquirySchema.safeParse({
    fullName: "Aarav",
    mobileNumber: "123",
    email: "",
    interestedTrip: "Sahyadri Cloud-Ridge Traverse",
    numberOfTravellers: 2,
    message: "Hello there, looking for details.",
    consent: false,
  });
  assert.equal(result.success, false);
  const paths = result.error.issues.map((i) => i.path[0]);
  assert.ok(paths.includes("mobileNumber"));
  assert.ok(paths.includes("consent"));
});

test("DEMO_TRIPS entries are all explicitly flagged as demo and have unique slugs", () => {
  const slugs = new Set<string>();
  for (const trip of DEMO_TRIPS) {
    assert.equal(trip.isDemo, true);
    assert.ok(trip.slug.length > 0);
    assert.ok(!slugs.has(trip.slug), `Duplicate slug: ${trip.slug}`);
    slugs.add(trip.slug);
  }
});

test("3D Sahyadri terrainMath produces finite heights and continuous trail points", () => {
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const pt = getTrailPoint(t);
    assert.ok(Number.isFinite(pt.x) && Number.isFinite(pt.y) && Number.isFinite(pt.z));
    const groundY = getMidgroundHeight(pt.x, pt.z);
    assert.ok(Math.abs(pt.y - groundY) < 1e-6);
    const distantY = getDistantRangeHeight(pt.x, -28);
    assert.ok(Number.isFinite(distantY));
  }
});
