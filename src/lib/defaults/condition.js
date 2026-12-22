//Min-Max: Activation Range (Inclusive)
//Invert: If true, runs outside this range instead

export const Conditions = {
    ChargeThreshold: {
        Min: 0,
        Max: 1,
        Invert: false
    },
    ProximityThreshold: {
        OnEnter: true,   // If true, only allows the modifier to run when the projectile enters the range
        OnExit: false,   // If true, only allows the modifier to run when the projectile exits the range
        Constant: false,  // If true, projectile will constantly run the modifier while in range
        Id: 0,            // Use to keep track of specific ProximityThresholds so OnEnter, OnExit, and Constant can work. should have unique ones if multiple PT are used
        Min: 0,           
        Max: 0,          
        DistanceFrom: "Projectile", // ["Projectile", "Player", "Result", "NearestEntity", "FarthestEntity", "RandomEntity"]
        DistanceTo: "Player",       // ["Projectile", "Player", "Result", "NearestEntity", "FarthestEntity", "RandomEntity"]
        Invert: false     
    },
    RunWhenHitBy: {
        Entity: true,       // If true, whenhit fires when a projectile hits an entity
        Environment: true   // If true, whenhit fires when a projectile hits the environment
    },
    ShotIndex: {
        Min: 0,           // Minimum shot index for the modifier to run
        Max: 0,           // Maximum shot index for the modifier to run
        Specific: [],     // Only run on these specific shot indices
        Invert: false     // If true, runs outside this range instead
    },
    StepThreshold: {
        Min: 0,
        Max: 9999,
        Invert: false
    },
}