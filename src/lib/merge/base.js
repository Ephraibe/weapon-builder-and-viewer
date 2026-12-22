import { DefaultWeaponConfig } from '../defaults/weapon.js';
import { DeepMerge } from './general.js';
import { ModifierMerge } from './general.js';
import { MultishotMerge } from '.multishot.js';

export function resolveWeapon(rawConfig) {
  const attack = structuredClone(rawConfig);
  resolveAttack(attack, undefined, "base", new Set());
  return attack;
}

// kind: "base" | "chain" | "midair"
// baseAttack: for a midair attack, the base attack it belongs to (used for its shots)
// seen: attacks already resolved, so a chain that loops back doesn't recurse forever
export function resolveAttack(attack, parent, kind, seen) {
  if (seen.has(attack)) return attack;
  seen.add(attack);

  // 1. Merge 'attack' with DefaultWeaponConfig. Note that DefaultWeaponConfig lacks any Modifiers or Chain.FollowUp
  // 4.1 Merge the midair attack with the base attack, and set IsMidair to true. Note that the base attack CAN have Modifiers, so any of those will be
  // replicated to the midair attack. The MidairAttack, Multishot.Shots, and Chain.FollowUp fields of the base attack will still be skipped.
  DeepMerge(attack, parent ?? DefaultWeaponConfig);
  if (kind === "midair") attack.IsMidair = true;

  // 2. Merges attack's modifiers with their respective default tables
  // 4.2 Any Modifiers the midair attack has that are not shared with the base attack are resolved here.
  ModifierMerge(attack);

  // 3. Given the attack has the Multishot modifier and also has UniqueShots enabled, for the max possible Count, an subAttack is added to the Shots field and
  // defaults to its parent. Fields included in INHERITED_FIELDS are excluded from subAttacks
  // 4.3 same as above, but since a parent exist here, the function specifically looks for corresponding Multishot.Shots[] entries to default to. If they are
  // not found, the subattacks default to the midair attack instead
  MultishotMerge(attack, parent);

  // 4. Given the attack has the MidairAttack modifier, and some meaningful change has been added to it, resolve the modifier by defaulting it to the base attack
  if (kind !== "midair") {
    const midair = attack.MidairAttack;
    if (midair && Object.keys(midair).length > 0) {
      attack.MidairAttack = resolveAttack(midair, attack, "midair", seen);
    } else {
      delete attack.MidairAttack;
    }
  }

  // 4.5 comment about how midair attack interacts with this. loops until the attack loops into an attack its seen or there are no more followup attacks
  // 5. chain: the follow-up's parent is this attack
  const next = attack.Chain.FollowUp;
  if (next) {
    attack.Chain.FollowUp = resolveAttack(
      next, attack, kind === "midair" ? "midair" : "chain", seen
    );
  }
  return attack;
}