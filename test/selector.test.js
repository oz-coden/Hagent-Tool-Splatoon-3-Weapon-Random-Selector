import test from "node:test";
import assert from "node:assert/strict";
import { invokeTool, run } from "@hagent/core";
import { drawWeapon, formatWeapon, weaponModes, weaponSelector, isWeaponMode } from "../dist/index.js";

function enumerate(mode) {
  let size;
  drawWeapon(mode, n => { size = n; return 0; });
  return Array.from({length:size}, (_,i) => drawWeapon(mode, () => i).weapon);
}

test("normal mode gives each entry one slot, in catalog order", () => {
  const modes = Object.keys(weaponModes);
  assert.equal(modes.length, 12);
  const pool = modes.slice(1).flatMap(enumerate);
  assert.equal(new Set(pool).size, 160);
  assert.equal(pool.length, 160);
  assert.deepEqual(enumerate(undefined), pool);
  assert.deepEqual(enumerate("normal_mode"), pool);
  assert.equal(formatWeapon(drawWeapon(undefined, () => 0)), "選ばれたのは、「ボールドマーカー」でした！");
  assert.ok(isWeaponMode("spiner_mode"));
});

test("direct Hagent calls return structured results for all modes", async () => {
  const tool = weaponSelector();
  assert.equal(tool.cacheable, false);
  for (const mode of Object.keys(weaponModes)) {
    const result = await invokeTool(tool, {mode});
    assert.equal(result.mode, mode);
    assert.ok(enumerate(mode).includes(result.weapon));
    assert.equal(result.label, mode === "normal_mode" ? null : weaponModes[mode]);
  }
  assert.equal((await invokeTool(tool, {})).label, null);
  assert.match(formatWeapon(drawWeapon("roller_mode")), /（ローラー限定）$/);
});

test("invalid values and denied calls do not draw", async () => {
  const tool = weaponSelector();
  for (const mode of ["", "constructor", "__proto__", "invalid", null, 1]) {
    assert.throws(() => drawWeapon(mode), RangeError);
    await assert.rejects(invokeTool(tool, {mode}), error => error.failure?.code === "INVALID_ARGUMENTS");
  }
  await assert.rejects(invokeTool(tool, {extra:true}), error => error.failure?.code === "INVALID_ARGUMENTS");
  await assert.rejects(invokeTool(tool, {}, {authorize:()=>false}), error => error.failure?.code === "DENIED");
  for (const index of [-1, 0.5, NaN, 160]) assert.throws(() => drawWeapon(undefined, () => index));
});

test("model receives structured JSON through a synthetic provider", async () => {
  const result = await run("抽選", {
    model: "offline", tools: [weaponSelector()],
    provider: {
      capabilities: {tools:true,streaming:false},
      async generate({messages,tools}) {
        const last = messages.at(-1);
        if (last.role === "user") return { text:"", calls:[{id:"draw",name:tools[0].name,args:{mode:"brush_mode"}}] };
        return { text:formatWeapon(JSON.parse(last.text)) };
      },
    },
  });
  assert.equal(result.status, "completed");
  assert.match(result.text, /（フデ限定）$/);
});

test("Discord command provides choices, checks permissions and needs no provider", async () => {
  const {definition, wrs} = await import("../examples/discord.js");
  assert.deepEqual(definition.options[0].choices.map(c => c.value),Object.keys(weaponModes));
  const replies = [];
  const interaction = {
    options: { getString: () => "wiper_mode" },
    async deferReply() {},
    async editReply(data) { replies.push(data); },
  };
  await wrs(() => true)(interaction);
  assert.match(replies[0].content, /（ワイパー限定）$/);
  await assert.rejects(wrs(() => false)(interaction), e => e.failure?.code === "DENIED");
  assert.equal(replies[1].content, "この操作は許可されていません。");
});
