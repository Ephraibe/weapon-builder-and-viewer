# How weapons are built

Context for building the weapon helper app: a 2D web tool (React, frontend only, no backend) where a user enters a weapon config and sees its trajectory. The app must reproduce the game's config pipeline, so this explains how a config written by a user becomes the full config the game uses, and which defaults fill the gaps. The example weapon below is illustrative (made up), but the defaults and merge rules are taken from the game's `WeaponList` module (Roblox Luau).

v1 scope: charge attacks only. No multishot, chains, or midair attacks yet (section 6 explains them for later).

## 1. The big picture

1. A weapon is a ModuleScript that returns a table (the **raw config**). The user only writes what differs from the defaults.
2. On load, the `WeaponList` module `require`s each weapon and fills every missing field from `Default` (and from `ModifierDefaults` / `Conditions` for modifiers).
3. The merged table is frozen (read-only) and stored in `WeaponList` under the weapon's name.

Rule of thumb: **a field the user wrote is never overwritten. A field the user left out is filled from defaults.**

## 2. Minimal example config

A charged projectile weapon. Only 6 things are written:

```lua
return {
	ProjectileModel = "Pebble",
	Charge = { Time = 1.5 },
	Velocity = { Min = 150, Max = 400 },
	Damage = { Min = 5, Mid = 15, Max = 25 },
	Cast = { Behavior = { Drag = Vector3.new(0.05, 0.05, 0.05) } },
	WhenHit = {
		Explode_1 = { Size = Vector3.new(8, 8, 8) },
	},
}
```

## 3. What the merge fills in

### Top-level fields (from `Default`)

`DeepMerge(config, Default)` walks `Default`. For each key:
- If both sides are tables, it recurses, so the user can set one nested field and keep the siblings.
- If the user's value is `nil`, it copies the default (tables are copied, not shared).
- Otherwise the user's value stays.

For the example, the result keeps the user's values and fills the rest:

| Section | Written by user | Filled from defaults |
|---|---|---|
| `Cast.Behavior` | `Drag` (0.05 on each axis) | `WorldAcceleration = (0,-40,0)`, `LocalAcceleration = (0,0,0)`, `MaxDistance = 500`, offsets |
| `Cast.Collision` | nothing | `Shape = "Ray"`, sizes `(1,1,1)`, `EntityPierce = 1`, `EnvironmentPierce = 1`, `SharedPierce = false` |
| `Charge` | `Time = 1.5` | `Min = 0`, `Mid = 0.5`, `Max = 1`, `Cancel = 3600`, `Store = true`, `StoreTime = 2` |
| `Velocity` | `Min = 150`, `Max = 400` | nothing |
| `Damage` | `Min`, `Mid`, `Max` | all falloffs (height, distance, segment) at 999 / no falloff |
| `Cooldown` | nothing | `Min = 0.2`, `Mid = 0.2`, `Max = 0.3`, `FireDelay = 0`, `FireRate = 0.2` |
| `Crosshair` | nothing | `AimingType = "Physics"`, `SegmentsToPredict = 8`, `CrosshairType = "Default"`, visualize flags off |
| `Projectile` | nothing | `LingerTime = 0`, `Health = 1`, `FireAnchored = true`, `TurnProjectile = true`, `CanCollide = false` |
| `Settings` | nothing | `AutoAttack = false` (so it's a charge attack), `CarryCharge = true`, `CarryVariables = false` |
| `StraightSegments` | nothing | `4` |
| `ShotRNG` | nothing | no spread (`MaxTwo = 0`, `DeviateChance = 0`) |
| Event tables | `WhenHit` only | all other event tables become empty `{}` |

Other fields filled the same way: `Chain` (no follow-up), `PlayerMovement` multipliers, `Name`.

### Modifiers (from `ModifierDefaults`)

Each entry in an event table (`WhenAttack`, `WhenPierced`, `WhenHit`, `WhenKilled`, `WhenTerminated`, `WhileCharging`, `WhileAttacking`, `WhileSimulating`, `WhileLingering`) is a modifier.
- The **modifier type** is its name with a trailing `_number` removed: `Explode_1` and `Explode_2` are both type `Explode`.
- Its missing fields are filled from `ModifierDefaults[type]`.

`Explode_1 = { Size = (8,8,8) }` becomes: `Shape = "Sphere"`, `Position = "Result"`, `Offset`/`Rotation` zero, `Delay = 0`, `Repeat = 1`, `Interval = 0`, `Damage` = Min 5 / Mid 10 / Max 15 with no falloff.

### Conditions (from `Conditions`)

Conditions (`StepThreshold`, `ChargeThreshold`, `RunWhenHitBy`, `ProximityThreshold`, `ShotIndex`) go inside a modifier to limit when it runs. Their defaults only apply if the user **includes the condition table**:

```lua
Explode_1 = { Size = Vector3.new(8,8,8), ChargeThreshold = { Min = 0.5 } }
-- ChargeThreshold becomes { Min = 0.5, Max = 1, Invert = false }
```

If the modifier has no `ChargeThreshold` table at all, no condition is added (it just always runs).

## 4. Charge attacks (v1 scope)

- A weapon is a charge attack when `Settings.AutoAttack` is `false` (the default). Charge attacks fire on release. Auto-attacks only fire repeatedly on hold when `Chain.ChainEnd` is `false` (the default): an auto-attack that is not at the end of its chain chains into itself. With `ChainEnd = true` it ends there instead of looping.
- `Charge.Time` is the total time you can charge. `Min` is the minimum charge needed to fire; `Mid` and `Max` are the charge levels that select the `Cooldown`/`Damage` tiers.
- Power scales **linearly** with charge, between the `Min` and `Max` values of fields like `Velocity` and `Damage`.
- `WhileAttacking` modifiers run every tick (1/60), but only if the attack actually contains an **auto-attack**. It is the auto-attack equivalent of `WhileCharging`. Example: a multishot with 5 charge shots, each with `WhileAttacking` modifiers: none of them ever run, because nothing in the attack is an auto-attack. If one of those shots is swapped for an auto-attack, the `WhileAttacking` modifiers on all of the shots run, not just the auto-attack shot's. `PlayerMovement.WhileAttacking` (WalkSpeed/JumpPower multipliers) is a separate, related setting.
- `WhileCharging` is the mirror: its modifiers run every tick (1/60) while charging, but only if the attack actually contains a **charge attack**. A multishot of auto-attack shots with `WhileCharging` modifiers never runs them, but once it contains a charge attack, the `WhileCharging` modifiers on all of its shots run. `InterpolateVariable` is the standard way to change a config variable as charge grows (`Directory` is the dotted path to the variable, e.g. `"Multishot.Count"`; `Min`/`Max`/`Rate`/`Function = "Linear"`).

## 5. What affects the trajectory

For the simulator, these fields decide the path:
- `Velocity.Min` / `Velocity.Max` (launch speed, scaled by charge)
- `Cast.Behavior.WorldAcceleration` (default gravity `(0,-40,0)`) and `LocalAcceleration`
- `Cast.Behavior.Drag` (per axis, fraction of velocity removed each step; compounds as `(1-d)^(n-1)`; terminal velocity is `A/d` for acceleration `A`)
- `Cast.Behavior.MaxDistance` (range cap, default 500)
- `StraightSegments` (number of initial steps where the projectile is unaffected by gravity, drag, and other acceleration, so it moves in a straight line; default 4)
- `Crosshair.AimingType` (`"Physics"` follows the arc, `"Hitscan"` is a straight ray)
- Collision: `EntityPierce`, `EnvironmentPierce`, and the `Reflect` modifier (bounces)
- Modifiers that change motion mid-flight (`SetAcceleration`, `SetVelocity`, `OffsetDirection`, `OffsetPosition`)

## 5b. How motion is simulated

The projectile physics is based on the FastCast module, with edits.

- One step is **1/60 s**. Every step the projectile moves from its last point to its new point and a cast (ray, block, or sphere, per `Cast.Collision.Shape`) is done along that segment. A hit either pierces (uses up pierce) or terminates the projectile. The projectile also terminates when total distance covered reaches `Cast.Behavior.MaxDistance`.
- Within a trajectory, FastCast positions are `origin + v0*t + 0.5*a*t^2` (assumed unchanged from FastCast).
- `StraightSegments`: for the first N steps, gravity, drag, and other acceleration are not applied.
- **Drag and acceleration** are applied by `ComputeDecelVelocity(initVel, decelSegments, drag, wa, la)`, which returns the velocity after `decelSegments` steps in closed form instead of looping. Details:
  - `wa` = `WorldAcceleration`, `la` = `LocalAcceleration`, `drag` = `Cast.Behavior.Drag` (fraction of velocity removed each step).
  - Velocity is split into a world-locked frame: **up** = world Y, **forward** = the horizontal part of the launch direction, **right** = forward x up. So vertical drag and gravity never change horizontal speed, and vice versa. (If firing straight up or down, forward falls back to the world Z axis.)
  - Drag components map to those axes: `drag.Z` -> forward, `drag.X` -> right, `drag.Y` -> up.
  - Each step is `v += wa; v *= (1 - drag)`, with `wa` folded in before drag. `la` is applied after drag, using an averaged treatment.
  - Per axis, with `n = decelSegments`, `thrust = wa*(1 - d) + la*(n/2)`, `decay = (1 - d)^(n - 1)`:
    - if `d ~= 0`: `v_new = (v0 - thrust/d) * decay + thrust/d` (approaches a terminal velocity of `thrust/d`)
    - if `d == 0`: `v_new = v0 + thrust * (n - 1)`

## 6. Things that behave differently (out of scope for v1)

- **Chains:** each `Chain.FollowUp` attack is merged with the *previous attack* (not `Default`), so it inherits everything from it except `FollowUp` itself.
- **Midair attacks:** `MidairAttack` is built from the main attack with the user's overrides on top (`IsMidair = true`). `MidairAttack` and `FollowUp` are not inherited into children.
- **Multishot:** with `UniqueShots`, each shot inherits the attack's fields listed in `MultishotShotDefaults`, then gets its own overrides.
- **Unique explosions:** `Explode.UniqueExplosions` works the same way per repeat.
- Size fields given as a plain number (`EnvironmentSize`, `EntitySize`, `Size`, `MaxSize`) are converted to a `Vector3` of that number on all axes.

## 7. Implementing this in the helper app

- Keep the config format identical to the game's field names and nesting, so a config can be copied between the game and the app.
- Port `Default`, `ModifierDefaults`, and `Conditions` as plain JS objects, and port `DeepMerge` with the same rules (user value wins, missing fills, nested objects merge, `_number` suffix stripped for modifier types).
- Represent `Vector3` as `{x, y, z}`. Skip `Enum` and model/VFX fields (e.g. `ProjectileModel`, `CompleteVFX`); they don't affect the path. `CFrame` fields (e.g. `AttackDirectionOffset`, `AttackPositionOffset`) can change the launch direction and position, so in v1 treat them as zero (their defaults) and add support later.
- In 2D, drop the z axis. Gravity acts on y.
- Keep the merge and physics code in plain JS modules, separate from the React components, so it can be tested on its own.
- Draw on a canvas element (via a React ref). Canvas y increases downward, so flip y when drawing.
- Show the merged config next to the trajectory so users can see which values were defaulted.

## 8. Open questions

These live in the projectile simulation code, not the defaults file, so they are unconfirmed. Ask the user instead of guessing, and record the answer here:
- The exact formula mapping charge to velocity (assumed linear from `Velocity.Min` to `Velocity.Max`).
- How `ComputeDecelVelocity` is called: what `decelSegments` is, and how it relates to `StraightSegments`.
