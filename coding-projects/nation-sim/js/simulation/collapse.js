// js/simulation/collapse.js
import { getUniqueCountryName } from '../core/names.js';
import { SIMULATION_CONFIG } from './config.js';

const SPLINTER_COLORS = SIMULATION_CONFIG.SPLINTER_COLORS;

export function cleanupAnnihilatedNations(countries, pixelOwner, grids) {
    const { width, height } = grids;
    let activeCountries = [];

    countries.forEach(nation => {
        if (nation.provinces && nation.provinces.length > 0) {
            activeCountries.push(nation);
        } else {
            //console.log(`💀 ANNIHILATION! ${nation.name} has been completely wiped from the map and dissolved into history!`);
        }
    });

    // Re-index IDs to keep indices continuous
    activeCountries.forEach((nation, newIdx) => {
        nation.id = newIdx + 1;
        nation.provinces.forEach(prov => {
            prov.nationId = nation.id;
        });
    });

    // Rebuild pixelOwner lookup grid
    pixelOwner.fill(-1);
    activeCountries.forEach((nation, nIdx) => {
        nation.provinces.forEach(prov => {
            prov.pixels.forEach(p => {
                if (p.x >= 0 && p.x < width && p.y >= 0 && p.y < height) {
                    pixelOwner[p.y * width + p.x] = nIdx;
                }
            });
        });
    });

    return activeCountries;
}

export function processInfluenceBankruptcyAndRetrenchment(nation, pixelOwner, grids, settings) {
    const { width, height } = grids;
    
    // 1. Calculate dynamic low-influence threshold: strictly 1% of total capacity (maxInfluence)
    let totalCapacity = nation.maxInfluence || nation.totalPopulation || SIMULATION_CONFIG.basePopulationFloor;
    let strainThreshold = Math.round(totalCapacity * SIMULATION_CONFIG.administrativeStrainThreshold); 

    let currentInfluence = nation.influence || 0;

    // Check if nation is in administrative strain (< threshold)
    if (currentInfluence < strainThreshold) {
        //console.log(`⚠️ ADMINISTRATIVE STRAIN! ${nation.name} has low spare influence (${currentInfluence}/${strainThreshold}). Forcing retrenchment!`);

        // 2. Happiness Decay Impact: Reset timer back to 5 turns (non-stacking duration)
        nation.administrativeStrainTurns = SIMULATION_CONFIG.administrativeStrainDecayTurns;

        // 3. Asset Liquidation: Take 10% from Land, Army, and Naval power and pump back into influence pool
        let armyBailout = Math.round((nation.militaryPower?.army || 0) * SIMULATION_CONFIG.bailoutLiquidationPercentage);
        let navalBailout = Math.round((nation.militaryPower?.naval || 0) * SIMULATION_CONFIG.bailoutLiquidationPercentage);
        
        if (nation.militaryPower) {
            nation.militaryPower.army = Math.max(0, nation.militaryPower.army - armyBailout);
            nation.militaryPower.naval = Math.max(0, nation.militaryPower.naval - navalBailout);
        }
        
        let liberatedInfluence = armyBailout + navalBailout;

        // B. Land Liquidation (Release 10% of farthest pixels from capital)
        let allPixels = [];
        nation.provinces.forEach(prov => {
            prov.pixels.forEach(p => allPixels.push({ prov, p }));
        });

        let capitalProv = nation.provinces.find(p => p.isCapital) || nation.provinces[0];
        let capCoord = capitalProv ? (capitalProv.capitalCoords || capitalProv.pixels[0]) : { x: 0, y: 0 };

        allPixels.sort((a, b) => {
            let distA = Math.hypot(a.p.x - capCoord.x, a.p.y - capCoord.y);
            let distB = Math.hypot(b.p.x - capCoord.x, b.p.y - capCoord.y);
            return distB - distA; // Farthest first
        });

        let pixelsToReleaseCount = Math.max(1, Math.floor(allPixels.length * SIMULATION_CONFIG.bailoutLiquidationPercentage));
        let releasedPixels = allPixels.slice(0, pixelsToReleaseCount);

        let releasedPixelSet = new Set(releasedPixels.map(rp => `${rp.p.x},${rp.p.y}`));

        nation.provinces.forEach(prov => {
            prov.pixels = prov.pixels.filter(p => {
                if (releasedPixelSet.has(`${p.x},${p.y}`)) {
                    pixelOwner[p.y * width + p.x] = -1;
                    liberatedInfluence += 1; // 1 influence per released pixel
                    return false;
                }
                return true;
            });
        });

        // Clean up empty provinces
        nation.provinces = nation.provinces.filter(prov => prov.pixels.length > 0);

        // Ensure capital province still exists, if not reassign capital to remaining province
        if (nation.provinces.length > 0 && !nation.provinces.some(p => p.isCapital)) {
            nation.provinces[0].isCapital = true;
            nation.provinces[0].capitalCoords = nation.provinces[0].capitalCoords || nation.provinces[0].pixels[0];
        }

        // Pump liberated influence back into the pool
        nation.influence = Math.min(nation.maxInfluence, currentInfluence + liberatedInfluence);
        
        // Recalculate total population after land loss
        nation.totalPopulation = nation.provinces.reduce((sum, p) => sum + p.population, 0);

        // Recalculate influence allocation scores so they shift budget away from expansion/military hoarding toward stabilization
        let pers = nation.personality || { aggression: 0.5, tradeWillingness: 0.5, militaristic: 0.5, kind: 0.5, expansionist: 0.5 };
        let hasPort = nation.provinces.some(prov => prov.isPort);

        // Force a brief reduction in expansionist/militarist drive during crisis so they re-prioritize administrative recovery
        let wLand = (pers.expansionist || 0.5) * 0.5;
        let wArmy = (pers.militaristic || 0.5) * 0.20;
        let wNaval = hasPort ? ((pers.tradeWillingness || 0.5) * 0.3) : 0.01;

        let totalWeight = wLand + wNaval + wArmy;
        if (totalWeight > 0) {
            nation.influenceAllocation = {
                land: Number((wLand / totalWeight).toFixed(2)),
                naval: Number((wNaval / totalWeight).toFixed(2)),
                army: Number((wArmy / totalWeight).toFixed(2))
            };
        }

        //console.log(`💡 ${nation.name} liquidated 10% assets, gaining +${liberatedInfluence} influence back into the pool and recalculating allocation budgets.`);
    } else {
        // Decay the strain timer if safely above threshold
        if (nation.administrativeStrainTurns && nation.administrativeStrainTurns > 0) {
            nation.administrativeStrainTurns--;
        }
    }

    // Apply happiness penalty while administrativeStrainTurns > 0
    if (nation.administrativeStrainTurns && nation.administrativeStrainTurns > 0) {
        nation.provinces.forEach(prov => {
            prov.happiness = Math.max(0, (prov.happiness || 85) - 3);
        });
    }
}

export function processNationCollapseAndRevolutions(countries, pixelOwner, grids, settings) {
    const { width, height } = grids;
    let newlySpawnedNations = [];

    countries.forEach((nation, nIdx) => {
        // --- DECREMENT PORT DEBUFF TURNS ---
        nation.provinces.forEach(prov => {
            if (prov.portDebuffTurns && prov.portDebuffTurns > 0) {
                prov.portDebuffTurns--;
            }
        });

        // ----------------------------------------------------
        // PHASE X: PROVINCE OVEREXTENSION COLLAPSE
        // ----------------------------------------------------
        let stableProvinces = [];
        nation.provinces.forEach(prov => {
            let provArea = prov.pixels.length;
            let provPop = prov.population || SIMULATION_CONFIG.basePopulationFloor;
            
            let overextensionRatio = provArea / provPop;
            let maxAllowedRatio = SIMULATION_CONFIG.provinceOverextensionLandToPopRatio;

            if (overextensionRatio > maxAllowedRatio && provArea > 150 && !prov.isCapital) {
                //console.log(`💥 PROVINCE OVEREXTENSION COLLAPSE! Province ${prov.name} of ${nation.name} collapsed due to low population (${provPop}) for its vast land area (${provArea} pixels)! Reverting to neutral.`);
                prov.pixels.forEach(p => {
                    pixelOwner[p.y * width + p.x] = -1;
                });
            } else {
                stableProvinces.push(prov);
            }
        });
        nation.provinces = stableProvinces;

        // ----------------------------------------------------
        // PHASE 4: REVOLUTIONS & PROVINCE SECESSION
        // ----------------------------------------------------
        let remainingProvinces = [];

        nation.provinces.forEach(prov => {
            if (!prov.happiness) prov.happiness = SIMULATION_CONFIG.provinceDefaultHappinessBaseline;

            if (prov.happiness < SIMULATION_CONFIG.criticalHappinessThreshold) {
                prov.criticalHappinessTurns = (prov.criticalHappinessTurns || 0) + 1;
            } else {
                prov.criticalHappinessTurns = Math.max(0, (prov.criticalHappinessTurns || 0) - 1);
            }

            if (prov.criticalHappinessTurns >= SIMULATION_CONFIG.consecutiveTurnsCriticalHappiness && !prov.isCapital) {
                //console.log(`🔥 REVOLUTION! Province ${prov.name} has revolted and broken away from ${nation.name}!`);

                let targetSplinterNation = null;
                const provPixelSet = new Set(prov.pixels.map(p => `${p.x},${p.y}`));

                for (let splinter of newlySpawnedNations) {
                    let touchesSplinter = false;
                    for (let sprov of splinter.provinces) {
                        for (let sp of sprov.pixels) {
                            const neighbors = [
                                { x: sp.x + 1, y: sp.y }, { x: sp.x - 1, y: sp.y },
                                { x: sp.x, y: sp.y + 1 }, { x: sp.x, y: sp.y - 1 }
                            ];
                            if (neighbors.some(n => provPixelSet.has(`${n.x},${n.y}`))) {
                                touchesSplinter = true;
                                break;
                            }
                        }
                        if (touchesSplinter) break;
                    }
                    if (touchesSplinter) {
                        targetSplinterNation = splinter;
                        break;
                    }
                }

                if (targetSplinterNation) {
                    prov.nationId = targetSplinterNation.id;
                    prov.happiness = SIMULATION_CONFIG.splinterProvinceHappiness;
                    prov.criticalHappinessTurns = 0;
                    prov.pixels.forEach(p => {
                        pixelOwner[p.y * width + p.x] = countries.length + newlySpawnedNations.findIndex(s => s.id === targetSplinterNation.id);
                    });
                    targetSplinterNation.provinces.push(prov);
                    targetSplinterNation.totalPopulation += prov.population;
                    targetSplinterNation.maxInfluence = targetSplinterNation.totalPopulation;
                } else {
                    let splinterName = getUniqueCountryName(countries.length + newlySpawnedNations.length);
                    let splinterColor = SPLINTER_COLORS[(countries.length + newlySpawnedNations.length) % SPLINTER_COLORS.length];

                    let newSplinterId = countries.length + newlySpawnedNations.length + 1;
                    prov.nationId = newSplinterId;
                    prov.isCapital = true;
                    prov.capitalCoords = prov.capitalCoords || prov.pixels[0];
                    prov.happiness = SIMULATION_CONFIG.splinterProvinceHappiness;
                    prov.criticalHappinessTurns = 0;

                    prov.pixels.forEach(p => {
                        pixelOwner[p.y * width + p.x] = countries.length + newlySpawnedNations.length;
                    });

                    if (!nation.relations) nation.relations = {};
                    nation.relations[newSplinterId] = SIMULATION_CONFIG.splinterBilateralRelationsPenalty;

                    let relationsMap = {};
                    relationsMap[nation.id] = SIMULATION_CONFIG.splinterBilateralRelationsPenalty;

                    let splinterPopulation = prov.population;
                    let splinterNation = {
                        id: newSplinterId,
                        name: splinterName,
                        color: splinterColor,
                        personality: { aggression: SIMULATION_CONFIG.splinterAggressionDefault, riskTaking: SIMULATION_CONFIG.splinterRiskTakingDefault, tradeWillingness: SIMULATION_CONFIG.splinterRiskTakingDefault, kindness: SIMULATION_CONFIG.splinterKindnessDefault, militaristic: SIMULATION_CONFIG.splinterMilitaristicDefault, careForCitizens: SIMULATION_CONFIG.splinterKindnessDefault },
                        influence: splinterPopulation,
                        maxInfluence: splinterPopulation,
                        totalPixels: prov.pixels.length,
                        totalPopulation: splinterPopulation,
                        influenceAllocation: { land: 0.60, naval: 0.15, army: 0.25 },
                        militaryPower: { army: Math.round(splinterPopulation * SIMULATION_CONFIG.splinterInitialArmyPowerRatio), naval: 0 },
                        currentWant: 'food',
                        provinces: [prov],
                        capital: prov.capitalCoords,
                        relations: relationsMap
                    };

                    newlySpawnedNations.push(splinterNation);
                }
            } else {
                remainingProvinces.push(prov);
            }
        });

        nation.provinces = remainingProvinces;
    });

    if (newlySpawnedNations.length > 0) {
        countries.push(...newlySpawnedNations);
    }

    // ----------------------------------------------------
    // ANNIHILATION & CLEANUP
    // ----------------------------------------------------
    return cleanupAnnihilatedNations(countries, pixelOwner, grids);
}