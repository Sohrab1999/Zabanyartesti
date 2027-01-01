import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import {
  DEFAULT_WORLD_BOUNDS,
  groundHeightAt,
  queuePlayerJump,
  STEP_UP_TOLERANCE,
  stepPlayer,
  wrapAngleRad,
} from "./physics";
import { makeDummyBridge } from "./fps-logic.test";
import { LAYOUTS, type MapLayout } from "./layouts";

describe("Phase 2: 360-degree Free Roam, Coyote Time & Double Jump Physics", () => {
  it("1. wrapAngleRad normalizes any angle to [-PI, PI] cleanly", () => {
    assert.equal(wrapAngleRad(0), 0);
    assert.ok(Math.abs(wrapAngleRad(Math.PI * 0.5) - Math.PI * 0.5) < 1e-6);
    assert.ok(Math.abs(wrapAngleRad(Math.PI * 2.5) - Math.PI * 0.5) < 1e-6);
    assert.ok(Math.abs(wrapAngleRad(-Math.PI * 2.5) - (-Math.PI * 0.5)) < 1e-6);
    assert.ok(Math.abs(wrapAngleRad(Math.PI * 4)) < 1e-6);

    let angle = 0;
    for (let step = 0; step < 72; step++) {
      angle += 0.1;
      const wrapped = wrapAngleRad(angle);
      assert.ok(wrapped >= -Math.PI && wrapped <= Math.PI);
    }
  });

  it("2. STEP_UP_TOLERANCE equals 0.48m for smooth stepping on crates and ramps", () => {
    assert.equal(STEP_UP_TOLERANCE, 0.48);
    const dustLayout = LAYOUTS.dust;
    const crate = dustLayout.boxes[0]!;

    const floorAboveTolerance = groundHeightAt(crate.x, crate.z, 0.85, dustLayout);
    assert.equal(floorAboveTolerance, crate.h);

    const floorBelowTolerance = groundHeightAt(crate.x, crate.z, 0.5, dustLayout);
    assert.equal(floorBelowTolerance, 0);
  });

  it("3. Dynamic Map Bounds are respected by stepPlayer", () => {
    const origBounds = LAYOUTS.range.bounds;
    delete LAYOUTS.range.bounds;

    const b = makeDummyBridge();
    const cam = new THREE.PerspectiveCamera(75, 1, 0.1, 100);
    b.pos.x = 20;
    b.pos.z = 15;
    b.vel.x = 0;
    b.vel.z = 0;

    stepPlayer(b, cam, 75, 0, 0.02);
    assert.ok(b.pos.x <= DEFAULT_WORLD_BOUNDS.maxX);
    assert.ok(b.pos.z <= DEFAULT_WORLD_BOUNDS.maxZ);

    const customLayout: MapLayout = {
      id: "range",
      boxes: [],
      jumpPads: [],
      bounds: { minX: -25, maxX: 25, minZ: -20, maxZ: 20 },
    };
    LAYOUTS.range.bounds = customLayout.bounds;
    b.pos.x = 18;
    b.pos.z = 12;
    stepPlayer(b, cam, 75, 0, 0.02);
    assert.ok(Math.abs(b.pos.x - 18) < 0.2);
    assert.ok(Math.abs(b.pos.z - 12) < 0.2);
    LAYOUTS.range.bounds = origBounds;
  });

  it("4. Grounded Jump executes immediately and sets airJumpsLeft to 1", () => {
    const b = makeDummyBridge();
    b.isGrounded = true;
    b.coyoteTimer = 0.12;
    b.airJumpsLeft = 0;

    const jumped = queuePlayerJump(b);
    assert.equal(jumped, true);
    assert.ok(b.jumpVy >= 4.6);
    assert.equal(b.coyoteTimer, 0);
    assert.equal(b.airJumpsLeft, 1);
    assert.equal(b.isGrounded, false);
  });

  it("5. Coyote Time allows jump within 0.12s after walking off ledge", () => {
    const b = makeDummyBridge();
    b.isGrounded = false;
    b.coyoteTimer = 0.09;
    b.airJumpsLeft = 1;

    const jumped = queuePlayerJump(b);
    assert.equal(jumped, true);
    assert.ok(b.jumpVy >= 4.6);
    assert.equal(b.coyoteTimer, 0);
    assert.equal(b.airJumpsLeft, 1);
  });

  it("6. Double Jump / Tactical Air Jump executes in mid-air", () => {
    const b = makeDummyBridge();
    b.isGrounded = false;
    b.coyoteTimer = 0;
    b.airJumpsLeft = 1;

    const airJumped = queuePlayerJump(b);
    assert.equal(airJumped, true);
    assert.ok(b.jumpVy >= 4.4);
    assert.equal(b.airJumpsLeft, 0);

    const buffered = queuePlayerJump(b);
    assert.equal(buffered, true);
    assert.equal(b.jumpBufferTimer, 0.12);
  });

  it("7. Jump Input Buffer triggers jump automatically upon landing", () => {
    const b = makeDummyBridge();
    const cam = new THREE.PerspectiveCamera(75, 1, 0.1, 100);
    b.jumpY = 0.08;
    b.jumpVy = -2.0;
    b.jumpBufferTimer = 0.09;
    b.isGrounded = false;

    stepPlayer(b, cam, 75, 0, 0.05);

    assert.ok(b.jumpVy >= 4.6);
    assert.equal(b.jumpBufferTimer, 0);
  });
});
