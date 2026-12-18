// js/simulation/province_split.js
import { getUniqueProvinceName } from '../core/names.js';
import { computeProvinceGeometry } from './simulation_setup.js';
import { SIMULATION_CONFIG } from './config.js';

export function processProvinceSplitting(nation, newProvincesToAdd, grids, settings) {
    const { elevationGrid, waterGrid, mountainGrid, beachWidthGrid, width, height } = grids;
    const { seaLevel } = settings;

    nation.provinces.forEach(province => {
        if (province.population >= SIMULATION_CONFIG.provinceSplitPopulationThreshold && province.pixels.length >= SIMULATION_CONFIG.provinceSplitPixelThreshold && nation.provinces.length + newProvincesToAdd.length < SIMULATION_CONFIG.maxProvincesPerNation) {
                        let originalPixels = [...province.pixels];
            let originalPixelCount = originalPixels.length;

            let minX = Math.min(...originalPixels.map(p => p.x));
            let maxX = Math.max(...originalPixels.map(p => p.x));
            let minY = Math.min(...originalPixels.map(p => p.y));
            let maxY = Math.max(...originalPixels.map(p => p.y));

            let spanX = maxX - minX;
            let spanY = maxY - minY;
            let splitHorizontally = spanX >= spanY;

            let sortedPixels = [...originalPixels].sort((a, b) => splitHorizontally ? (a.x - b.x) : (a.y - b.y));
            let seedA = province.capitalCoords || sortedPixels[0];
            let seedB = sortedPixels[sortedPixels.length - 1];

            let pixelsA = [];
            let pixelsB = [];

                        function borderNoise(x, y) {
                            let nx = x * 0.05;
                            let ny = y * 0.05;
                            let largeWaves = Math.sin(nx * 2.0 + ny * 1.5) * 6 + Math.cos(nx * 1.5 - ny * 2.0) * 6;
                            let microNoise = (Math.sin(x * 0.3 + y * 0.3) * 1.5) + ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1 * 2 - 1) * 2;
                            return largeWaves + microNoise;
                        }

            // 1. Zero-Loss Partitioning with Perturbed/Noisy Distance to Seeds A & B
            originalPixels.forEach(p => {
                let noise = borderNoise(p.x, p.y);
                let distA = Math.hypot(p.x - seedA.x, p.y - seedA.y) - noise;
                let distB = Math.hypot(p.x - seedB.x, p.y - seedB.y) + noise;

                if (distA <= distB) {
                    pixelsA.push({ x: p.x, y: p.y });
                } else {
                    pixelsB.push({ x: p.x, y: p.y });
                }
            });

            // 2. Complete Contiguity & Exhaustive Orphan Absorption
            const ensureContiguousWithOrphans = (pixelList, seedCoord) => {
                if (!pixelList || pixelList.length === 0) return { connected: [], orphans: [] };
                let pxMap = new Set(pixelList.map(p => `${p.x},${p.y}`));
                let visited = new Set();
                let connectedPixels = [];
                let startP = pixelList[0], minDist = Infinity;
                pixelList.forEach(p => {
                    let d = Math.hypot(p.x - seedCoord.x, p.y - seedCoord.y);
                    if (d < minDist) { minDist = d; startP = p; }
                });

                let queue = [startP];
                while (queue.length > 0) {
                    let curr = queue.pop();
                    let key = `${curr.x},${curr.y}`;
                    if (visited.has(key) || !pxMap.has(key)) continue;
                    visited.add(key);
                    connectedPixels.push({ x: curr.x, y: curr.y });

                    const neighbors = [{ x: curr.x + 1, y: curr.y }, { x: curr.x - 1, y: curr.y }, { x: curr.x, y: curr.y + 1 }, { x: curr.x, y: curr.y - 1 }];
                    for (let n of neighbors) {
                        if (pxMap.has(`${n.x},${n.y}`) && !visited.has(`${n.x},${n.y}`)) queue.push(n);
                    }
                }
                let connectedSet = new Set(connectedPixels.map(p => `${p.x},${p.y}`));
                return { connected: connectedPixels, orphans: pixelList.filter(p => !connectedSet.has(`${p.x},${p.y}`)) };
            };

            let resultA = ensureContiguousWithOrphans(pixelsA, seedA);
            let resultB = ensureContiguousWithOrphans(pixelsB, seedB);

            pixelsA = resultA.connected;
            pixelsB = resultB.connected;

            let orphanQueue = [...resultA.orphans, ...resultB.orphans];
            let setA = new Set(pixelsA.map(p => `${p.x},${p.y}`));
            let setB = new Set(pixelsB.map(p => `${p.x},${p.y}`));

            let maxIterations = orphanQueue.length * 2 + 10;
            let iteration = 0;
            while (orphanQueue.length > 0 && iteration < maxIterations) {
                iteration++;
                let unassignedOrphans = [];

                orphanQueue.forEach(orphan => {
                    const neighbors = [
                        { x: orphan.x + 1, y: orphan.y }, { x: orphan.x - 1, y: orphan.y },
                        { x: orphan.x, y: orphan.y + 1 }, { x: orphan.x, y: orphan.y - 1 }
                    ];

                    let touchesA = neighbors.some(n => setA.has(`${n.x},${n.y}`));
                    let touchesB = neighbors.some(n => setB.has(`${n.x},${n.y}`));

                    if (touchesA && !touchesB) {
                        pixelsA.push(orphan);
                        setA.add(`${orphan.x},${orphan.y}`);
                    } else if (touchesB && !touchesA) {
                        pixelsB.push(orphan);
                        setB.add(`${orphan.x},${orphan.y}`);
                    } else if (touchesA && touchesB) {
                        pixelsA.push(orphan);
                        setA.add(`${orphan.x},${orphan.y}`);
                    } else {
                        unassignedOrphans.push(orphan);
                    }
                });

                if (unassignedOrphans.length === orphanQueue.length) {
                    unassignedOrphans.forEach(orphan => {
                        let distA = Math.hypot(orphan.x - seedA.x, orphan.y - seedA.y);
                        let distB = Math.hypot(orphan.x - seedB.x, orphan.y - seedB.y);
                        if (distA <= distB) {
                            pixelsA.push(orphan);
                            setA.add(`${orphan.x},${orphan.y}`);
                        } else {
                            pixelsB.push(orphan);
                            setB.add(`${orphan.x},${orphan.y}`);
                        }
                    });
                    break;
                }
                orphanQueue = unassignedOrphans;
            }

            // Invariant Check
            if (pixelsA.length + pixelsB.length !== originalPixelCount) {
                console.warn(`Province split pixel count mismatch! Original: ${originalPixelCount}, Sum: ${pixelsA.length + pixelsB.length}`);
            }

                                    const MIN_PROVINCE_SIZE = SIMULATION_CONFIG.minProvinceSizeAfterSplit;
                                    if (pixelsA.length >= MIN_PROVINCE_SIZE && pixelsB.length >= MIN_PROVINCE_SIZE) {
                                        let splitPop = Math.floor(province.population / 2);

                if (!pixelsA.some(p => p.x === seedA.x && p.y === seedA.y)) {
                    seedA = pixelsA[0];
                }

                province.pixels = pixelsA;
                province.population = splitPop;
                province.capitalCoords = seedA;

                // Re-compute geometry for province A so bbox and borderPixels are kept up to date
                let geomA = computeProvinceGeometry(pixelsA, width, height);
                province.bbox = geomA.bbox;
                province.borderPixels = geomA.borderPixels;

                let waterA = 500, foodA = 0, mountainA = 0;
                pixelsA.forEach(p => {
                    let pIdx = p.y * width + p.x;
                    if (waterGrid[pIdx] === 1) waterA++;
                    else if (mountainGrid[pIdx] === 1) mountainA++;
                    else foodA++;
                });
                province.resources.waterSupply = waterA;
                province.resources.foodSupply = foodA;
                province.resources.mountainSupply = mountainA;

                let waterB = 500, foodB = 0, mountainB = 0;
                pixelsB.forEach(p => {
                    let pIdx = p.y * width + p.x;
                    if (waterGrid[pIdx] === 1) waterB++;
                    else if (mountainGrid[pIdx] === 1) mountainB++;
                    else foodB++;
                });

                let pixelsASet = new Set(pixelsA.map(p => `${p.x},${p.y}`));
                let internalBorders = pixelsB.filter(p => {
                    const neighbors = [{ x: p.x + 1, y: p.y }, { x: p.x - 1, y: p.y }, { x: p.x, y: p.y + 1 }, { x: p.x, y: p.y - 1 }];
                    return neighbors.some(n => pixelsASet.has(`${n.x},${n.y}`));
                });

                let safeCandidatePixels = pixelsB.filter(p => {
                    let pIdx = p.y * width + p.x;
                    if (waterGrid[pIdx] === 1) return false;

                    const neighbors = [
                        { x: p.x + 1, y: p.y }, { x: p.x - 1, y: p.y },
                        { x: p.x, y: p.y + 1 }, { x: p.x, y: p.y - 1 },
                        { x: p.x + 1, y: p.y + 1 }, { x: p.x - 1, y: p.y - 1 },
                        { x: p.x + 1, y: p.y - 1 }, { x: p.x - 1, y: p.y + 1 }
                    ];
                    for (let n of neighbors) {
                        if (n.x >= 0 && n.x < width && n.y >= 0 && n.y < height) {
                            if (waterGrid[n.y * width + n.x] === 1) return false;
                        }
                    }

                    if (internalBorders.length === 0) return true;
                    let minDistToBorder = Infinity;
                    for (let b of internalBorders) {
                        let d = Math.hypot(p.x - b.x, p.y - b.y);
                        if (d < minDistToBorder) minDistToBorder = d;
                    }
                    return minDistToBorder >= 12;
                });

                if (safeCandidatePixels.length === 0) {
                    safeCandidatePixels = pixelsB.filter(p => waterGrid[p.y * width + p.x] !== 1);
                }
                if (safeCandidatePixels.length === 0) safeCandidatePixels = pixelsB;

                let nationHasPort = nation.provinces.some(prov => prov.isPort);
                let trueCityPixel = safeCandidatePixels[0];
                let sumBx = pixelsB.reduce((s, p) => s + p.x, 0) / pixelsB.length;
                let sumBy = pixelsB.reduce((s, p) => s + p.y, 0) / pixelsB.length;

                if (!nationHasPort) {
                    let bestScore = -Infinity;
                    safeCandidatePixels.forEach(p => {
                        let minDistToOcean = Infinity;
                        for (let ry = -15; ry <= 15; ry++) {
                            for (let rx = -15; rx <= 15; rx++) {
                                let nx = p.x + rx;
                                let ny = p.y + ry;
                                if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                                    if (elevationGrid[ny * width + nx] < seaLevel) {
                                        let dOcean = Math.hypot(rx, ry);
                                        if (dOcean < minDistToOcean) minDistToOcean = dOcean;
                                    }
                                }
                            }
                        }
                        let distFromCenter = Math.hypot(p.x - sumBx, p.y - sumBy);
                        let score = - (minDistToOcean * 2.0) - (distFromCenter * 0.5);

                        if (score > bestScore) {
                            bestScore = score;
                            trueCityPixel = p;
                        }
                    });
                } else {
                    let minCenterDist = Infinity;
                    safeCandidatePixels.forEach(p => {
                        let d = Math.hypot(p.x - sumBx, p.y - sumBy);
                        if (d < minCenterDist) {
                            minCenterDist = d;
                            trueCityPixel = p;
                        }
                    });
                }

                                let newProvName = getUniqueProvinceName(nation.id - 1, nation.provinces.length + newProvincesToAdd.length);
                const checkIsPort = (cityCoordx, cityCoordy) => {
                    let searchRadius = SIMULATION_CONFIG.portSearchRadiusSplit;
                    for (let ry = -searchRadius; ry <= searchRadius; ry++) {
                        for (let rx = -searchRadius; rx <= searchRadius; rx++) {
                            let nx = cityCoordx + rx;
                            let ny = cityCoordy + ry;
                            if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                                let dist = Math.sqrt(rx * rx + ry * ry);
                                if (dist <= searchRadius) {
                                    let nIdx = ny * width + nx;
                                    let elevation = elevationGrid[nIdx];
                                    if (elevation < seaLevel + 0.02) {
                                        return true;
                                    }
                                }
                            }
                        }
                    }
                    return false;
                };

                let geomB = computeProvinceGeometry(pixelsB, width, height);

                let newProv = {
                    id: nation.id * 1000 + nation.provinces.length + newProvincesToAdd.length + 1,
                    name: newProvName,
                    nationId: nation.id,
                    isCapital: false,
                    isPort: checkIsPort(trueCityPixel.x, trueCityPixel.y),
                    capitalCoords: { x: trueCityPixel.x, y: trueCityPixel.y },
                    pixels: pixelsB,
                    bbox: geomB.bbox,
                    borderPixels: geomB.borderPixels,
                    population: splitPop,
                    happiness: province.happiness,
                    currentWant: 'food',
                    resources: {
                        waterSupply: waterB,
                        waterRatio: '100.0',
                        foodSupply: foodB,
                        foodRatio: '100.0',
                        mountainSupply: mountainB,
                        mountainRatio: '100.0'
                    }
                };
                newProvincesToAdd.push(newProv);
            }
        }
    });
}
