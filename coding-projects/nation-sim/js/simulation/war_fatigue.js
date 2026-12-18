import { SIMULATION_CONFIG } from './config.js';

export function processWarFatigueAndPeace(countries, pixelOwner, grids, settings) {
    const { width, height } = grids;
    const warFatigueRate = settings.warFatigueRate !== undefined ? settings.warFatigueRate : 0.25;

    // Ensure war tracking properties exist on all nations
    countries.forEach(nation => {
        if (!nation.warTurns) {
            nation.warTurns = {}; // { [otherNationId]: number of turns at war }
        }
        if (!nation.warFatigue) {
            nation.warFatigue = {}; // { [otherNationId]: cumulative fatigue 0 - 100 }
        }
    });

    // Iterate through all pairs of nations to update war fatigue and check for peace / surrender
    for (let i = 0; i < countries.length; i++) {
        for (let j = i + 1; j < countries.length; j++) {
            let nationA = countries[i];
            let nationB = countries[j];

            let statusA = nationA.diplomaticStatus && nationA.diplomaticStatus[nationB.id];
            let statusB = nationB.diplomaticStatus && nationB.diplomaticStatus[nationA.id];

            if (statusA === 'war' && statusB === 'war') {
                // Increment war duration
                nationA.warTurns[nationB.id] = (nationA.warTurns[nationB.id] || 0) + 1;
                nationB.warTurns[nationA.id] = (nationB.warTurns[nationA.id] || 0) + 1;

                // Calculate relative power
                let powerA = nationA.militaryPower.army + (nationA.militaryPower.naval || 0);
                let powerB = nationB.militaryPower.army + (nationB.militaryPower.naval || 0);

                // Accumulate war fatigue based on duration and relative power deficit
                let durationA = nationA.warTurns[nationB.id];
                let durationB = nationB.warTurns[nationA.id];

                // If power is lower than opponent, fatigue accumulates faster
                let deficitA = powerB > powerA ? (powerB - powerA) / Math.max(1, powerA) : 0;
                let deficitB = powerA > powerB ? (powerA - powerB) / Math.max(1, powerB) : 0;

                let fatigueRateA = (0.5 + deficitA * 2.0) * warFatigueRate;
                let fatigueRateB = (0.5 + deficitB * 2.0) * warFatigueRate;

                nationA.warFatigue[nationB.id] = Math.min(SIMULATION_CONFIG.maxWarFatigue, (nationA.warFatigue[nationB.id] || 0) + fatigueRateA);
                nationB.warFatigue[nationA.id] = Math.min(SIMULATION_CONFIG.maxWarFatigue, (nationB.warFatigue[nationA.id] || 0) + fatigueRateB);

                let fatigueA = nationA.warFatigue[nationB.id];
                let fatigueB = nationB.warFatigue[nationA.id];

                // Apply war fatigue penalty to province happiness for both nations
                nationA.provinces.forEach(prov => {
                    prov.happiness = Math.max(5, (prov.happiness || SIMULATION_CONFIG.provinceDefaultHappinessBaseline) - (fatigueA / SIMULATION_CONFIG.warFatigueHappinessDivisor));
                });
                nationB.provinces.forEach(prov => {
                    prov.happiness = Math.max(5, (prov.happiness || SIMULATION_CONFIG.provinceDefaultHappinessBaseline) - (fatigueB / SIMULATION_CONFIG.warFatigueHappinessDivisor));
                });

                // Check for conditional surrender or negotiated peace
                // Surrender requires high fatigue (e.g. >= 95) and power disparity
                let surrenderA = fatigueA >= SIMULATION_CONFIG.maxWarFatigue || (fatigueA >= 95 && fatigueB <= SIMULATION_CONFIG.opponentLowFatigueThreshold && powerB > powerA * SIMULATION_CONFIG.relativePowerSurrenderMultiplier);
                let surrenderB = fatigueB >= SIMULATION_CONFIG.maxWarFatigue || (fatigueB >= 95 && fatigueA <= SIMULATION_CONFIG.opponentLowFatigueThreshold && powerA > powerB * SIMULATION_CONFIG.relativePowerSurrenderMultiplier);

                if (surrenderA || surrenderB) {
                    let loser = surrenderA ? nationA : nationB;
                    let winner = surrenderA ? nationB : nationA;

                    // console.log(`🏳️ CONDITIONAL SURRENDER: ${loser.name} has surrendered to ${winner.name} due to overwhelming war fatigue!`);

                    // Peace terms
                    loser.diplomaticStatus[winner.id] = 'peace';
                    winner.diplomaticStatus[loser.id] = 'peace';

                    loser.warTurns[winner.id] = 0;
                    winner.warTurns[loser.id] = 0;
                    loser.warFatigue[winner.id] = 0;
                    winner.warFatigue[loser.id] = 0;

                    if (!loser.relations) loser.relations = {};
                    if (!winner.relations) winner.relations = {};
                    loser.relations[winner.id] = Math.min(100, (loser.relations[winner.id] || 0) + SIMULATION_CONFIG.peaceRelationsBoost);
                    winner.relations[loser.id] = Math.min(100, (winner.relations[loser.id] || 0) + SIMULATION_CONFIG.peaceRelationsBoost);

                    winner.provinces.forEach(p => p.happiness = Math.min(100, (p.happiness || SIMULATION_CONFIG.provinceDefaultHappinessBaseline) + SIMULATION_CONFIG.peaceHappinessCelebrationBoost));
                } else if (fatigueA >= SIMULATION_CONFIG.mutualPeaceThreshold && fatigueB >= SIMULATION_CONFIG.mutualPeaceThreshold && Math.abs(fatigueA - fatigueB) < SIMULATION_CONFIG.maxFatigueDiffForPeace) {
                    // console.log(`🕊️ MUTUAL PEACE TREATY: ${nationA.name} and ${nationB.name} have signed a white peace due to mutual war exhaustion.`);

                    nationA.diplomaticStatus[nationB.id] = 'peace';
                    nationB.diplomaticStatus[nationA.id] = 'peace';

                    nationA.warTurns[nationB.id] = 0;
                    nationB.warTurns[nationA.id] = 0;
                    nationA.warFatigue[nationB.id] = 0;
                    nationB.warFatigue[nationA.id] = 0;

                    if (!nationA.relations) nationA.relations = {};
                    if (!nationB.relations) nationB.relations = {};
                    nationA.relations[nationB.id] = Math.min(100, (nationA.relations[nationB.id] || 0) + 20);
                    nationB.relations[nationA.id] = Math.min(100, (nationB.relations[nationA.id] || 0) + 20);
                }
            } else {
                // If at peace, gradually decay war fatigue and war turns
                if (nationA.warFatigue && nationA.warFatigue[nationB.id]) {
                    nationA.warFatigue[nationB.id] = Math.max(0, nationA.warFatigue[nationB.id] - SIMULATION_CONFIG.warFatigueDecayRate);
                }
                if (nationB.warFatigue && nationB.warFatigue[nationA.id]) {
                    nationB.warFatigue[nationA.id] = Math.max(0, nationB.warFatigue[nationA.id] - SIMULATION_CONFIG.warFatigueDecayRate);
                }
            }
        }
    }
}
