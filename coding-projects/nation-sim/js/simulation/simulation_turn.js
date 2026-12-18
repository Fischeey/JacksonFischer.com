// js/simulation/simulation_turn.js
import { processProvinceGrowth } from './province_growth.js';
import { processProvinceSplitting } from './province_split.js';
import { processTerritoryExpansion } from './expansion.js';
import { initializeNationFlagship, processFlagshipMissions } from '../entities/navy.js';
import { processDiplomacy } from './diplomacy.js';
import { processWarFatigueAndPeace } from './war_fatigue.js';
import { processNationCollapseAndRevolutions, processInfluenceBankruptcyAndRetrenchment } from './collapse.js';
import { processEvents, getNationEventModifier } from './events.js';
import { SIMULATION_CONFIG } from './config.js';

// Remove module-scoped global cache variables in favor of gameState encapsulation

export function runSimulationTurn(countries, grids, settings, turnNumber, gameState = null) {
    let events = [];
    const { width, height } = grids;

    let cachedPixelOwner = gameState ? gameState.cachedPixelOwner : null;
    let cachedGridWidth = gameState ? gameState.cachedGridWidth : 0;
    let cachedGridHeight = gameState ? gameState.cachedGridHeight : 0;

    // 1. Initialize or resize pixelOwner lookup map only if dimensions changed or first run
    if (!cachedPixelOwner || cachedGridWidth !== width || cachedGridHeight !== height) {
        cachedPixelOwner = new Int32Array(width * height).fill(-1);
        cachedGridWidth = width;
        cachedGridHeight = height;

        countries.forEach((nation, nIdx) => {
            nation.provinces.forEach(prov => {
                prov.pixels.forEach(p => {
                    cachedPixelOwner[p.y * width + p.x] = nIdx;
                });
            });
        });

        if (gameState) {
            gameState.cachedPixelOwner = cachedPixelOwner;
            gameState.cachedGridWidth = cachedGridWidth;
            gameState.cachedGridHeight = cachedGridHeight;
        }
    }
    let pixelOwner = cachedPixelOwner;

                // 1.5. Process Diplomacy & Border Contact War Declarations (Phase 1 - staggered every 5 turns)
    if (turnNumber % 5 === 0) {
        processDiplomacy(countries, pixelOwner, grids, settings);
    }

        // 1.8. Process War Fatigue & Conditional Peace Treaties
    processWarFatigueAndPeace(countries, pixelOwner, grids, settings);

        // 1.9. Process Dynamic World & Nation Events
        let eventsLog = processEvents(countries, grids, settings, turnNumber || 1);
        events.push(...eventsLog);

        // 2. Ensure every nation with a port city has initialized its flagship
    initializeNationFlagship(countries, grids, settings);

    // 3. Process each nation
    countries.forEach((nation, nIdx) => {
        let newProvincesToAdd = [];

                processProvinceGrowth(nation, settings);
        processProvinceSplitting(nation, newProvincesToAdd, grids, settings);

        if (newProvincesToAdd.length > 0) {
            nation.provinces.push(...newProvincesToAdd);
            // 4. Global pixelOwner Cache Synchronization
            // Overwrite lookup grid for newly added split provinces and update parent province pixels
            nation.provinces.forEach(prov => {
                prov.pixels.forEach(p => {
                    pixelOwner[p.y * width + p.x] = nIdx;
                });
            });
        }

// --- INFLUENCE BUDGETING & STRICT STAT CAPS ---
        nation.totalPopulation = nation.provinces.reduce((sum, p) => sum + p.population, 0);
        
        let influenceMod = getNationEventModifier(nation, 'influence');
        let effectiveMaxInfluence = Math.round(nation.totalPopulation * (1.0 + influenceMod));

        let popDiff = effectiveMaxInfluence - nation.maxInfluence;
        if (popDiff > 0) {
            nation.influence = (nation.influence || 0) + popDiff;
        }
        nation.maxInfluence = effectiveMaxInfluence;
        nation.influence = Math.min(nation.maxInfluence, Math.max(0, nation.influence));

        // Check if nation has any valid land expansion targets remaining
        let hasExpansionTargets = false;
        if (nation.provinces.length > 0) {
            const { elevationGrid, beachWidthGrid, width, height } = grids;
            const { seaLevel } = settings;
            for (let prov of nation.provinces) {
                if (hasExpansionTargets) break;
                for (let p of prov.pixels) {
                    if (hasExpansionTargets) break;
                    const neighbors = [
                        { x: p.x + 1, y: p.y }, { x: p.x - 1, y: p.y },
                        { x: p.x, y: p.y + 1 }, { x: p.x, y: p.y - 1 }
                    ];
                    for (let n of neighbors) {
                        if (n.x >= 0 && n.x < width && n.y >= 0 && n.y < height) {
                            let nIdxCheck = n.y * width + n.x;
                            if (elevationGrid[nIdxCheck] >= seaLevel + beachWidthGrid[nIdxCheck] && pixelOwner[nIdxCheck] === -1) {
                                hasExpansionTargets = true;
                                break;
                            }
                        }
                    }
                }
            }
        }

                                // --- DYNAMIC INFLUENCE ALLOCATION BASED ON TRAITS & CRISIS ---
                let p = nation.personality || { aggression: 0.5, tradeWillingness: 0.5, militaristic: 0.5, kind: 0.5, expansionist: 0.5 };
                let hasPort = nation.provinces.some(prov => prov.isPort);

                let wLand, wArmy, wNaval;

                // If nation is currently suffering from administrative strain/crisis, lock allocation to stabilization mode
                if (nation.administrativeStrainTurns && nation.administrativeStrainTurns > 0) {
                    wLand = (p.expansionist || 0.5) * 0.3;
                    wArmy = (p.militaristic || 0.5) * 0.15;
                    wNaval = hasPort ? ((p.tradeWillingness || 0.5) * 0.2) : 0.01;
                } else {
                    // Compute Raw Weights according to blueprint:
                    wLand = (p.expansionist || 0.5) * (hasExpansionTargets ? 2.0 : 0.1);
                    wArmy = (p.militaristic || 0.5) * 0.35 + (p.aggression || 0.5) * 0.65;
                    wNaval = hasPort 
                        ? ((p.tradeWillingness || 0.5) * 0.6 + (p.militaristic || 0.5) * 0.15 + (p.aggression || 0.5) * 0.25) * (hasExpansionTargets ? 0.3 : 1.2)
                        : 0.02;

                    // Safety guard: If nation still has plenty of expansion targets, ensure land weighting is strongly favored
                    // so they don't get stuck hoarding military/naval influence instead of expanding.
                    if (hasExpansionTargets) {
                        wLand = Math.max(wLand, wArmy * 1.5, wNaval * 2.0);
                    }
                }

                let totalWeight = wLand + wNaval + wArmy;
                if (totalWeight > 0) {
                    nation.influenceAllocation = {
                        land: Number((wLand / totalWeight).toFixed(2)),
                        naval: Number((wNaval / totalWeight).toFixed(2)),
                        army: Number((wArmy / totalWeight).toFixed(2))
                    };
                } else {
                    nation.influenceAllocation = { land: 0.60, naval: 0.20, army: 0.20 };
                }

                let alloc = nation.influenceAllocation;
                let totalPool = nation.maxInfluence;

                                // --- HARD STAT CAPS BASED ON PERCENTAGES WITH MINIMUM FLOOR ---
                let mapScale = width / 1080;
                let minPowerFloor = Math.round(SIMULATION_CONFIG.minPowerFloorBase * mapScale);

                let maxArmyPower = Math.max(minPowerFloor, Math.round(totalPool * alloc.army));
                let maxNavalPower = hasPort ? Math.max(minPowerFloor, Math.round(totalPool * alloc.naval)) : 0;

                // If nation still has expansion targets, suppress or disable the minimum power floor so they spend influence on land instead of military hoarding
                if (hasExpansionTargets) {
                    maxArmyPower = Math.round(totalPool * alloc.army);
                    maxNavalPower = hasPort ? Math.round(totalPool * alloc.naval) : 0;
                }

                // Available influence to invest this turn (e.g. 10% of stock pool)
                let availableInfluence = nation.influence;
                if (availableInfluence > 0) {
                    let turnPool = Math.ceil(availableInfluence * SIMULATION_CONFIG.influenceTurnPoolInvestmentFraction);

                    // Always enforce a 2% buffer/reserve of total capacity that sits in reserve for every nation
                    let reserveRequirement = Math.round((nation.maxInfluence || 1000) * SIMULATION_CONFIG.influenceReserveBufferFraction);

                    // 1. Naval Investment (Only if above reserve requirement)
                    if (nation.militaryPower.naval < maxNavalPower && nation.influence > reserveRequirement) {
                        let desiredNavalSpend = Math.min(turnPool, nation.influence - reserveRequirement);
                        let allowedNavalSpend = Math.min(desiredNavalSpend, maxNavalPower - nation.militaryPower.naval);
                        if (allowedNavalSpend > 0) {
                            nation.influence -= allowedNavalSpend;
                            nation.militaryPower.naval += allowedNavalSpend;
                        }
                    }

                    // 2. Army Investment (Only if above reserve requirement)
                    if (nation.militaryPower.army < maxArmyPower && nation.influence > reserveRequirement) {
                        let desiredArmySpend = Math.min(turnPool, nation.influence - reserveRequirement);
                        let allowedArmySpend = Math.min(desiredArmySpend, maxArmyPower - nation.militaryPower.army);
                        if (allowedArmySpend > 0) {
                            nation.influence -= allowedArmySpend;
                            nation.militaryPower.army += allowedArmySpend;
                        }
                    }
                }

                // Final safety clamp: strictly enforce that army and naval power can never exceed their percentage caps
        nation.militaryPower.army = Math.min(nation.militaryPower.army, maxArmyPower);
        nation.militaryPower.naval = Math.min(nation.militaryPower.naval, maxNavalPower);

        // If allocation drops below current actual power, smoothly demobilize/disband excess military power back into influence pool
        if (nation.militaryPower.army > maxArmyPower) {
            let excessArmy = nation.militaryPower.army - maxArmyPower;
            nation.militaryPower.army = maxArmyPower;
            nation.influence = Math.min(nation.maxInfluence, nation.influence + excessArmy);
        }
        if (nation.militaryPower.naval > maxNavalPower) {
            let excessNaval = nation.militaryPower.naval - maxNavalPower;
            nation.militaryPower.naval = maxNavalPower;
            nation.influence = Math.min(nation.maxInfluence, nation.influence + excessNaval);
        }

        // Process territory expansion (uses remaining nation.influence)
        processTerritoryExpansion(nation, nIdx, pixelOwner, grids, settings, countries);

                        // Process flagship movement & colonization missions (staggered every 5 turns)
        if (turnNumber % 5 === 0) {
            processFlagshipMissions(nation, grids, settings, countries, pixelOwner, nIdx);
        }

        // Process Influence Bankruptcy & Administrative Strain Retrenchment
        processInfluenceBankruptcyAndRetrenchment(nation, pixelOwner, grids, settings);
    });

        // 4. Process Nation Collapse, Revolutions, Secessions & Annihilation (Phase 4 - staggered every 5 turns)
    if (turnNumber % 5 === 0) {
        let updatedCountries = processNationCollapseAndRevolutions(countries, pixelOwner, grids, settings);
        countries.length = 0;
        countries.push(...updatedCountries);
    }

    return { countries, events };
}