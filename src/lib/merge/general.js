import { Modifiers } from "../defaults/modifier.js";
import { Conditions } from "../defaults/condition.js";

const HOOKS = new Set([
	"WhileCharging",
	"WhileAttacking",
	"WhenAttack",
	"WhileSimulating",
	"WhenPierced",
	"WhenHit",
	"WhenKilled",
	"WhenTerminated",
	"WhileLingering"
]);

const EXCLUDE = new Set([
	"MidairAttack",
	"Shots",
	"FollowUp"
])

const isObj = v => v !== null && typeof v === "object" && !Array.isArray(v);
const isVec = v => isObj(v) && "x" in v && "y" in v && "z" in v;
const isCfr = v => isVec(v) && "cframe" in v;
const isTable = v => v !== null && typeof v === "object" && !isVec(v);
const getPriority = mod => (isObj(mod) ? mod.Priority ?? 0 : 0);

// Returns modifier names in run order: higher Priority first, then by name
function buildOrder(hook) {
  return Object.keys(hook)
    .filter(name => name !== "_Order")
    .sort((a, b) =>
      getPriority(hook[b]) - getPriority(hook[a]) || a.localeCompare(b)
    );
}

// Adds a ToggleCollisionCheck modifier to the WhenAttack hook if none exists
function defaultCollision(override) {
  const hasToggle = Object.keys(override.WhenAttack).some(
    key => GetModifierType(key) === "ToggleCollisionCheck"
  );

  if (!hasToggle) {
    override.WhenAttack["ToggleCollisionCheck_99"] =
      structuredClone(ModifierDefaults.ToggleCollisionCheck);
  }
}


//=====================================================================================//
//======================================|Exports|======================================//
//=====================================================================================//

export function GetModifierType(name) { return name.replace(/_\d+$/, ""); }

// edits the override object with all the keys from the fallback object that are not present in the override object
export function DeepMerge(override, fallback) {
	if (!isTable(override)) return;

	for (const [k, v] of Object.entries(fallback)) {
		if (isTable(v) && isTable(override[k]) && !EXCLUDE.has(k)) {
			DeepMerge(override[k], v)
		} else if (override[k] == undefined && !EXCLUDE.has(k)) {
			if (isTable(v)) {
				override[k] = Array.isArray(v) ? [] : {};
				DeepMerge(override[k], v);
			} else {
				override[k] = v;
			}
		}
	}
}

// Iterates through all hooks in the overrides object. Each modifier defined in each hook is merged with its corresponding default table from Modifiers,
// and each condition defined in each modifier is merged with its corresponding default table from Conditions.
// The _Order array for each hook is built based on the Priority field of each modifier.
export function ModifierMerge(overrides) {
	// Multishot lives outside of the hooks, so it's merged it separately
	if (overrides.Multishot) { 
		Multishot.Shots ??= {};
		DeepMerge(overrides.Multishot, Modifiers.Multishot); 
	}
	// If InstantCollisionCheck is enabled, a ToggleCollisionCheck modifier is added to the WhenAttack hook if none exists
	if (overrides.Settings.InstantCollisionCheck) { defaultCollision(overrides); }	

	for (const hook of HOOKS) {
		const modifiers = overrides[hook];
		if (!modifiers) continue;

		for (const [name, mod] of Object.entries(modifiers)) {
			if (name === "_Order" || !isTable(mod)) continue;

			const type = GetModifierType(name);
			const defaults = Modifiers[type];
			if (defaults) {
				DeepMerge(mod, defaults);
				if (!mod.Priority) { mod.Priority = 0; }
				for (const [condName, condition] of Object.entries(Conditions)) {
					DeepMerge(mod[condName], condition);
				}
			} else {
				console.warn("Invalid Modifier ", type);
			}
		}
		// Builds the _Order array for the hook based on the Priority of each modifier
		buildOrder(modifiers);
	}
}
