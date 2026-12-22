import { GetModifierType } from './general.js';
import { DeepMerge } from './general.js';

const INHERITED_FIELDS = Set([
	"Cast",
	"Projectile",
	"Charge",
	"Cooldown",
	"Crosshair",
	"Damage",
	"Name",
	"ProjectileModel",
	"Settings",
	"ShotRNG",
	"StraightSegments",
	"Velocity",
	"Visuals",
	
	"WhileCharging",
	"WhileAttacking",
	"WhenAttack",
	"WhileSimulating",
	"WhenPierced",
	"WhenHit",
	"WhenKilled",
	"WhenTerminated",
	"WhileLingering",

	"IsMidair",
])//rememeber to add to this whenever you to to the mian one


// Fill `subAttack` from `parentAttack`, but only the fields in `INHERITED_FIELDS`.
function inheritFields(subAttack, parentAttack) {
  const source = {};
  for (const f of INHERITED_FIELDS) {
    if (parentAttack[f] !== undefined) source[f] = parentAttack[f];
  }
  DeepMerge(subAttack, source);
}


// For each possible sub attack of Attack, merge it with the parent attack.
// Add its projectile model to AllProjectiles.
export function MultishotMerge(Attack, baseAttack) {
  const Multishot = Attack.Multishot;
  if (!Multishot?.UniqueShots) return;
  Multishot.Shots ??= {};

  let Count = Multishot.Count;
  for (const [name, mod] of Object.entries(Attack.WhileCharging)) {
    if (GetModifierType(name) === "InterpolateVariable" && mod.Directory === "Multishot.Count") {
      Count = Math.max(mod.Max, mod.Min, Count);
    }
  }

  for (let i = 1; i <= Count; i++) {
    Multishot.Shots[i] ??= {};
    const shot = Multishot.Shots[i];
    const baseShot = baseAttack?.Multishot?.Shots?.[i];   // only exists for a midair attack
    if (baseShot) inheritFields(shot, baseShot);          // first fallback: matching base shot
    inheritFields(shot, Attack);                          // second fallback: the attack itself
    ModifierMerge(shot);
  }
}