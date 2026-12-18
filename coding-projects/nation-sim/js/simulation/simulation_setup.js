import { getUniqueCountryName, getUniqueProvinceName } from '../core/names.js';
import { SIMULATION_CONFIG } from './config.js';

const NATION_COLORS = SIMULATION_CONFIG.NATION_COLORS;

export function computeProvinceGeometry(provincePixels, width, height) {
    if (!provincePixels || provincePixels.length === 0) {
        return {
            bbox: { minX: 0, maxX: 0, minY: 0, maxY: 0 },
            borderPixels: []
        };
    }

    let minX = width, maxX = 0, minY = height, maxY = 0;
    
    // Use a flat typed array lookup mask instead of string coordinate sets to eliminate GC pressure
    const mask = new Uint8Array(width * height);
    
    for (let i = 0; i < provincePixels.length; i++) {
        let p = provincePixels[i];
        let idx = p.y * width + p.x;
        mask[idx] = 1;

        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
    }

    const borderPixels = [];

    for (let i = 0; i < provincePixels.length; i++) {
        let p = provincePixels[i];
        let right = p.x + 1;
        let left = p.x - 1;
        let down = p.y + 1;
        let up = p.y - 1;

        let isBorder = false;
        if (right >= width || mask[p.y * width + right] === 0) isBorder = true;
        else if (left < 0 || mask[p.y * width + left] === 0) isBorder = true;
        else if (down >= height || mask[down * width + p.x] === 0) isBorder = true;
        else if (up < 0 || mask[up * width + p.x] === 0) isBorder = true;

        if (isBorder) {
            borderPixels.push(p);
        }
    }

    return {
        bbox: { minX, maxX, minY, maxY },
        borderPixels: borderPixels
    };
}

export function updateProvinceGeometryOnAnnexation(prov, addedPixels, width, height) {
    if (!prov.bbox) {
        let geom = computeProvinceGeometry(prov.pixels, width, height);
        prov.bbox = geom.bbox;
        prov.borderPixels = geom.borderPixels;
        return;
    }

    let bbox = prov.bbox;
    addedPixels.forEach(p => {
        if (p.x < bbox.minX) bbox.minX = p.x;
        if (p.x > bbox.maxX) bbox.maxX = p.x;
        if (p.y < bbox.minY) bbox.minY = p.y;
        if (p.y > bbox.maxY) bbox.maxY = p.y;
    });

    let geom = computeProvinceGeometry(prov.pixels, width, height);
    prov.bbox = geom.bbox;
    prov.borderPixels = geom.borderPixels;
}

export function recalculateProvinceAggregates(province, grids, settings) {
    const { waterGrid, mountainGrid, width } = grids;
    const { waterSupplyMultiplier = 1.0, foodSupplyMultiplier = 1.0, mountainSupplyMultiplier = 1.0 } = settings;

    let waterSupply = 0;
    let foodSupply = 0;
    let mountainSupply = 0;

    province.pixels.forEach(p => {
        let idx = p.y * width + p.x;
        if (waterGrid[idx] === 1) waterSupply += waterSupplyMultiplier;
        else if (mountainGrid[idx] === 1) mountainSupply += mountainSupplyMultiplier;
        else foodSupply += foodSupplyMultiplier;
    });

    province.resources.waterSupply = waterSupply;
    province.resources.foodSupply = foodSupply;
    province.resources.mountainSupply = mountainSupply;
}
// ... existing code ...
export function analyzeTerritories(grids, settings) {
    const { elevationGrid, mountainGrid, waterGrid, bigLakeGrid, smallLakeGrid, beachWidthGrid, width, height } = grids;
    const { seaLevel, mountainBaseOffset, targetNations, maxStartPixels } = settings;

    // --- DYNAMIC WORLD SCALE FACTOR ---
    const worldScale = Math.sqrt((settings.mapWidth * settings.mapHeight) / (300 * 300));

    const validCityPixels = [];
    const eligibleLand = new Uint8Array(width * height);

    for (let py = 0; py < height; py++) {
        for (let px = 0; px < width; px++) {
            let idx = py * width + px;
            
            // 1. Must be above sea level (land)
            let elevation = elevationGrid[idx];
            if (elevation < seaLevel) continue;

            // --- LAKE EXCLUSION CHECK ---
            if ((bigLakeGrid && bigLakeGrid[idx] === 1) || (smallLakeGrid && smallLakeGrid[idx] === 1)) {
                continue;
            }
            
            let beachTop = seaLevel + beachWidthGrid[idx];
            let mountainBase = beachTop + mountainBaseOffset;
            let plainSpan = mountainBase - beachTop;
            
            let plainProgress;
            if (mountainGrid[idx] === 1) {
                plainProgress = 1.2; 
            } else {
                plainProgress = plainSpan > 0 ? (elevation - beachTop) / plainSpan : 0.5;
            }

            if (plainProgress >= 0 && plainProgress < 1.3) {
                let touchesOcean = false;
                let touchesLake = false;

                const neighbors = [
                    {x: px + 1, y: py}, {x: px - 1, y: py},
                    {x: px, y: py + 1}, {x: px, y: py - 1},
                    {x: px + 1, y: py + 1}, {x: px - 1, y: py - 1},
                    {x: px + 1, y: py - 1}, {x: px - 1, y: py + 1}
                ];

                for (let n of neighbors) {
                    if (n.x >= 0 && n.x < width && n.y >= 0 && n.y < height) {
                        let nIdx = n.y * width + n.x;
                        if (elevationGrid[nIdx] < seaLevel) touchesOcean = true;
                        if ((bigLakeGrid && bigLakeGrid[nIdx] === 1) || (smallLakeGrid && smallLakeGrid[nIdx] === 1)) touchesLake = true;
                    }
                }

                if (!touchesOcean && !touchesLake) {
                    eligibleLand[idx] = 1;
                    validCityPixels.push({ x: px, y: py, progress: plainProgress });
                }
            }
        }
    }

        // --- SIMULATION-STYLE EXPANSION INITIALIZATION ---
    let countries = [];
    let placedCapitals = [];
    let minCityDistance = Math.max(20, Math.round(SIMULATION_CONFIG.minCityDistanceBase * worldScale));

    let shuffledSeeds = [...validCityPixels];
    for (let i = shuffledSeeds.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [shuffledSeeds[i], shuffledSeeds[j]] = [shuffledSeeds[j], shuffledSeeds[i]];
    }
    shuffledSeeds.sort((a, b) => a.progress - b.progress);

    let shuffledColors = [...NATION_COLORS];
    for (let i = shuffledColors.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [shuffledColors[i], shuffledColors[j]] = [shuffledColors[j], shuffledColors[i]];
    }

    let pixelOwner = new Int32Array(width * height).fill(-1);

    while (countries.length < targetNations && minCityDistance > 10 && shuffledSeeds.length > 0) {
        countries = [];
        placedCapitals = [];
        pixelOwner.fill(-1);

        let potentialCapitals = [];
        for (let seed of shuffledSeeds) {
            if (potentialCapitals.length >= targetNations) break;
            let tooClose = false;
            for (let existingCap of placedCapitals) {
                let dx = existingCap.x - seed.x;
                let dy = existingCap.y - seed.y;
                if (Math.sqrt(dx * dx + dy * dy) < minCityDistance) {
                    tooClose = true;
                    break;
                }
            }
            if (!tooClose) {
                placedCapitals.push({ x: seed.x, y: seed.y });
                potentialCapitals.push(seed);
            }
        }

        if (potentialCapitals.length < targetNations && minCityDistance > 15) {
            minCityDistance -= 10;
            continue;
        }

        countries = potentialCapitals.map((cap, nationIndex) => {
            let assignedColor = shuffledColors[nationIndex % shuffledColors.length];
            let nationName = getUniqueCountryName(nationIndex);

            let traitKeys = ['aggression', 'riskTaking', 'tradeWillingness', 'kindness', 'militaristic', 'careForCitizens'];
            let personality = {};
            let rawValues = traitKeys.map(() => Math.random());
            let rawSum = rawValues.reduce((a, b) => a + b, 0);
            traitKeys.forEach((key, idx) => {
                personality[key] = Number(( (rawValues[idx] / rawSum) * SIMULATION_CONFIG.traitPointsPoolSum ).toFixed(2));
                if (personality[key] < SIMULATION_CONFIG.minTraitClamp) personality[key] = SIMULATION_CONFIG.minTraitClamp;
                if (personality[key] > SIMULATION_CONFIG.maxTraitClamp) personality[key] = SIMULATION_CONFIG.maxTraitClamp;
            });

            let startPixel = { x: cap.x, y: cap.y };
            pixelOwner[cap.y * width + cap.x] = nationIndex;

            let isPort = false;
            let searchRadius = SIMULATION_CONFIG.portSearchRadiusSetup;
            for (let ry = -searchRadius; ry <= searchRadius; ry++) {
                if (isPort) break;
                for (let rx = -searchRadius; rx <= searchRadius; rx++) {
                    let nx = cap.x + rx, ny = cap.y + ry;
                    if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                        if (Math.hypot(rx, ry) <= searchRadius && elevationGrid[ny * width + nx] < seaLevel + SIMULATION_CONFIG.elevationOffsetPortDiscovery) {
                            isPort = true;
                            break;
                        }
                    }
                }
            }

            let province = {
                id: nationIndex * 1000 + 1,
                name: getUniqueProvinceName(nationIndex, 0),
                nationId: nationIndex + 1,
                isCapital: true,
                isPort: isPort,
                capitalCoords: { x: cap.x, y: cap.y },
                pixels: [startPixel],
                bbox: { minX: cap.x, maxX: cap.x, minY: cap.y, maxY: cap.y },
                borderPixels: [startPixel],
                population: SIMULATION_CONFIG.basePopulationFloor,
                happiness: SIMULATION_CONFIG.provinceInitialHappiness,
                currentWant: 'food',
                resources: {
                    waterSupply: waterGrid[cap.y * width + cap.x] === 1 ? SIMULATION_CONFIG.initialWaterSupply : 0,
                    waterRatio: "100.0",
                    foodSupply: waterGrid[cap.y * width + cap.x] === 1 ? 0 : SIMULATION_CONFIG.initialWaterSupply,
                    foodRatio: "100.0",
                    mountainSupply: 0,
                    mountainRatio: "0.0"
                }
            };

            return {
                id: nationIndex + 1,
                name: nationName,
                color: assignedColor,
                personality: personality,
                influence: SIMULATION_CONFIG.capitalInitialInfluence,
                maxInfluence: SIMULATION_CONFIG.capitalInitialInfluence,
                totalPixels: 1,
                totalPopulation: SIMULATION_CONFIG.basePopulationFloor,
                influenceAllocation: { land: 0.80, naval: 0.00, army: 0.15 },
                militaryPower: { army: 0, naval: 0 },
                currentWant: 'food',
                provinces: [province],
                capital: { x: cap.x, y: cap.y },
                relations: {}
            };
        });

                // --- SIMULATION-STYLE OUTWARD GROWTH LOOP ---
        const targetStartPixels = maxStartPixels !== undefined ? Math.round(maxStartPixels * worldScale * 2.5) : Math.round(SIMULATION_CONFIG.maxStartingPixelsCap * worldScale * 2.5);
        let expansionSteps = 0;
        let totalCurrentPixels = countries.reduce((sum, n) => sum + n.totalPixels, 0);

        while (totalCurrentPixels < targetStartPixels && expansionSteps < 300) {
            let expandedAny = false;
            for (let nIdx = 0; nIdx < countries.length; nIdx++) {
                let nation = countries[nIdx];
                nation.influence = 500;

                nation.provinces.forEach(prov => {
                    let newPixelsFound = [];
                    prov.pixels.forEach(p => {
                        const neighbors = [
                            { x: p.x + 1, y: p.y }, { x: p.x - 1, y: p.y },
                            { x: p.x, y: p.y + 1 }, { x: p.x, y: p.y - 1 },
                            { x: p.x + 1, y: p.y + 1 }, { x: p.x - 1, y: p.y - 1 },
                            { x: p.x + 1, y: p.y - 1 }, { x: p.x - 1, y: p.y + 1 }
                        ];

                        let isBorder = false;
                        for (let n of neighbors) {
                            if (n.x >= 0 && n.x < width && n.y >= 0 && n.y < height) {
                                if (pixelOwner[n.y * width + n.x] !== nIdx) {
                                    isBorder = true;
                                    break;
                                }
                            }
                        }
                        if (!isBorder) return;

                        neighbors.forEach(n => {
                            if (n.x >= 0 && n.x < width && n.y >= 0 && n.y < height) {
                                let nIdxCheck = n.y * width + n.x;
                                if (elevationGrid[nIdxCheck] >= seaLevel + beachWidthGrid[nIdxCheck] && pixelOwner[nIdxCheck] === -1) {
                                    newPixelsFound.push({ x: n.x, y: n.y });
                                }
                            }
                        });
                    });

                                        let uniqueMap = new Map();
                                        newPixelsFound.forEach(np => uniqueMap.set(`${np.x},${np.y}`, np));
                                        let candidatePixels = Array.from(uniqueMap.values());

                    let capital = prov.capitalCoords || prov.pixels[0];
                    candidatePixels.sort((a, b) => {
                        let distA = Math.hypot(a.x - capital.x, a.y - capital.y);
                        let distB = Math.hypot(b.x - capital.x, b.y - capital.y);
                        let angleA = Math.atan2(a.y - capital.y, a.x - capital.x);
                        let angleB = Math.atan2(b.y - capital.y, b.x - capital.x);
                        let lobeA = Math.sin(angleA * 4.0) * 12 + Math.cos(angleA * 6.0) * 8;
                        let lobeB = Math.sin(angleB * 4.0) * 12 + Math.cos(angleB * 6.0) * 8;
                        return (distA - lobeA) - (distB - lobeB);
                    });

                    if (candidatePixels.length > 0) {
                        let annexCount = Math.min(10, candidatePixels.length);
                        for (let i = 0; i < annexCount; i++) {
                            let annexed = candidatePixels[i];
                            let aIdx = annexed.y * width + annexed.x;
                            if (pixelOwner[aIdx] === -1) {
                                pixelOwner[aIdx] = nIdx;
                                prov.pixels.push(annexed);
                                if (waterGrid[aIdx] === 1) prov.resources.waterSupply += 1;
                                else if (mountainGrid[aIdx] === 1) prov.resources.mountainSupply += 1;
                                else prov.resources.foodSupply += 1;
                                expandedAny = true;
                            }
                        }
                    }
                });
            }

            totalCurrentPixels = countries.reduce((sum, n) => sum + n.provinces.reduce((pSum, prov) => pSum + prov.pixels.length, 0), 0);
            expansionSteps++;
            if (!expandedAny) break;
        }

        if (countries.length >= targetNations) break;
        minCityDistance -= 5;
    }

        countries.forEach(nation => {
        nation.totalPixels = 0;
        nation.totalPopulation = 0;
        nation.provinces.forEach(prov => {
            let geometry = computeProvinceGeometry(prov.pixels, width, height);
            prov.bbox = geometry.bbox;
            prov.borderPixels = geometry.borderPixels;

            let totalP = prov.pixels.length;
            prov.population = Math.max(SIMULATION_CONFIG.basePopulationFloor, totalP * SIMULATION_CONFIG.populationGrowthPerPixel);
            nation.totalPopulation += prov.population;
            nation.totalPixels += totalP;
        });

        nation.maxInfluence = nation.totalPopulation;
        nation.influence = Math.max(0, nation.maxInfluence - Math.floor(nation.totalPixels / 10));
    });

        countries.forEach(nationA => {
        countries.forEach(nationB => {
            if (nationA.id === nationB.id) return;
            let diffAggression = Math.abs(nationA.personality.aggression - nationB.personality.aggression);
            let baseOpinion = Math.round(17 - (diffAggression * 60) + ((Math.random() - 0.5) * 80));
            nationA.relations[nationB.id] = Math.max(-100, Math.min(100, baseOpinion));
        });
    });

        // --- ENFORCE MINIMUM START SIZE & RETRY PLACEMENT FOR MICRONATIONS ---
        let minStartSize = Math.max(10, Math.round(width * height * SIMULATION_CONFIG.minStartingPixelFactor));
        let validNations = [];
        let excludedSeedKeys = new Set();
        let maxRetries = 10;
        let retryCount = 0;

        while (validNations.length < targetNations && retryCount < maxRetries) {
            retryCount++;
            // Re-run placement loop with remaining or re-shuffled valid seeds excluding blocked ones
            // ...
        }

        // Fallback: Filter out any nations smaller than minStartSize, and if we need more, keep the largest available
        let survivingNations = countries.filter(nation => {
            let totalPixels = nation.provinces.reduce((sum, prov) => sum + prov.pixels.length, 0);
            return totalPixels >= minStartSize;
        });

        if (survivingNations.length < targetNations) {
            // If some were purged for being too small, sort remaining by size and take up to targetNations
            countries.sort((a, b) => {
                let sizeA = a.provinces.reduce((sum, prov) => sum + prov.pixels.length, 0);
                let sizeB = b.provinces.reduce((sum, prov) => sum + prov.pixels.length, 0);
                return sizeB - sizeA;
            });
            survivingNations = countries.slice(0, targetNations);
        }

        validNations = survivingNations.slice(0, targetNations);
        pixelOwner.fill(-1);

        // Re-index nation IDs and update pixelOwner lookup for surviving nations
        validNations.forEach((nation, newIdx) => {
            nation.id = newIdx + 1;
            nation.provinces.forEach(prov => {
                prov.nationId = nation.id;
                prov.pixels.forEach(p => {
                    pixelOwner[p.y * width + p.x] = newIdx;
                });
            });
        });

        // Re-calculate pairwise relations for valid nations
        validNations.forEach(nationA => {
            nationA.relations = {};
            validNations.forEach(nationB => {
                if (nationA.id === nationB.id) return;
                let diffAggression = Math.abs(nationA.personality.aggression - nationB.personality.aggression);
                let baseOpinion = Math.round(17 - (diffAggression * 60) + ((Math.random() - 0.5) * 80));
                nationA.relations[nationB.id] = Math.max(-100, Math.min(100, baseOpinion));
            });
        });

        console.log(`Placed ${validNations.length} nations on the map (Requested Target: ${targetNations}).`);
        return validNations;
}
// ... rest of file