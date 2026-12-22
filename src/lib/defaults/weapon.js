export const DefaultWeaponConfig = {
    Cast: {
        Behavior: {
            AttackDirectionOffset: { x: 0, y: 0, z: 0, cframe: true }, // How much your direction of attack is offset
            AttackPositionOffset: { x: 0, y: 0, z: 0, cframe: true }, // How much your position of attack is offset
            WorldAcceleration: { x: 0, y: -40, z: 0 }, // Acceleration applied to the projectile in world space
            LocalAcceleration: { x: 0, y: 0, z: 0 }, // Acceleration applied to the projectile in projectile space
            Drag: { x: 0.24, y: 0.24, z: 0.24 }, // Drag; fraction of velocity removed every step
            MaxDistance: 500, // Maximum range of the projectile
        },
        Collision: {
            Shape: "Ray", // Cast shape used for collision detection. [Ray, Block, Sphere] (Custom tba)
            EnvironmentSize: { x: 1, y: 1, z: 1 }, // Cast collision hitbox for the environment
            EntitySize: { x: 1, y: 1, z: 1 }, // Cast collision hitbox for entities
            Rotation: { x: 0, y: 0, z: 0, cframe: true }, // Rotation offset of the cast shape
            EntityPierce: 1, // How many entities the projectile can pierce through
            EnvironmentPierce: 1, // How many environment objects the project can pierce through
            SharedPierce: false, // If true, pierce is shared between all hits
        },
    },
    Chain: {
        FollowUp: null, // Attack that follows current attack
        InputWindow: 0.5, // Amount of time you have to make an input that would result in the follow up attack
        MinCharge: 0, // Minimum time to charge to access the follow up attack
        MaxCharge: 3600, // Maximum time to charge to access the follow up attack
        ChainEnd: false, // On Auto attacks, determines whether the current attack loops infinitely or ends here
    },
    Charge: {
        Time: 1, // Total Time it's possible to charge the attack
        Min: 0, // Minimum charge to fire the weapon
        Mid: 0.5, // Minimum charge to reach the first charge level
        Max: 1, // Minimum charge to reach the second charge level
        Cancel: 3600, // Maximum time you can charge before the attack is canceled
        Store: true, // If true, the player can store full charges while running
        StoreTime: 2, // Dictates how long the charge can be held
    },
    Cooldown: {
        Min: 0.2, // Time it takes to fire again after reaching the min charge level
        Mid: 0.2, // Time it takes to fire again after reaching the mid charge level
        Max: 0.3, // Time it takes to fire again after reaching the max charge level. Also serves as the cooldown for autoattacks
        FireDelay: 0, // Time it takes for an attack to begin
        FireRate: 0.2, // Time it takes for another shot to happen on auto attacking attacks
    },
    Crosshair: {
        AimingType: "Physics", // How Direction is calculated; can be "Hitscan" or "Physics"
        SegmentsToPredict: 8, // How many trajectory segments are predicted
        AccountForReflect: false, // Whether the trajectory prediction will bounce off of obstacles when the reflect modifier is present
        IgnoreEntities: false, // Whether entities are ignored by the crosshair prediction
        UsedAxes: { x: 1, y: 1, z: 1 }, // Axes which are taken into account when shooting a ray from the screen for the attacking direction
        HideWhenNotFiring: true, // Hides the crosshair and charge brackets when NOT firing
        SimulateWhenNotFiring: false, // Simulate the crosshair position when NOT firing
        BracketFollowFurthest: false, // Charge brackets will follow the furthest left and right crosshairs rather than the first and last ones
        VisualizeTrajectory: false, // A line is visualized in the workspace showing the predicted trajectory
        VisualizeImpact: false, // A sphere is shown where the projectile would impact
        Ignore: false, // Ignores this specific crosshair, based on multishot id (or 1 if there is no multishot)
        CrosshairType: "Default",
        // "Default": Crosshair follows the end prediction point as usual
        // "Single": One singular crosshair no matter what, ignore all terrain and sits in the center of the screen
        // "None": Hides the crosshair
    },
    Damage: {
        Min: 5, // Damage dealt to the enemy when the projectile hits
        Mid: 10, // Damage dealt to the enemy when the projectile hits
        Max: 15, // Damage dealt to the enemy when the projectile hits
        HeightFalloff: {
            Begin: 999, // Height difference between the firing point and projectile that will cause falloff
            End: 999, // Height difference between the firing point and projectile that will end falloff
            Min: 0, // Minimum damage when at max falloff
        },
        DistanceFalloff: {
            Begin: 999, // Distance from the firing point that will begin falloff
            End: 999, // Distance from the firing point that will end falloff
            Min: 0, // Minimum damage when at max falloff
        },
        SegmentFalloff: {
            Begin: 999, // Number of segments that will begin falloff
            End: 999, // Number of segments that will end falloff
            Loss: 0, // Loss of damage per segment
        },
    },
    Name: "Default",
    PlayerMovement: {
        WhileCharging: {
            WalkSpeed: 1,
            JumpPower: 1,
        },
        WhileAttacking: {
            WalkSpeed: 1,
            JumpPower: 1,
        },
        Run: {
            Multiplier: 2,
            FireToRunDelay: 0,
            RunToFireDelay: 9 / 60,
        },
    },
    Projectile: {
        LingerTime: 0, // How long the projectile lasts after running out of pierce
        AnchorDuration: 3600, // How long the projectile is anchored/unanchored (depending on its start state) after running out of pierce
        Health: 1, // Amount of health the projectile has
        FireAnchored: true, // If true, projectiles will fire anchored and be unanchored after AnchorDuration
        TurnProjectile: true, // If true, the projectile model rotates towards the trajectory of the cast
        CanCollide: false, // If true, the projectile can collide with the player
        UserId: 14, // Internal ID for the projectile
        ReuseWindow: 0.1, // When UseExisting is true, this number determines how long you have to wait for a projectile to become reusable
    },
    ProjectileModel: "Part6", // Model this attack will be using
    Settings: {
        AutoAttack: false, // If true, this attack will be fired repeatedly on input start, and stopped on input end
        CompleteVFX: false, // Turn this off if you're too lazy to make effects
        CarryCharge: true, // If true, charge percentage will carry when changing to a midair attack and vice versa (also carries variable changes from interpolatevariable)
        CarryVariables: false, // If true, interpolated variables will carry over when transitioning between grounded and midair attacks
    },
    ShotRNG: {
        AxisOne: { x: 0, y: 0, z: 1 }, // First axis of the spread
        AxisTwo: { x: 1, y: 0, z: 0 }, // Second axis of the spread
        MinOne: 0, // Minimum spread angle in degrees on the first axis
        MaxOne: 360, // Maximum spread angle in degrees on the first axis
        MinTwo: 0, // Minimum spread angle in degrees on the second axis
        MaxTwo: 0, // Maximum spread angle in degrees on the second axis
        DeviateChance: 0, // Chance in percent for the projectile to deviate
    },
    StraightSegments: 4, // How many frames the projectile moves straight
    Velocity: {
        Min: 300, // Minimum velocity
        Max: 600, // Maximum velocity
    },
    WhileCharging: {}, // Modifiers that happen when the attack is charging (1/60)
    WhenAttack: {}, // Modifiers that happen when the attack is used
    WhileAttacking: {}, // Modifiers that happen when the player is attacking (1/60)
    WhileSimulating: {}, // Modifiers that happen when the cast updates (1/60)
    WhenPierced: {}, // Modifiers that happen when cast pierces something
    WhenHit: {}, // Modifiers that happen when the cast hits something and has run out of pierce
    WhenKilled: {}, // Modifiers that happen when the cast health reaches 0
    WhenTerminated: {}, // Modifiers that happen when cast is terminated
    WhileLingering: {}, // Modifiers that happen while the projectile is lingering (1/60)
};