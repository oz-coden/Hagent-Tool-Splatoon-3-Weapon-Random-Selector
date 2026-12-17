// The host registers the command and supplies the authorization policy.
import { toolCommand } from "@hagent/interface-discord";
import { weaponSelector, weaponModes, formatWeapon } from "hagent-tool-splatoon-3-weapon-random-selector";

export const definition = {
  name: "wrs",
  description: "スプラトゥーン3のブキを抽選します",
  options: [{
    type: 3,
    name: "mode",
    description: "ブキの種類",
    required: false,
    choices: Object.entries(weaponModes).map(([value, name]) => ({ name, value })),
  }],
};

export function wrs(allow) {
  return toolCommand(
    weaponSelector(),
    interaction => {
      const mode = interaction.options.getString("mode");
      return mode === null ? {} : { mode };
    },
    interaction => ({ authorize: () => allow(interaction) }),
    formatWeapon,
  );
}
