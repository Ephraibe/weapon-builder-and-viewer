export const Modifiers = {
    AttachToTarget: {
        Duration: 3600, // how long the weld persists before auto-unanchoring; 0 = uses Projectile.AnchorDuration behavior as before
        Massless: true, // whether the attached bullet becomes massless
    },
    ExecuteAttack: {
        Origin: "Result", // ["Result", "Player", "Initial", "Projectile", "Custom"]
        Direction: "Result", // ["Result", "Player", "Initial", "Reflect"]
        Velocity: "Original", // ["Result", "Initial", "Custom"]
        Charge: "Result", // ["Result", "Random", "Custom"]
        Midair: {
            Anchor: "Result", // ["Result", "Player", "Random", "Custom"]
            VerticalCheck: 3.5,
            IndividualUpdate: false,
        },
        Attack: "Default",
    },
    ExistingProjectile: {
        Use: true, // If true, an existing projectile will be used for this attack
        Require: true, // If true, an existing projectile will be required for this attack
        Block: false, // If true, the attacks will fail if the max amount of projectiles are out
        Max: Infinity, // Maximum amount of projectiles allowed
        UsePosition: true, // If true, the projectile will be placed at the attack position
        UseDirection: true,
        CancelTerminateEvent: true, // If true, the Terminate Event modifiers will be skipped
        Selector: {
            Anchor: "Player", // ["Player", "Result", "Projectile"]
            Type: "MostRecent", // ["Nearest", "Farthest", "MostRecent", "LeastRecent", "Random", "SpecificId"]
            Id: 0, // The specific id chosen when type is specific id
        },
    },
    Explode: {
        Shape: "Sphere", // Shape of the explosion [Block, Sphere] (Custom tba)
        Size: { x: 3, y: 3, z: 3 }, // Size of the explosion
        Position: "Result", // Position of the explosion ["Result", "Projectile", "Player"]
        Offset: { x: 0, y: 0, z: 0, cframe: true }, // Position offset
        Rotation: { x: 0, y: 0, z: 0, cframe: true }, // Rotation offset
        Delay: 0, // How long it takes for the explosion to occur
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
        Repeat: 1,
        Interval: 0,
        UniqueExplosions: false, // If true, each repeat can have its own unique Explode overrides
        Explosions: [], // table to store per-repeat overrides
    },
    Grow: {
        MaxEnvironmentSize: { x: 5, y: 5, z: 5 }, // Maximum size of the projectile
        MaxEntitySize: { x: 5, y: 5, z: 5 }, // Maximum size of the projectile
        EnvironmentGrowthRate: { x: 0.1, y: 0.1, z: 0.1 }, // Rate of growth per tick
        EntityGrowthRate: { x: 0.1, y: 0.1, z: 0.1 }, // Rate of growth per tick
        Compounded: false, // If true, the growth rate will be multiplied by the projectile's size
        ScaleToDistance: false, // If true, the projectile will grow in proportion to the max distance it can travel
    },
    InterpolateVariable: {
        Table: "Config", // ["Config"] Cast tba
        Directory: "None", // Directory of the variable to interpolate.
        Min: 0, // Minimum value of the variable
        Max: 1, // Maximum value of the variable
        Rate: 1, // Rate of change per tick
        Function: "Linear", // Function to interpolate between the min and max values ["Linear", "Compounded"]
        ScaleTo: "None", // ["Distance", "ActiveSegments", "None"] Causes the Variable to Be scaled to said values
        RoundTo: 0, // Number of decimal places to round to
    },
    MidairAttack: {},
    MovePlayer: {
        Constraint: "AlignPosition", // ["AlignPosition", "LinearVelocity"]
        Mode: "Set", // ["Set", "Add"]
        ResetVelocity: false,
        ForceLimitMode: "PerAxis",
        MaxAxesForce: { x: 10000, y: 10000, z: 10000 },
        ForceRelativeTo: "World",
        PointFrom: "Projectile",
        // ["Projectile", "Player", "Result", "World", "NearestEntity", "FarthestEntity", "RandomEntity", "SpecificStep"] (near/far from projectile)
        PointTo: "Result",
        // ["Projectile", "Player", "Result", "World", "NearestEntity", "FarthestEntity", "RandomEntity", "RandomDirection", "AimDirection", "SpecificStep", "PlayerModeDirection"]
        Radius: 15000, // For when PointTowards is set to nearest entity
        RequireLOS: false, // For when PointTowards is set to nearest entity
        StepIndex: 1,
        Magnitude: 100,
        Lifetime: 0.2,
        Invert: false,
        DirectionOffset: { x: 0, y: 0, z: 0, cframe: true },
        PositionOffset: { x: 0, y: 0, z: 0 },
        Align: {
            RigidityEnabled: false,
            MaxVelocity: Infinity,
            Responsiveness: 10,
        },
    },
    MoveTarget: {
        RigidityEnabled: false,
        Reverse: false,
        MaxVelocity: Infinity,
        DirectionOffset: { x: 0, y: 0, z: 0, cframe: true },
        Responsiveness: 10,
        Magnitude: 100,
        Lifetime: 0.2,
        Direction: "Initial", // Direction the force pushes the player [Initial, Player, Result, TowardsResult, MoveDirection]
        ForceLimitMode: "Magnitude",
        ForceRelativeTo: "Attachment0",
        MaxAxesForce: { x: 10000, y: 10000, z: 10000 },
    },
    Multishot: {
        Count: 1, // How many attacks are performed
        SpaceBetween: 0, // Space between each attack
        Spread: 0, // Total angular spread of the attack in degrees
        SpreadScale: 1, // hard to explain :/
        Interval: 0, // Interval of time between each attack
        Radial: false, // unused
        UniqueShots: false, // If true, each attack can have their own unique configurations
        Shots: [], // table to store the attacks
        AngleStep: false, // Predetermined angle between each shot
        Loop: false, // Combined with angle step, this will cause the shot angle to reset to 0 when the angle exceeds the spread
    },
    OffsetPosition: {
        MoveFrom: "Result",
        // ["Projectile", "Player", "Result", "World", "NearestEntity", "FarthestEntity", "RandomEntity", "SpecificStep"]
        RelativeTo: "Result",
        // ["Projectile", "Player", "Result", "World", "NearestEntity", "FarthestEntity", "RandomEntity", "RandomDirection", "AimDirection", "SpecificStep", "PlayerModeDirection"]
        Radius: 15000, // For when PointTowards is set to nearest entity
        RequireLOS: false, // For when PointTowards is set to nearest entity
        StepIndex: 1, // For when OffsetFrom is set to SpecificStep, this is the step that it will get the direction from
        Offset: { x: 0, y: 0, z: 0, cframe: true },
        Alpha: 1, // the percentage the direction changes
        MinimumDistanceMoved: 0, // Minimum distance from the original position
        MaximumDistanceMoved: Infinity, // Maximum distance from the original position
    },
    OffsetDirection: {
        Offset: { x: 0, y: 0, z: 0, cframe: true },
        PointFrom: "Projectile",
        // ["Projectile", "Player", "Result", "World", "NearestEntity", "FarthestEntity", "RandomEntity", "SpecificStep"] (near/far from projectile)
        PointTo: "Result",
        // ["Projectile", "Player", "Result", "World", "NearestEntity", "FarthestEntity", "RandomEntity", "RandomDirection", "AimDirection", "SpecificStep", "PlayerModeDirection"]
        Radius: 15000, // For when PointTowards is set to nearest entity
        RequireLOS: false, // For when PointTowards is set to nearest entity
        StepIndex: 1, // For when OffsetFrom is set to SpecificStep, this is the step that it will get the direction from
        Alpha: 1, // the percentage the direction changes
        MinimumDegreesMoved: 0, // Minimum distance from the original direction
        MaximumDegreesMoved: Infinity, // Maximum distance from the original direction
    },
    Reflect: {
        Count: 1, // How many times the projectile can reflect off of surface
        Angle: 45, // the angle of the reflection
        VelocityRetained: 1, // Percentage of velocity that is retained when reflecting
        TrueReflect: true, // If true, the projectile will actually be reflected realistically instead of at a specific angle
        ReflectEntities: true, // If true, the projectile will reflect off of other entities
    },
    SetAcceleration: {
        Acceleration: { x: 0, y: 0, z: 0 },
    },
    SetPhysicsSteps: {
        PhysicsSteps: 0,
    },
    SetVelocity: {
        Velocity: 300, // Velocity of the projectile
    },
    Terminate: {
        Mode: "Current", // ["All", "Current", "SpecificId", "Others"]
        FastTrack: false, // If true, this skips a bunch of stuff in the terminate function
        Linger: true, // If true, the projectile will linger for the linger time after the projectile stops
        Id: 0, // Only applies to mode specific id
    },
};