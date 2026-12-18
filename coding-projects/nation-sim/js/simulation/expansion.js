// js/simulation/expansion.js
import { computeProvinceGeometry } from "./simulation_setup.js";
import { SIMULATION_CONFIG } from "./config.js";

export function processTerritoryExpansion(nation, nIdx, pixelOwner, grids, settings, countries) {
    const { elevationGrid, waterGrid, mountainGrid, beachWidthGrid, width, height } = grids;
    const { seaLevel, mountainBaseOffset, landInfluenceDivisor = 10, waterSupplyMultiplier = 1.0, foodSupplyMultiplier = 1.0, mountainSupplyMultiplier = 1.0 } = settings;

    // Strictly use the budgeted influence passed from simulation_turn.js
    if (nation.influence < SIMULATION_CONFIG.expansionMinInfluenceRequired || nation.provinces.length === 0) return;

    nation.provinces.forEach(targetProvince => {
        if (nation.influence < 1) return;
        let newPixelsFound = [];
        let enemyBorderCandidates = [];

        targetProvince.pixels.forEach(p => {
            const neighbors = [
                { x: p.x + 1, y: p.y }, { x: p.x - 1, y: p.y },
                { x: p.x, y: p.y + 1 }, { x: p.x, y: p.y - 1 },
                { x: p.x + 1, y: p.y + 1 }, { x: p.x - 1, y: p.y - 1 },
                { x: p.x + 1, y: p.y - 1 }, { x: p.x - 1, y: p.y + 1 }
            ];

            let isBorderPixel = false;
            for (let n of neighbors) {
                if (n.x >= 0 && n.x < width && n.y >= 0 && n.y < height) {
                    let ownerIdx = pixelOwner[n.y * width + n.x];
                    if (ownerIdx !== nIdx) {
                        isBorderPixel = true;
                        break;
                    }
                }
            }

            if (!isBorderPixel) return;

            neighbors.forEach(n => {
                if (n.x >= 0 && n.x < width && n.y >= 0 && n.y < height) {
                    let nIdxCheck = n.y * width + n.x;
                    let elevation = elevationGrid[nIdxCheck];
                    let beachTop = seaLevel + beachWidthGrid[nIdxCheck];
                    
                    if (elevation >= beachTop) {
                        let ownerIdx = pixelOwner[nIdxCheck];
                        if (ownerIdx === -1) {
                            newPixelsFound.push({ x: n.x, y: n.y });
                        } else if (ownerIdx !== nIdx && countries && countries[ownerIdx]) {
                            let enemyNation = countries[ownerIdx];
                            let atWar = nation.diplomaticStatus && nation.diplomaticStatus[enemyNation.id] === 'war';
                            if (atWar) {
                                enemyBorderCandidates.push({ x: n.x, y: n.y, ownerIdx: ownerIdx });
                            }
                        }
                    }
                }
            });
        });

                // ----------------------------------------------------
        // PHASE 2: HOSTILE TERRITORY EXPANSION (1.5x Multiplier)
        // ----------------------------------------------------
                if (enemyBorderCandidates.length > 0 && nation.influence >= SIMULATION_CONFIG.expansionInfluenceCostHostile) {
                    let uniqueEnemyMap = new Map();
                    enemyBorderCandidates.forEach(eb => uniqueEnemyMap.set(`${eb.x},${eb.y}`, eb));
                    let uniqueEnemies = Array.from(uniqueEnemyMap.values());

            for (let enemyTile of uniqueEnemies) {
                if (nation.influence < SIMULATION_CONFIG.expansionInfluenceCostHostile) break;
                let defenderNationIdx = enemyTile.ownerIdx;
                let defenderNation = countries[defenderNationIdx];
                if (!defenderNation) continue;

                let defendingProvince = defenderNation.provinces.find(prov => 
                    prov.pixels.some(p => p.x === enemyTile.x && p.y === enemyTile.y)
                );
                if (!defendingProvince) continue;

                                let defenderStrength = defenderNation.militaryPower.army;
                if (defendingProvince.portDebuffTurns > 0) {
                    defenderStrength = Math.round(defenderStrength * SIMULATION_CONFIG.portDefenseDebuffMultiplier);
                }

                let attackerArmy = nation.militaryPower.army;
                if (attackerArmy >= defenderStrength * SIMULATION_CONFIG.hostileAnnexationStrengthMultiplier) {
                    let aIdx = enemyTile.y * width + enemyTile.x;
                    
                    let isPrimaryCapital = defendingProvince.isCapital && defendingProvince.capitalCoords && defendingProvince.capitalCoords.x === enemyTile.x && defendingProvince.capitalCoords.y === enemyTile.y;
                    let isProvinceCapital = defendingProvince.capitalCoords && defendingProvince.capitalCoords.x === enemyTile.x && defendingProvince.capitalCoords.y === enemyTile.y;

                                        if (isPrimaryCapital) {
                                            //console.log(`👑 NATION ANNEXED: ${nation.name} has captured the capital of ${defenderNation.name}!`);
                                            defenderNation.provinces.forEach(dp => {
                                                dp.nationId = nation.id;
                                                if (dp === defendingProvince) {
                                                    dp.isCapital = false;
                                                    dp.capitalCoords = null;
                                                }
                                                dp.pixels.forEach(dpPx => {
                                                    pixelOwner[dpPx.y * width + dpPx.x] = nIdx;
                                                    targetProvince.pixels.push(dpPx);
                                                    let dPxIdx = dpPx.y * width + dpPx.x;
                                                    if (waterGrid[dPxIdx] === 1) targetProvince.resources.waterSupply += waterSupplyMultiplier;
                                                    else if (mountainGrid[dPxIdx] === 1) targetProvince.resources.mountainSupply += mountainSupplyMultiplier;
                                                    else targetProvince.resources.foodSupply += foodSupplyMultiplier;
                                                });
                                            });
                                            nation.militaryPower.naval += defenderNation.militaryPower.naval;
                                            defenderNation.provinces = [];
                                        } else if (isProvinceCapital) {
                                            //console.log(`🏳️ PROVINCE ANNEXED: ${nation.name} captured province ${defendingProvince.name} from ${defenderNation.name}!`);
                                            defenderNation.provinces = defenderNation.provinces.filter(dp => dp.id !== defendingProvince.id);
                                            defendingProvince.pixels.forEach(dpPx => {
                                                pixelOwner[dpPx.y * width + dpPx.x] = nIdx;
                                                targetProvince.pixels.push(dpPx);
                                                let dPxIdx = dpPx.y * width + dpPx.x;
                                                if (waterGrid[dPxIdx] === 1) targetProvince.resources.waterSupply += waterSupplyMultiplier;
                                                else if (mountainGrid[dPxIdx] === 1) targetProvince.resources.mountainSupply += mountainSupplyMultiplier;
                                                else targetProvince.resources.foodSupply += foodSupplyMultiplier;
                                            });
                                        } else {
                                            pixelOwner[aIdx] = nIdx;
                                            defendingProvince.pixels = defendingProvince.pixels.filter(p => !(p.x === enemyTile.x && p.y === enemyTile.y));
                                            targetProvince.pixels.push({ x: enemyTile.x, y: enemyTile.y });
                                        }

                                        nation.influence -= SIMULATION_CONFIG.expansionInfluenceCostHostile;
                }
            }
        }

                let uniqueMap = new Map();
                newPixelsFound.forEach(np => uniqueMap.set(`${np.x},${np.y}`, np));
                let candidatePixels = Array.from(uniqueMap.values());

        let capital = targetProvince.capitalCoords || { x: targetProvince.pixels[0].x, y: targetProvince.pixels[0].y };

        candidatePixels.sort((a, b) => {
            let distA = Math.hypot(a.x - capital.x, a.y - capital.y);
            let distB = Math.hypot(b.x - capital.x, b.y - capital.y);

            let angleA = Math.atan2(a.y - capital.y, a.x - capital.x);
            let angleB = Math.atan2(b.y - capital.y, b.x - capital.x);

            let lobeBiasA = Math.sin(angleA * 4.0) * 14 + Math.cos(angleA * 6.0) * 10;
            let lobeBiasB = Math.sin(angleB * 4.0) * 14 + Math.cos(angleB * 6.0) * 10;

            let noiseA = (Math.sin(a.x * 0.15 + a.y * 0.15) * 2) + ((Math.sin(a.x * 12.9898 + a.y * 78.233) * 43758.5453) % 1 * 2 - 1);
            let noiseB = (Math.sin(b.x * 0.15 + b.y * 0.15) * 2) + ((Math.sin(b.x * 12.9898 + b.y * 78.233) * 43758.5453) % 1 * 2 - 1);

            return (distA - lobeBiasA + noiseA) - (distB - lobeBiasB + noiseB);
        });

        if (candidatePixels.length > 0) {
            let annexCount = Math.min(SIMULATION_CONFIG.maxPixelsToAnnexPerStep, candidatePixels.length);
            let influenceCost = Math.max(1, Math.round(annexCount / landInfluenceDivisor));

            if (nation.influence >= influenceCost) {
                for (let i = 0; i < annexCount; i++) {
                    let annexed = candidatePixels[i];
                    let aIdx = annexed.y * width + annexed.x;
                    pixelOwner[aIdx] = nIdx;

                    if (waterGrid[aIdx] === 1) targetProvince.resources.waterSupply += waterSupplyMultiplier;
                    else if (mountainGrid[aIdx] === 1) targetProvince.resources.mountainSupply += mountainSupplyMultiplier;
                    else targetProvince.resources.foodSupply += foodSupplyMultiplier;

                    targetProvince.pixels.push(annexed);
                }

                nation.influence -= influenceCost;
            }
        }
    });
}