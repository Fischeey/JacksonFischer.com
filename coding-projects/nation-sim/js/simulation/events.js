// js/simulation/events.js

export const EVENT_DEFINITIONS = {
    // --- NATION-WIDE EVENTS ---
    famine: {
        id: "famine",
        name: "Severe Famine",
        scope: "nation",
        rarity: "medium", // ~1.5% chance per turn per nation
        targetMetric: "populationGrowth",
        impactRange: [-0.50, -0.20], // -20% to -50% growth penalty
        durationRange: [30, 80],
        description: (nation, val) => `${nation.name} has been struck by a severe famine! Population growth decreased by ${Math.abs(Math.round(val * 100))}%.`
    },
    diseaseOutbreak: {
        id: "diseaseOutbreak",
        name: "Disease Outbreak",
        scope: "nation",
        rarity: "medium",
        targetMetric: "happiness",
        impactRange: [-30, -10], // -10 to -30 flat happiness drop
        durationRange: [20, 50],
        description: (nation, val) => `A plague has broken out in ${nation.name}! Happiness dropped by ${Math.abs(Math.round(val))}.`
    },
    goldenAge: {
        id: "goldenAge",
        name: "Cultural Golden Age",
        scope: "nation",
        rarity: "low", // ~0.5% chance per turn per nation
        targetMetric: "happiness",
        impactRange: [15, 35], // +15 to +35 flat happiness boost
        durationRange: [40, 100],
        description: (nation, val) => `${nation.name} has entered a Cultural Golden Age! Happiness increased by +${Math.round(val)}.`
    },
    economicBoom: {
        id: "economicBoom",
        name: "Trading Boom",
        scope: "nation",
        rarity: "medium",
        targetMetric: "influence",
        impactRange: [0.30, 0.70], // +30% to +70% influence generation boost
        durationRange: [30, 60],
        description: (nation, val) => `A massive trading boom is sweeping through ${nation.name}! Influence generation increased by +${Math.round(val * 100)}%.`
    },
    militaryReform: {
        id: "militaryReform",
        name: "Military Reformation",
        scope: "nation",
        rarity: "low",
        targetMetric: "militaryPower",
        impactRange: [0.20, 0.50], // +20% to +50% military power multiplier
        durationRange: [40, 90],
        description: (nation, val) => `${nation.name} enacted sweeping military reforms! Military effectiveness increased by +${Math.round(val * 100)}%.`
    },
    politicalCorruption: {
        id: "politicalCorruption",
        name: "Political Scandal",
        scope: "nation",
        rarity: "high", // ~3.0% chance per turn per nation
        targetMetric: "relationsDrift",
        impactRange: [-20, -5], // diplomatic relations penalty
        durationRange: [15, 40],
        description: (nation, val) => `A major political scandal in ${nation.name} has strained its foreign relations.`
    },
    politicalRevolution: {
        id: "politicalRevolution",
        name: "Political Revolution",
        scope: "nation",
        rarity: "low",
        targetMetric: "revolution",
        impactRange: [1, 1],
        durationRange: [1, 1],
        description: (nation, val) => `A sweeping political revolution has fundamentally transformed ${nation.name}! All national attributes have been completely randomized.`
    },
    diplomaticSummit: {
        id: "diplomaticSummit",
        name: "Diplomatic Summit",
        scope: "nation",
        rarity: "medium",
        targetMetric: "relationsBoost",
        impactRange: [15, 35],
        durationRange: [20, 50],
        description: (nation, val) => `${nation.name} hosted a successful diplomatic summit, greatly improving foreign relations across the board!`
    },

    // --- GLOBAL / WORLD EVENTS ---
    fishSpawnCollapse: {
        id: "fishSpawnCollapse",
        name: "Fish Spawn Collapse",
        scope: "global",
        rarity: "low", // ~0.5% chance globally per turn
        targetMetric: "coastalGrowth",
        impactRange: [-0.40, -0.15],
        durationRange: [40, 90],
        description: (val) => `Global ocean currents shifted! Coastal fishing yields have collapsed globally by ${Math.abs(Math.round(val * 100))}%`
    },
    globalStorms: {
        id: "globalStorms",
        name: "Global Storms",
        scope: "global",
        rarity: "medium", // ~1.5% chance globally per turn
        targetMetric: "navalPower",
        impactRange: [-0.30, -0.10],
        durationRange: [25, 60],
        description: (val) => `Treacherous storms rage across the oceans! Naval fleet capacities impaired globally by ${Math.abs(Math.round(val * 100))}%`
    },
    greatHarvest: {
        id: "greatHarvest",
        name: "Great Global Harvest",
        scope: "global",
        rarity: "low",
        targetMetric: "globalGrowth",
        impactRange: [0.20, 0.50],
        durationRange: [30, 70],
        description: (val) => `Favorable weather spans across the continents! Global population growth boosted by +${Math.round(val * 100)}%`
    }
};

export function processEvents(countries, grids, settings, turnNumber) {
    if (!countries || countries.length === 0) return [];

    let triggeredEventsLog = [];
    const numNations = countries.length;

    // Helper to get rarity roll thresholds (reduced by ~15x so events happen at realistic intervals)
    function rollRarity(rarity) {
        let chance = 0.0003; // Low (~0.03% per turn)
        if (rarity === 'medium') chance = 0.001;  // Medium (~0.1% per turn)
        if (rarity === 'high') chance = 0.0025;   // High (~0.25% per turn)
        return Math.random() < chance;
    }

    // 1. PROCESS NATION-WIDE EVENTS
    countries.forEach((nation, nIdx) => {
        if (!nation.activeEvents) nation.activeEvents = [];

        // Tick down existing active events
        nation.activeEvents.forEach(ev => {
            ev.turnsRemaining--;
            // Linear decay calculation: magnitude scales linearly from initial magnitude down to 0
            ev.currentMagnitude = ev.initialMagnitude * (ev.turnsRemaining / ev.durationTotal);
        });
        // Remove expired events
        nation.activeEvents = nation.activeEvents.filter(ev => ev.turnsRemaining > 0);

        // Try triggering a new nation event if nation doesn't already have too many active events (max 2)
        if (nation.activeEvents.length < 2) {
            const nationEventKeys = Object.keys(EVENT_DEFINITIONS).filter(k => EVENT_DEFINITIONS[k].scope === 'nation');
            // Pick a random nation event
            const randomKey = nationEventKeys[Math.floor(Math.random() * nationEventKeys.length)];
            const template = EVENT_DEFINITIONS[randomKey];

            // Nation event probability scales slightly with number of nations or flat rarity
            // As requested: events that apply to nations should be dependent on how many nations there are
            let nationCountMultiplier = Math.max(0.5, Math.min(2.0, 8 / Math.max(1, numNations)));
            let rarityChance = template.rarity === 'high' ? 0.002 : (template.rarity === 'medium' ? 0.0008 : 0.0003);
            rarityChance *= nationCountMultiplier;

            if (Math.random() < rarityChance) {
                // Special handling for politicalRevolution instant effect
                if (template.id === 'politicalRevolution') {
                    nation.personality = {
                        aggression: Number(Math.random().toFixed(2)),
                        riskTaking: Number(Math.random().toFixed(2)),
                        tradeWillingness: Number(Math.random().toFixed(2)),
                        kindness: Number(Math.random().toFixed(2)),
                        militaristic: Number(Math.random().toFixed(2)),
                        careForCitizens: Number(Math.random().toFixed(2)),
                        expansionist: Number(Math.random().toFixed(2))
                    };
                    let logMsg = `[Turn ${turnNumber}] [NATION EVENT] ${template.description(nation, 1)}`;
                    triggeredEventsLog.push(logMsg);
                    return;
                }

                // Special handling for diplomaticSummit instant positive relation boost
                if (template.id === 'diplomaticSummit') {
                    if (nation.relations) {
                        for (let otherId in nation.relations) {
                            nation.relations[otherId] = Math.min(100, nation.relations[otherId] + 25);
                        }
                    }
                    let logMsg = `[Turn ${turnNumber}] [NATION EVENT] ${template.description(nation, 1)}`;
                    triggeredEventsLog.push(logMsg);
                    return;
                }

                // Generate randomized percentage impact & duration
                const [minImpact, maxImpact] = template.impactRange;
                const initialMagnitude = minImpact + Math.random() * (maxImpact - minImpact);
                const [minDur, maxDur] = template.durationRange;
                const durationTotal = Math.round(minDur + Math.random() * (maxDur - minDur));

                const newEventInstance = {
                    eventId: template.id,
                    name: template.name,
                    targetMetric: template.targetMetric,
                    initialMagnitude: initialMagnitude,
                    currentMagnitude: initialMagnitude,
                    durationTotal: durationTotal,
                    turnsRemaining: durationTotal
                };

                nation.activeEvents.push(newEventInstance);
                let logMsg = `[Turn ${turnNumber}] [NATION EVENT] ${template.description(nation, initialMagnitude)}`;
                // console.log(logMsg);
                triggeredEventsLog.push(logMsg);
            }
        }
    });

    // 2. PROCESS GLOBAL EVENTS (Global events should NOT be dependent on how many nations there are)
    let globalEventsObj = (typeof window !== 'undefined' ? window : globalThis);
    if (!globalEventsObj.activeGlobalEvents) globalEventsObj.activeGlobalEvents = [];

    // Tick down existing global events
    globalEventsObj.activeGlobalEvents.forEach(ev => {
        ev.turnsRemaining--;
        ev.currentMagnitude = ev.initialMagnitude * (ev.turnsRemaining / ev.durationTotal);
    });
    globalEventsObj.activeGlobalEvents = globalEventsObj.activeGlobalEvents.filter(ev => ev.turnsRemaining > 0);

    // Try triggering a new global event if none active
    if (globalEventsObj.activeGlobalEvents.length === 0) {
        const globalEventKeys = Object.keys(EVENT_DEFINITIONS).filter(k => EVENT_DEFINITIONS[k].scope === 'global');
        const randomKey = globalEventKeys[Math.floor(Math.random() * globalEventKeys.length)];
        const template = EVENT_DEFINITIONS[randomKey];

        if (rollRarity(template.rarity)) {
            const [minImpact, maxImpact] = template.impactRange;
            const initialMagnitude = minImpact + Math.random() * (maxImpact - minImpact);
            const [minDur, maxDur] = template.durationRange;
            const durationTotal = Math.round(minDur + Math.random() * (maxDur - minDur));

            const newGlobalInstance = {
                eventId: template.id,
                name: template.name,
                targetMetric: template.targetMetric,
                initialMagnitude: initialMagnitude,
                currentMagnitude: initialMagnitude,
                durationTotal: durationTotal,
                turnsRemaining: durationTotal
            };

            globalEventsObj.activeGlobalEvents.push(newGlobalInstance);
            let logMsg = `[Turn ${turnNumber}] [GLOBAL EVENT] ${template.description(initialMagnitude)}`;
            // console.log(logMsg);
            triggeredEventsLog.push(logMsg);
        }
    }

    return triggeredEventsLog;
}

/**
 * Helper to get cumulative active event modifier for a specific metric on a nation
 */
export function getNationEventModifier(nation, targetMetric) {
    let totalMod = 0;
    if (nation.activeEvents) {
        nation.activeEvents.forEach(ev => {
            if (ev.targetMetric === targetMetric) {
                totalMod += ev.currentMagnitude;
            }
        });
    }
    // Also check global events affecting this metric
    let globalEventsObj = (typeof window !== 'undefined' ? window : globalThis);
    if (globalEventsObj.activeGlobalEvents) {
        globalEventsObj.activeGlobalEvents.forEach(ev => {
            if (ev.targetMetric === targetMetric || (targetMetric === 'populationGrowth' && ev.targetMetric === 'globalGrowth')) {
                totalMod += ev.currentMagnitude;
            }
        });
    }
    return totalMod;
}
