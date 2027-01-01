"use client";

/**
 * توابع کمکی، موقعیت‌یابی و پاک‌سازی قفس واژه در صحنه
 */

import * as THREE from "three";
import { SceneBridge } from "../types";
import type { CageState } from "../cage";

/** ارتفاع هدف قفس — سینه/سر بازیکن */
export const CAGE_TARGET_Y = 1.55;

export function writeCageEta(b: SceneBridge, eta: number): void {
  b.cageEta = eta;
}

export function flagCageHit(b: SceneBridge): void {
  b.cageHit = true;
}

export function flagCageWhiff(b: SceneBridge): void {
  b.cageWhiff = true;
}

export function writeCagePos(b: SceneBridge, x: number, z: number): void {
  b.cagePos.x = x;
  b.cagePos.z = z;
}

export function deactivateCage(
  st: React.MutableRefObject<CageState | null>,
  body: THREE.Mesh | null,
  registry: React.RefObject<THREE.Mesh[]>,
  inRegistry: React.MutableRefObject<boolean>,
  group: THREE.Group | null,
): void {
  st.current = null;
  const list = registry.current;
  if (inRegistry.current && list && body) {
    const i = list.indexOf(body);
    if (i >= 0) list.splice(i, 1);
    inRegistry.current = false;
  }
  if (group) group.visible = false;
}
