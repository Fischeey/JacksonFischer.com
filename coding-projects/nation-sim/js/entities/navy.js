// js/simulation/navy.js
import { findWaterPath } from "./pathfinding.js";
import { SIMULATION_CONFIG } from "../simulation/config.js";

export function initializeNationFlagship(countries, grids, settings) {
    if (!grids) return;
    const { width, height, elevationGrid } = grids;
    const seaLevel = settings && settings.seaLevel !== undefined ? settings.seaLevel : 0.45;

    if (!elevationGrid) return;

    // --- DYNAMIC WORLD SCALE FACTOR (Relative to reference 300x300 map) ---
    const worldScale = Math.sqrt((width * height) / (300 * 300));

    countries.forEach((nation) => {
        if (!nation.provinces) return;

                // If nation already has a flagship, skip
        if (nation.flagship !== undefined && nation.flagship !== null) {
            return;
        }

        // Check ship rebuild cooldown
        if (nation.shipRebuildCooldown && nation.shipRebuildCooldown > 0) {
            nation.shipRebuildCooldown--;
            return;
        }

        let portProvince = nation.provinces.find((p) => p.isPort);
        if (!portProvince) return; // No port city yet

                                // --- SHIP ACQUISITION REQUIREMENT (Linear scale where 1080p width yields ~2,000) ---
                let linearScale = width / 1080;
                let requiredNavalPower = Math.round(SIMULATION_CONFIG.flagshipNavalPowerThreshold * linearScale);
        let currentNavalPower = nation.militaryPower && nation.militaryPower.naval ? nation.militaryPower.naval : 0;

        if (currentNavalPower < requiredNavalPower) {
            return;
        }

        let portCoord = portProvince.capitalCoords || portProvince.pixels[0];
        if (!portCoord) return;

                let spawnCoord = null;
                let searchMinRad = 1;
                let searchMaxRad = 40; // Increased search radius up to 40 tiles out from port

                // --- ROBUST OPEN-WATER SPAWN SEARCH ---
                for (let r = searchMinRad; r <= searchMaxRad && !spawnCoord; r++) {
                    for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
                        let sx = Math.round(portCoord.x + Math.cos(angle) * r);
                        let sy = Math.round(portCoord.y + Math.sin(angle) * r);

                        if (sx >= 0 && sx < width && sy >= 0 && sy < height) {
                            let sIdx = sy * width + sx;
                            let elevation = elevationGrid[sIdx];

                            // Accept any water tile below sea level
                            if (elevation < seaLevel) {
                                spawnCoord = { x: sx, y: sy };
                                break;
                            }
                        }
                    }
                }

                if (spawnCoord) {
            nation.flagship = {
                id: nation.id,
                name: `${nation.name} Flagship`,
                x: spawnCoord.x,
                y: spawnCoord.y,
                health: SIMULATION_CONFIG.flagshipHealth,
                maxHealth: SIMULATION_CONFIG.flagshipHealth,
                attack: SIMULATION_CONFIG.flagshipAttackPower,
                range: SIMULATION_CONFIG.flagshipAttackRange,
                currentPath: null,
                targetMission: "idle",
            };

            //console.log(`Commissioned and spawned flagship for ${nation.name} at (${spawnCoord.x}, ${spawnCoord.y})!`);
        }
    });
}
export function processFlagshipMissions(nation, grids, settings, allCountries, pixelOwner, nIdx) {
    if (!nation.flagship || !grids) return;
    const ship = nation.flagship;

    // --- DYNAMIC COMBAT & PORT ATTACK RANGE SCALING ---
    const mapScale = Math.sqrt((grids.width * grids.height) / (1080 * 720));
    const dynamicCombatRange = Math.max(12, Math.round(SIMULATION_CONFIG.navalCombatRangeTiles * mapScale));

    // --- DECREMENT TRADE COOLDOWNS ---
    if (nation.tradeCooldowns) {
        for (let partnerId in nation.tradeCooldowns) {
            if (nation.tradeCooldowns[partnerId] > 0) {
                nation.tradeCooldowns[partnerId]--;
            }
        }
    }

    // --- SHIP VS SHIP COMBAT (Zero overhead distance & war check) ---
    if (ship && nation.militaryPower) {
        const combatRange = dynamicCombatRange;
        for (let other of allCountries) {
            if (other.id === nation.id || !other.flagship) continue;
            
            // Check if at war (either direction)
            let atWar = (nation.diplomaticStatus && nation.diplomaticStatus[other.id] === 'war') ||
                        (other.diplomaticStatus && other.diplomaticStatus[nation.id] === 'war');
            if (!atWar) continue;

            let otherShip = other.flagship;
            let dist = Math.hypot(ship.x - otherShip.x, ship.y - otherShip.y);
            if (dist <= combatRange) {
                let myNaval = nation.militaryPower.naval || 0;
                let otherNaval = other.militaryPower ? (other.militaryPower.naval || 0) : 0;

                if (myNaval < otherNaval) {
                    //console.log(`💥 NAVAL COMBAT: ${nation.name} flagship (${myNaval} naval) was sunk by ${other.name} flagship (${otherNaval} naval)!`);
                    nation.flagship = null;
                    nation.shipRebuildCooldown = SIMULATION_CONFIG.shipRebuildCooldownTurns;
                    return;
                } else if (otherNaval < myNaval) {
                    //console.log(`💥 NAVAL COMBAT: ${other.name} flagship (${otherNaval} naval) was sunk by ${nation.name} flagship (${myNaval} naval)!`);
                    other.flagship = null;
                    other.shipRebuildCooldown = SIMULATION_CONFIG.shipRebuildCooldownTurns;
                } else {
                    // console.log(`💥 NAVAL COMBAT: ${nation.name} flagship and ${other.name} flagship destroyed each other in fierce combat!`);
                    nation.flagship = null;
                    nation.shipRebuildCooldown = SIMULATION_CONFIG.shipRebuildCooldownTurns;
                    other.flagship = null;
                    other.shipRebuildCooldown = SIMULATION_CONFIG.shipRebuildCooldownTurns;
                    return;
                }
            }
        }
    }

    // --- NAVAL SUPREMACY PORT CONQUEST & COMBAT ---
    let hostilePort = findHostilePortInRange(ship, nation, allCountries, grids, settings, dynamicCombatRange);
            if (hostilePort) {
                // console.log(`⚔️ ENGAGING HOSTILE PORT: ${nation.name} flagship is attacking port province ${hostilePort.province.name} (${hostilePort.nation.name}) at coordinates (${hostilePort.coord.x}, ${hostilePort.coord.y})! Distance: ${Math.hypot(ship.x - hostilePort.coord.x, ship.y - hostilePort.coord.y).toFixed(1)}`);
                let defenderNation = hostilePort.nation;
        let defendingProvince = hostilePort.province;
        let defenderNaval = defenderNation.militaryPower ? (defenderNation.militaryPower.naval || 0) : 0;
        let defenderArmy = defenderNation.militaryPower ? (defenderNation.militaryPower.army || 0) : 0;
        let defenderTotalPower = defenderNaval + defenderArmy;

        let attackerNaval = nation.militaryPower ? (nation.militaryPower.naval || 0) : 0;

        // If attacker's naval power exceeds defender's combined naval + army power:
        if (attackerNaval > defenderTotalPower) {
            let isCapitalPort = defendingProvince.isCapital;

            if (isCapitalPort) {
                //console.log(`⚓👑 NAVAL SUPREMACY CAPITAL CONQUEST: ${nation.name} naval power (${attackerNaval}) crushed ${defenderNation.name} (${defenderTotalPower}) at their capital port! Entire nation annexed.`);
                defenderNation.provinces.forEach(dp => {
                    dp.nationId = nation.id;
                    if (dp === defendingProvince) {
                        dp.isCapital = false;
                        dp.capitalCoords = null;
                    }
                    dp.pixels.forEach(dpPx => {
                        pixelOwner[dpPx.y * grids.width + dpPx.x] = nIdx;
                        if (nation.provinces.length > 0) {
                            nation.provinces[0].pixels.push(dpPx);
                        }
                    });
                });
                nation.militaryPower.naval += defenderNation.militaryPower.naval;
                defenderNation.provinces = [];
            } else {
                //console.log(`⚓🏳️ NAVAL SUPREMACY PROVINCE CONQUEST: ${nation.name} captured port province ${defendingProvince.name} from ${defenderNation.name} via naval dominance!`);
                defenderNation.provinces = defenderNation.provinces.filter(dp => dp.id !== defendingProvince.id);
                defendingProvince.pixels.forEach(dpPx => {
                    pixelOwner[dpPx.y * grids.width + dpPx.x] = nIdx;
                    if (nation.provinces.length > 0) {
                        nation.provinces[0].pixels.push(dpPx);
                    }
                });
            }

                        nation.flagship = null;
            nation.shipRebuildCooldown = SIMULATION_CONFIG.shipRebuildCooldownTurns;
            return;
                } else {
            //console.log(`💣 PORT BOMBARDMENT: ${nation.name} flagship has bombarded the port of ${hostilePort.province.name} (${hostilePort.nation.name})! Flagship destroyed, army and naval power debuffed by 50% for 100 turns, rebuilding locked for 80 turns.`);
            hostilePort.province.portDebuffTurns = SIMULATION_CONFIG.portDebuffDurationTurns;

            if (defenderNation.militaryPower) {
                defenderNation.militaryPower.army = Math.round(defenderNation.militaryPower.army * 0.5);
                defenderNation.militaryPower.naval = Math.round((defenderNation.militaryPower.naval || 0) * 0.5);
            }

            defenderNation.shipRebuildCooldown = SIMULATION_CONFIG.shipRebuildCooldownTurns;

            nation.flagship = null;
            nation.shipRebuildCooldown = SIMULATION_CONFIG.shipRebuildCooldownTurns;
            return;
        }
    }

        // --- WAR PRIORITIZATION: IF AT WAR, SEEK AND PLOT PATH TO NEAREST HOSTILE PORT ---
        let isAtWar = nation.diplomaticStatus && Object.values(nation.diplomaticStatus).some(status => status === 'war');
        if (isAtWar && (ship.targetMission === 'idle' || ship.targetMission === 'colonize' || ship.targetMission === 'trade' || ship.targetMission === 'attack_port')) {
            let nearestHostilePort = findNearestHostilePort(ship, nation, allCountries, grids, settings);
            if (nearestHostilePort) {
                ship.targetMission = 'attack_port';
                ship.targetGoal = nearestHostilePort.coord;
                //console.log(`🎯 TARGET ACQUIRED: ${nation.name} flagship is targeting port ${nearestHostilePort.province.name} of ${nearestHostilePort.nation.name} at coordinates (${nearestHostilePort.coord.x}, ${nearestHostilePort.coord.y})! Distance: ${Math.hypot(ship.x - nearestHostilePort.coord.x, ship.y - nearestHostilePort.coord.y).toFixed(1)}`);
                let computedPath = findWaterPath({ x: ship.x, y: ship.y }, nearestHostilePort.coord, grids, settings);
                if (Array.isArray(computedPath) && computedPath.length > 0) {
                    ship.currentPath = computedPath;
                } else {
                    //console.log(`⚠️ PATHFINDING FAILED: ${nation.name} flagship could not find a water path to target port (${nearestHostilePort.coord.x}, ${nearestHostilePort.coord.y})! Rerouting to fallback mission...`);
                    ship.targetMission = 'idle';
                    ship.targetGoal = null;
                    ship.currentPath = null;
                }
            } else {
                // Fallback to other missions if no accessible hostile port with a valid water route exists
                if (ship.targetMission === 'attack_port') {
                    ship.targetMission = 'idle';
                    ship.targetGoal = null;
                    ship.currentPath = null;
                }
            }
        }

    // 1. AVAILABILITY CHECK (Sailing along path)
    if (ship.targetMission !== 'idle' && Array.isArray(ship.currentPath) && ship.currentPath.length > 0) {
        for (let s = 0; s < 2; s++) {
            if (ship.currentPath.length > 0) {
                let nextStep = ship.currentPath.shift();
                if (nextStep) {
                    ship.x = nextStep.x;
                    ship.y = nextStep.y;
                }
            }
        }
        checkMissionArrival(ship, nation, allCountries, grids, settings, pixelOwner, nIdx);
        return; 
    }

    // 2. ASSIGN NEW MISSION (Alternate between Trade Routes, Bombardment, and Colonization)
    if (ship.targetMission === 'idle' || !ship.currentPath || ship.currentPath.length === 0) {
        let tradeTarget = findTradeRouteTarget(nation, allCountries, grids, settings);

        if (tradeTarget && Math.random() < 0.6) {
            ship.targetMission = 'trade';
            ship.targetGoal = tradeTarget.coord;
            ship.tradePartnerNation = tradeTarget.partner;

            let computedPath = findWaterPath({ x: ship.x, y: ship.y }, tradeTarget.coord, grids, settings);
            if (Array.isArray(computedPath) && computedPath.length > 0) {
                ship.currentPath = computedPath;
            } else {
                ship.targetMission = 'idle';
                ship.targetGoal = null;
                ship.currentPath = null;
            }
        } else {
            let targetCoast = findUnclaimedCoasts(nation, grids, settings, allCountries);

            if (targetCoast) {
                ship.targetMission = 'colonize';
                ship.targetGoal = targetCoast;

                let oceanApproach = findAdjacentOceanTile(targetCoast, grids, settings);
                if (oceanApproach) {
                    let computedPath = findWaterPath({ x: ship.x, y: ship.y }, oceanApproach, grids, settings);
                    
                    if (Array.isArray(computedPath) && computedPath.length > 0) {
                        ship.currentPath = computedPath;
                    } else {
                        ship.targetMission = 'idle';
                        ship.targetGoal = null;
                        ship.currentPath = null;
                    }
                }
            }
        }
    }
}

function findHostilePortInRange(ship, nation, allCountries, grids, settings, dynamicCombatRange) {
    const attackRange = Math.max(ship.range || 3, dynamicCombatRange !== undefined ? dynamicCombatRange : SIMULATION_CONFIG.navalCombatRangeTiles);

    for (let other of allCountries) {
        if (other.id === nation.id) continue;
        
        // Check if at war (either direction)
        let atWar = (nation.diplomaticStatus && nation.diplomaticStatus[other.id] === 'war') ||
                    (other.diplomaticStatus && other.diplomaticStatus[nation.id] === 'war');
        if (!atWar) continue;

        for (let prov of other.provinces) {
            if (!prov.isPort) continue;
            let pCoord = prov.capitalCoords || prov.pixels[0];
            if (!pCoord) continue;

            // --- BBOX PRUNING ---
            if (prov.bbox) {
                let margin = attackRange;
                if (ship.x < prov.bbox.minX - margin || ship.x > prov.bbox.maxX + margin ||
                    ship.y < prov.bbox.minY - margin || ship.y > prov.bbox.maxY + margin) {
                    continue;
                }
            }

            let dist = Math.hypot(ship.x - pCoord.x, ship.y - pCoord.y);
            if (dist <= attackRange) {
                return { nation: other, province: prov, coord: pCoord };
            }
        }
    }
    return null;
}

function findNearestHostilePort(ship, nation, allCountries, grids, settings) {
    let candidates = [];

    for (let other of allCountries) {
        if (other.id === nation.id) continue;
        let atWar = (nation.diplomaticStatus && nation.diplomaticStatus[other.id] === 'war') ||
                    (other.diplomaticStatus && other.diplomaticStatus[nation.id] === 'war');
        if (!atWar) continue;

        for (let prov of other.provinces) {
            if (!prov.isPort) continue;
            let pCoord = prov.capitalCoords || prov.pixels[0];
            if (!pCoord) continue;

            // --- BBOX PRUNING ---
            if (prov.bbox) {
                let roughDist = Math.hypot(ship.x - pCoord.x, ship.y - pCoord.y);
                // Quick coarse pre-filtering for distant ports
                if (roughDist > 500) continue;
            }

            let dist = Math.hypot(ship.x - pCoord.x, ship.y - pCoord.y);
            candidates.push({ nation: other, province: prov, coord: pCoord, dist });
        }
    }

    // Sort candidates by distance (nearest first)
    candidates.sort((a, b) => a.dist - b.dist);

    // Iterate through candidates and find the first one with a valid water path
    for (let candidate of candidates) {
        let pathTest = findWaterPath({ x: ship.x, y: ship.y }, candidate.coord, grids, settings);
        if (Array.isArray(pathTest) && pathTest.length > 0) {
            return candidate;
        }
    }

    return null;
}

function findTradeRouteTarget(nation, allCountries, grids, settings) {
    let nationPort = nation.provinces.find(p => p.isPort);
    if (!nationPort) return null;

    let nationPortCoord = nationPort.capitalCoords || nationPort.pixels[0];
    if (!nationPortCoord) return null;

    // Ensure trade cooldowns object exists on nation
    if (!nation.tradeCooldowns) nation.tradeCooldowns = {};

    let bestPartner = null;
    let highestScore = -9999;

    for (let i = 0; i < allCountries.length; i++) {
        let other = allCountries[i];
        if (other.id === nation.id) continue; // Prevent self-trade

        // Check if trade cooldown with this partner is active (> 0)
        let cooldownTurns = nation.tradeCooldowns[other.id] || 0;
        if (cooldownTurns > 0) continue; // Currently on cooldown with this specific nation
        
        let otherPort = other.provinces.find(p => p.isPort);
        if (!otherPort) continue;

        let otherPortCoord = otherPort.capitalCoords || otherPort.pixels[0];
        if (!otherPortCoord) continue;

        // --- 1. CURRENT OPINION / RELATIONS (-100 to +100) ---
        let currentRelation = 0;
        if (nation.relations && nation.relations[other.id] !== undefined) {
            currentRelation = nation.relations[other.id];
        }

        // If they are at war or fiercely hostile (< -20), refuse to trade
        let atWar = nation.diplomaticStatus && nation.diplomaticStatus[other.id] === 'war';
        if (atWar || currentRelation < -20) continue;

        // --- 2. TRADE WILLINGNESS (Personality / Trait check) ---
        let willingness = nation.personality ? (nation.personality.tradeWillingness || 0.5) : 0.5;

        // --- 3. DISTANCE FACTOR (Closer = better, but allow longer ranges) ---
        let dist = Math.hypot(otherPortCoord.x - nationPortCoord.x, otherPortCoord.y - nationPortCoord.y);
        let distanceScore = Math.max(0, 150 - (dist * 0.03)); 

        // --- COMBINED TRADE SCORE ---
        let tradeScore = (willingness * 60) + (Math.max(0, currentRelation) * 0.5) + distanceScore;

        if (tradeScore > highestScore) {
            highestScore = tradeScore;
            bestPartner = { partner: other, coord: otherPortCoord };
        }
    }

    return bestPartner;
}

function checkMissionArrival(ship, nation, allCountries, grids, settings, pixelOwner, nIdx) {
    if (ship.targetMission === "colonize" && ship.targetGoal) {
        let dist = Math.hypot(
            ship.x - ship.targetGoal.x,
            ship.y - ship.targetGoal.y,
        );

        if (dist <= 3.5 || (ship.currentPath && ship.currentPath.length === 0)) {
            if (isLandUnclaimed(ship.targetGoal, allCountries)) {
                foundColony(nation, ship.targetGoal, grids, settings, allCountries, pixelOwner, nIdx);
                //console.log(
                //    `${nation.name} successfully established an overseas colony at (${ship.targetGoal.x}, ${ship.targetGoal.y})!`,
                //);
            } else {
                //console.log(
                //    `${nation.name}'s colony site was already claimed! Rerouting...`,
                //);
            }

            // Clear targetGoal so it doesn't immediately re-target the same claimed tile next turn
            ship.targetMission = "idle";
            ship.targetGoal = null;
            ship.currentPath = null;
        }
        } else if (ship.targetMission === "trade" && ship.targetGoal) {
        let dist = Math.hypot(
            ship.x - ship.targetGoal.x,
            ship.y - ship.targetGoal.y,
        );

        if (dist <= 4.0 || (ship.currentPath && ship.currentPath.length === 0)) {
            // Boost relations and supply resources upon successful trade port visit
            if (ship.tradePartnerNation) {
                if (!nation.relations) nation.relations = {};
                let currentRel = nation.relations[ship.tradePartnerNation.id] || 0;
                nation.relations[ship.tradePartnerNation.id] = Math.min(100, currentRel + 5);

                if (!ship.tradePartnerNation.relations) ship.tradePartnerNation.relations = {};
                let partnerRel = ship.tradePartnerNation.relations[nation.id] || 0;
                ship.tradePartnerNation.relations[nation.id] = Math.min(100, partnerRel + 5);

                // Set 100-turn trade cooldown with this specific trade partner
                if (!nation.tradeCooldowns) nation.tradeCooldowns = {};
                nation.tradeCooldowns[ship.tradePartnerNation.id] = 100;

                // Boost wealth/supplies for provinces (batched loop)
                let provLen = nation.provinces.length;
                for (let p = 0; p < provLen; p++) {
                    let prov = nation.provinces[p];
                    prov.population += 50;
                    prov.happiness = Math.min(100, prov.happiness + 2);
                }

                //console.log(`${nation.name} flagship completed a trade exchange with ${ship.tradePartnerNation.name}! Relations improved. Trade cooldown set to 100 turns.`);
            }

            ship.targetMission = "idle";
            ship.targetGoal = null;
            ship.tradePartnerNation = null;
            ship.currentPath = null;
        }
    }
}






// Cache discovered coastal targets globally per session or per world setup
let cachedGlobalCoasts = null;

function findUnclaimedCoasts(nation, grids, settings, allCountries) {
    const { elevationGrid, width, height } = grids;
    const seaLevel = settings && settings.seaLevel !== undefined ? settings.seaLevel : 0.45;
    
    // If we have cached coasts, use them and filter out any that are now claimed
    if (cachedGlobalCoasts && cachedGlobalCoasts.length > 0) {
        let validCached = cachedGlobalCoasts.filter(c => isLandUnclaimed(c, allCountries));
        if (validCached.length > 0) {
            // Pick a random one from valid cached coasts
            return validCached[Math.floor(Math.random() * validCached.length)];
        }
    }

    // Strictly require green land or mountains (seaLevel + 0.03 or higher)
    let greenLandThreshold = seaLevel + 0.03; 

    let ownedPixels = new Set();
    allCountries.forEach(c => {
        c.provinces.forEach(p => {
            p.pixels.forEach(pix => ownedPixels.add(`${pix.x},${pix.y}`));
        });
    });

    let candidates = [];

    // Search across the map with a larger step size (e.g. 25) to avoid O(N^2) slowdown as nations & turns grow
    for (let y = 30; y < height - 30; y += 25) {
        for (let x = 30; x < width - 30; x += 25) {
            let idx = y * width + x;
            let elevation = elevationGrid[idx];

            // Must be strictly green land and unowned
            if (elevation >= greenLandThreshold && !ownedPixels.has(`${x},${y}`)) {
                // Verify this green land tile is near the coast (within reasonable steps of water)
                let isNearCoast = false;
                const directions = [{x: 10, y: 0}, {x: -10, y: 0}, {x: 0, y: 10}, {x: 0, y: -10}];
                
                for (let d of directions) {
                    let checkX = x + d.x;
                    let checkY = y + d.y;
                    if (checkX >= 0 && checkX < width && checkY >= 0 && checkY < height) {
                        let checkIdx = checkY * width + checkX;
                        // If there is ocean/shallow water nearby, this green land is a valid coastal settlement site!
                        if (elevationGrid[checkIdx] < seaLevel + 0.02) {
                            isNearCoast = true;
                            break;
                        }
                    }
                }

                if (isNearCoast) {
                    candidates.push({ x, y });
                }
            }
        }
    }

    cachedGlobalCoasts = candidates;

    if (candidates.length === 0) return null;
    return candidates[Math.floor(Math.random() * candidates.length)];
}









function findAdjacentOceanTile(coastCoord, grids, settings) {
    const { elevationGrid, width, height } = grids;
    const seaLevel = settings && settings.seaLevel !== undefined ? settings.seaLevel : 0.45;

    // Search in a wider radius (up to 6 tiles out) to find open water near the coast
    let bestOceanTile = null;
    let minDistance = 9999;

    for (let r = 1; r <= 6; r++) {
        for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
            let nx = Math.round(coastCoord.x + Math.cos(angle) * r);
            let ny = Math.round(coastCoord.y + Math.sin(angle) * r);

            if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                let nIdx = ny * width + nx;
                // Allow deep ocean or shallow water (< seaLevel + 0.02)
                if (elevationGrid[nIdx] < seaLevel + 0.02) {
                    let dist = Math.hypot(nx - coastCoord.x, ny - coastCoord.y);
                    if (dist < minDistance) {
                        minDistance = dist;
                        bestOceanTile = { x: nx, y: ny };
                    }
                }
            }
        }
        if (bestOceanTile) break; // Return the closest valid ocean approach found
    }

    return bestOceanTile;
}

function isLandUnclaimed(coord, allCountries) {
  for (let c of allCountries) {
    for (let p of c.provinces) {
      if (p.pixels.some((pix) => pix.x === coord.x && pix.y === coord.y)) {
        return false;
      }
    }
  }
  return true;
}

function foundColony(nation, coord, grids, settings, allCountries, pixelOwner, nIdx) {
    const { elevationGrid, bigLakeGrid, smallLakeGrid, width, height } = grids;
    const { seaLevel } = settings;

    // --- DYNAMIC WORLD SCALE FACTOR ---
    const worldScale = Math.sqrt((width * height) / (300 * 300));

    const greenLandThreshold = seaLevel + 0.03;

    // Build a global set of ALL currently owned pixels across EVERY nation to prevent double-coloring
    let ownedPixels = new Set();
    allCountries.forEach((c) => {
        c.provinces.forEach((p) => {
            p.pixels.forEach((pix) => ownedPixels.add(`${pix.x},${pix.y}`));
        });
    });

    let colonyPixels = [];
    let visited = new Uint8Array(width * height);
    let queue = [{ x: coord.x, y: coord.y }];
    visited[coord.y * width + coord.x] = 1;

    let maxColonyPixels = Math.round(1000 * worldScale);

    while (queue.length > 0 && colonyPixels.length < maxColonyPixels) {
        let curr = queue.shift();
        let currIdx = curr.y * width + curr.x;

        let elevation = elevationGrid[currIdx];
        let isLake =
            (bigLakeGrid && bigLakeGrid[currIdx] === 1) ||
            (smallLakeGrid && smallLakeGrid[currIdx] === 1);

        // Strict check: Must be green land, not a lake, and NOT already owned by ANY nation
        if (
            elevation >= greenLandThreshold &&
            !isLake &&
            !ownedPixels.has(`${curr.x},${curr.y}`)
        ) {
            colonyPixels.push({ x: curr.x, y: curr.y });
            ownedPixels.add(`${curr.x},${curr.y}`); // Locally mark as claimed so we don't duplicate

            // Also update global pixelOwner grid immediately so rendering and simulation know who owns it!
            if (pixelOwner && nIdx !== undefined) {
                pixelOwner[currIdx] = nIdx;
            }

            const neighbors = [
                { x: curr.x + 1, y: curr.y },
                { x: curr.x - 1, y: curr.y },
                { x: curr.x, y: curr.y + 1 },
                { x: curr.x, y: curr.y - 1 },
            ];

            for (let n of neighbors) {
                if (n.x >= 0 && n.x < width && n.y >= 0 && n.y < height) {
                    let nIdx = n.y * width + n.x;
                    let nElev = elevationGrid[nIdx];
                    if (!visited[nIdx] && nElev >= greenLandThreshold) {
                        visited[nIdx] = 1;
                        queue.push(n);
                    }
                }
            }
        }
    }

    let minColonyPixels = Math.max(50, Math.round(400 * worldScale));
    if (colonyPixels.length < minColonyPixels) {
        //console.log("Not enough connected green land for a colony at this location.");
        return;
    }

    let waterSupply = 500, foodSupply = 500, mountainSupply = 0;
    colonyPixels.forEach((p) => {
        foodSupply += 1;
    });

    let newProvince = {
        id: nation.id * 1000 + nation.provinces.length + 1,
        name: `${nation.name} Colony ${nation.provinces.length + 1}`,
        nationId: nation.id,
        isCapital: false,
        isPort: true,
        capitalCoords: { x: coord.x, y: coord.y }, // Capital set on valid green land
        pixels: colonyPixels,
        population: 1500,
        happiness: 90,
        currentWant: "food",
        resources: {
            waterSupply: waterSupply,
            waterRatio: '100.0',
            foodSupply: foodSupply,
            foodRatio: '100.0',
            mountainSupply: mountainSupply,
            mountainRatio: '0.0',
        },
    };

    nation.provinces.push(newProvince);
    nation.totalPopulation = nation.provinces.reduce((sum, p) => sum + p.population, 0);
    nation.maxInfluence = nation.totalPopulation;

    //console.log(`${nation.name} successfully established a green-land colony at (${coord.x}, ${coord.y})!`);
}
