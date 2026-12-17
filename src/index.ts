import { randomInt } from "node:crypto";
import type { Tool } from "@hagent/core";
import { baseCategories, weaponCategories } from "./catalog.js";

export type WeaponMode = "normal_mode" | (typeof baseCategories)[number];
export interface WeaponDraw {
  weapon: string;
  mode: WeaponMode;
  label: string | null;
}

export const weaponModes: Readonly<Record<WeaponMode, string>> = Object.freeze({
  normal_mode: "通常モード",
  ...Object.fromEntries(baseCategories.map(mode => [mode, weaponCategories[mode].label])),
} as Record<WeaponMode, string>);

const all = baseCategories.flatMap(mode => weaponCategories[mode].weapons);

export function isWeaponMode(value: unknown): value is WeaponMode {
  return typeof value === "string" && Object.hasOwn(weaponModes, value);
}

/** The optional sampler returns an integer in [0, size). */
export function drawWeapon(
  mode: WeaponMode = "normal_mode",
  sample: (size: number) => number = randomInt,
): WeaponDraw {
  if (!isWeaponMode(mode)) throw new RangeError("Unknown weapon mode");
  const category = mode === "normal_mode" ? undefined : weaponCategories[mode];
  const pool = category?.weapons ?? all;
  const index = sample(pool.length);
  if (!Number.isInteger(index) || index < 0 || index >= pool.length)
    throw new RangeError("Sampler returned an invalid weapon index");
  return { weapon: pool[index]!, mode, label: category?.label ?? null };
}

export function formatWeapon({ weapon, label }: WeaponDraw): string {
  return "選ばれたのは、「" + weapon + "」でした！" + (label ? "（" + label + "）" : "");
}

export function weaponSelector(): Tool<{ mode?: WeaponMode }, WeaponDraw> {
  return {
    name: "draw_splatoon_weapon",
    description: "スプラトゥーン3のブキを1つ抽選します。省略時は全ブキから等確率で選びます。",
    parameters: {
      type: "object",
      properties: {
        mode: {
          type: "string",
          enum: Object.keys(weaponModes),
          description: Object.entries(weaponModes).map(([id,name]) => id + " = " + name).join(", "),
        },
      },
      additionalProperties: false,
    },
    outputSchema: {
      type: "object",
      properties: {
        weapon: { type: "string" },
        mode: { type: "string", enum: Object.keys(weaponModes) },
        label: { anyOf: [{ type: "string" }, { type: "null" }] },
      },
      required: ["weapon", "mode", "label"],
      additionalProperties: false,
    },
    progressLabel: "ブキを抽選中…",
    sideEffect: "read",
    cacheable: false,
    execute: ({mode}) => drawWeapon(mode),
  };
}
