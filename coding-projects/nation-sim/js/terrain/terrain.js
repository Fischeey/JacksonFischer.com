// js/terrain.js
import { Perlin } from '../core/perlin.js';

export function createNewWorldState() {
    return {
        noiseGen: Perlin(),
        beachNoiseGen: Perlin(),
        mountainNoiseGen: Perlin(),
        warpNoiseGen1: Perlin(),
        warpNoiseGen2: Perlin(),
        snowNoiseGen: Perlin(),
        waterWarpGen: Perlin(),
        riverMeanderGen: Perlin(),
        transRiverSourceGen: Perlin(),
        smallLakeLow: Perlin(), smallLakeMid: Perlin(), smallLakeHigh: Perlin(),
        bigLakeLow: Perlin(), bigLakeMid: Perlin(), bigLakeHigh: Perlin()
    };
}

// js/terrain.js (Excerpt of the updated scaling section)
export function generateMasterWorldData(currentWorld, settings, isConfirmed) {
    if (!currentWorld) return null;

    let baseWidth = settings.mapWidth;
    let baseHeight = settings.mapHeight;

    // Use the dynamic slider scale when confirmed, otherwise 1x
    const scale = isConfirmed ? settings.confirmScale : 1;
    const mapWidth = Math.round(baseWidth * scale);
    const mapHeight = Math.round(baseHeight * scale);

    const width = mapWidth;
    const height = mapHeight;
    const imgDataCtx = document.createElement('canvas').getContext('2d');
    const imgData = imgDataCtx.createImageData(width, height);
    const data = imgData.data;

    const noiseZoom = settings.noiseZoom;
    const frameZoom = settings.frameZoom;
    const spreadPower = settings.islandSpread;
    const octaves = settings.roughness;
    const seaLevel = settings.seaLevel;
    const baseBeachWidth = settings.beachWidth;
    const beachVarStrength = settings.beachVar;
    const mountainThreshold = settings.mountainThresh; 
    const mountainBaseOffset = settings.mountainBaseOffset;
    const snowThresholdOffset = settings.snowThresh;
    const snowNoiseScale = settings.snowNoiseScale;

    const smallLakeScale = settings.smallLakeScale;
    const smallLakeThresh = settings.smallLakeThresh;
    const bigLakeScale = settings.bigLakeScale;
    const bigLakeThresh = settings.bigLakeThresh;
    const waterOctaves = settings.waterRoughness;

    const lakeStep = settings.lakeRiverSpacing;
    const lakeThickness = settings.lakeRiverThickness;
    const lakeWander = settings.lakeRiverWander;

    const transStep = settings.transRiverSpacing;
    const transThickness = settings.transRiverThickness;
    const transWander = settings.transRiverWander;

    const w1Strength = settings.warp1;
    const w2Strength = settings.warp2;
    const edgeDetailVal = settings.edgeDetail;
    const snowBufferRadius = settings.bufferRadius;

    const baseZoom = 0.005;
    const centerX = baseWidth / 2;
    const centerY = baseHeight / 2;

    const mountainGrid = new Uint8Array(width * height);
    const elevationGrid = new Float32Array(width * height);
    const beachWidthGrid = new Float32Array(width * height);
    const ridgeGrid = new Float32Array(width * height);
    const waterGrid = new Uint8Array(width * height);
    const bigLakeGrid = new Uint8Array(width * height);
    const smallLakeGrid = new Uint8Array(width * height);

    // Pass 1: Geometry & Elevation
    for (let py = 0; py < height; py++) {
        for (let px = 0; px < width; px++) {
            let idx = py * width + px;
            let basePx = px / scale;
            let basePy = py / scale;

            let worldX = centerX + (basePx - centerX) / frameZoom;
            let worldY = centerY + (basePy - centerY) / frameZoom;
            let nx = (worldX * baseZoom) * noiseZoom;
            let ny = (worldY * baseZoom) * noiseZoom;
            
            let total = 0, frequency = 1, amplitude = 1, maxVal = 0; 
            for (let i = 0; i < octaves; i++) {
                total += currentWorld.noiseGen.noise(nx * frequency, ny * frequency) * amplitude;
                maxVal += amplitude;
                amplitude *= 0.5;
                frequency *= 2.0;
            }
            let elevation = Math.pow((total / maxVal + 1) / 2, 1.2);
            let dx = (worldX - centerX) / (centerX * 0.8);   
            let dy = (worldY - centerY) / (centerY * 0.8);
            elevation *= (1.0 - Math.pow(Math.min(1.0, Math.sqrt(dx * dx + dy * dy)), spreadPower));
            elevationGrid[idx] = elevation;

            let coastlineNoise = currentWorld.beachNoiseGen.noise(nx * 3.0, ny * 3.0); 
            let dynamicBeachWidth = baseBeachWidth + (coastlineNoise * beachVarStrength);
            beachWidthGrid[idx] = Math.max(0.001, dynamicBeachWidth);

            let beachTop = seaLevel + dynamicBeachWidth;
            if (elevation >= beachTop + 0.03) {
                let warpX = (currentWorld.warpNoiseGen1.noise(nx * 8.0, ny * 8.0) * w1Strength) + (currentWorld.warpNoiseGen2.noise(nx * 24.0, ny * 24.0) * w2Strength);
                let warpY = (currentWorld.warpNoiseGen1.noise(nx * 8.0 + 50, ny * 8.0 + 50) * w1Strength) + (currentWorld.warpNoiseGen2.noise(nx * 24.0 + 50, ny * 24.0 + 50) * w2Strength);
                let ridge = Math.pow(1.0 - Math.abs(currentWorld.mountainNoiseGen.noise((nx + warpX) * 3.5, (ny + warpY) * 2.5)), 2.2) + currentWorld.noiseGen.noise(nx * 32.0, ny * 32.0) * edgeDetailVal;
                ridgeGrid[idx] = ridge;

                if (ridge > mountainThreshold * 0.7 && elevation > (beachTop + mountainBaseOffset)) {
                    mountainGrid[idx] = 1;
                }
            }
        }
    }

    // Pass 1.5: Lake Carving
    for (let py = 0; py < height; py++) {
        for (let px = 0; px < width; px++) {
            let idx = py * width + px;
            let basePx = px / scale;
            let basePy = py / scale;

            let elevation = elevationGrid[idx];
            let beachTop = seaLevel + beachWidthGrid[idx];
            let mountainBase = beachTop + mountainBaseOffset;

            if (elevation >= beachTop + 0.02 && mountainGrid[idx] === 0) {
                let tooCloseToMountain = false;
                let checkRad = Math.round(6 * scale);
                for (let ry = -checkRad; ry <= checkRad; ry += (2 * scale)) {
                    for (let rx = -checkRad; rx <= checkRad; rx += (2 * scale)) {
                        let cx = px + rx, cy = py + ry;
                        if (cx >= 0 && cx < width && cy >= 0 && cy < height && mountainGrid[cy * width + cx] === 1) {
                            if (Math.sqrt(rx * rx + ry * ry) <= checkRad) { tooCloseToMountain = true; break; }
                        }
                    }
                    if (tooCloseToMountain) break;
                }
                if (tooCloseToMountain) continue;

                let plainSpan = mountainBase - beachTop;
                let plainProgress = plainSpan > 0 ? (elevation - beachTop) / plainSpan : 0.5;
                let worldX = centerX + (basePx - centerX) / frameZoom;
                let worldY = centerY + (basePy - centerY) / frameZoom;
                let nx = (worldX * baseZoom) * noiseZoom;
                let ny = (worldY * baseZoom) * noiseZoom;

                let lakeWarpX = currentWorld.waterWarpGen.noise(nx * 15.0, ny * 15.0) * 0.08;
                let lakeWarpY = currentWorld.waterWarpGen.noise(nx * 15.0 + 30, ny * 15.0 + 30) * 0.08;
                let sampleNx = nx + lakeWarpX;
                let sampleNy = ny + lakeWarpY;

                let smallGen = plainProgress >= 0.70 ? currentWorld.smallLakeHigh : (plainProgress >= 0.35 ? currentWorld.smallLakeMid : currentWorld.smallLakeLow);
                let bigGen = plainProgress >= 0.70 ? currentWorld.bigLakeHigh : (plainProgress >= 0.35 ? currentWorld.bigLakeMid : currentWorld.bigLakeLow);
                let offX = plainProgress >= 0.70 ? 400 : (plainProgress >= 0.35 ? 200 : 0);

                let sTotal = 0, sMax = 0, sAmp = 1, sFreq = 1;
                for (let i = 0; i < waterOctaves; i++) {
                    sTotal += Math.abs(smallGen.noise((sampleNx + offX) * sFreq * smallLakeScale, (sampleNy + offX) * sFreq * smallLakeScale)) * sAmp;
                    sMax += sAmp; sAmp *= 0.5; sFreq *= 2.0;
                }

                let bigNoiseVal = (bigGen.noise((sampleNx + offX + 1000) * bigLakeScale, (sampleNy + offX + 1000) * bigLakeScale) + 1) * 0.5;

                if (Math.pow(sTotal / sMax, 1.2) > smallLakeThresh) {
                    waterGrid[idx] = 1;
                    smallLakeGrid[idx] = 1;
                }
                if (Math.pow(bigNoiseVal, 1.4) > bigLakeThresh) { waterGrid[idx] = 1; bigLakeGrid[idx] = 1; }
            }
        }
    }

    function paintRiver(targetGrid, px, py, w, h, radius) {
        let scaledRadius = radius * scale;
        let ceilRadius = Math.ceil(scaledRadius);
        for (let ry = -ceilRadius; ry <= ceilRadius; ry++) {
            for (let rx = -ceilRadius; rx <= ceilRadius; rx++) {
                let nx = px + rx, ny = py + ry;
                if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
                    if (rx * rx + ry * ry <= scaledRadius * scaledRadius + 0.5) {
                        targetGrid[ny * w + nx] = 1;
                    }
                }
            }
        }
    }

    // Rivers passes
    const riverStep = Math.max(1, Math.round(scale));
    let scaledLakeStep = Math.max(1, Math.round(lakeStep * scale));
    for (let py = 12 * scale; py < height - 12 * scale; py += scaledLakeStep) {
        for (let px = 12 * scale; px < width - 12 * scale; px += scaledLakeStep) {
            let idx = py * width + px;
            if (bigLakeGrid[idx] === 1) {
                let cx = px, cy = py, steps = 0;
                while (steps < 1200 * scale) {
                    let curIdx = cy * width + cx;
                    if (elevationGrid[curIdx] < seaLevel) break;
                    paintRiver(waterGrid, cx, cy, width, height, lakeThickness);

                    let baseCx = cx / scale;
                    let baseCy = cy / scale;
                    let bestX = cx, bestY = cy, lowestVal = elevationGrid[curIdx];
                    let meander = currentWorld.riverMeanderGen.noise(baseCx * 0.05, baseCy * 0.05) * lakeWander;

                    for (let ryOff = -riverStep; ryOff <= riverStep; ryOff += riverStep) {
                        for (let rxOff = -riverStep; rxOff <= riverStep; rxOff += riverStep) {
                            if (rxOff === 0 && ryOff === 0) continue;
                            let nx = cx + rxOff, ny = cy + ryOff;
                            if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                                let score = elevationGrid[ny * width + nx] + (Math.sin((rxOff/scale) * meander) * 0.008);
                                if (score < lowestVal) { lowestVal = score; bestX = nx; bestY = ny; }
                            }
                        }
                    }
                    if (bestX === cx && bestY === cy) break;
                    cx = bestX; cy = bestY; steps++;
                }
            }
        }
    }

    let scaledTransStep = Math.max(1, Math.round(transStep * scale));
    for (let py = 10 * scale; py < height - 10 * scale; py += scaledTransStep) {
        for (let px = 10 * scale; px < width - 10 * scale; px += scaledTransStep) {
            let idx = py * width + px;
            let elevation = elevationGrid[idx];
            let basePx = px / scale;
            let basePy = py / scale;
            let beachTop = seaLevel + beachWidthGrid[idx];
            let mountainBase = beachTop + mountainBaseOffset;

            if (mountainGrid[idx] === 0 && elevation >= mountainBase - 0.04 && elevation <= mountainBase + 0.08) {
                let scatter = (currentWorld.transRiverSourceGen.noise(basePx * 0.06, basePy * 0.06) + 1) * 0.5;
                if (scatter > 0.75) {
                                        let cx = px, cy = py, steps = 0;
                    let vx = (Math.random() - 0.5) * 2;
                    let vy = (Math.random() - 0.5) * 2;
                    const visitedCoords = new Set();

                    while (steps < 3000 * scale) {
                        let curIdx = cy * width + cx;
                        if (elevationGrid[curIdx] < seaLevel) break;

                        // Prevent infinite loop / deadlock if river enters a cycle
                        const coordKey = (cx << 16) | cy;
                        if (visitedCoords.has(coordKey)) break;
                        visitedCoords.add(coordKey);

                        paintRiver(waterGrid, cx, cy, width, height, transThickness);
                        if (bigLakeGrid[curIdx] === 1 && steps > 20) break;

                        let bestX = cx, bestY = cy;
                        let lowestScore = 999999;
                        let baseCx = cx / scale;
                        let baseCy = cy / scale;
                        let meander = currentWorld.riverMeanderGen.noise(baseCx * 0.08, baseCy * 0.08) * transWander * 2.0;

                        for (let ryOff = -riverStep; ryOff <= riverStep; ryOff += riverStep) {
                            for (let rxOff = -riverStep; rxOff <= riverStep; rxOff += riverStep) {
                                if (rxOff === 0 && ryOff === 0) continue;
                                let nx = cx + rxOff, ny = cy + ryOff;
                                if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                                    let neighborElev = elevationGrid[ny * width + nx];
                                    let momentumReward = (vx * (rxOff/scale) + vy * (ryOff/scale)) * 0.015;
                                    let score = neighborElev - momentumReward + (Math.sin((rxOff/scale) * meander + (ryOff/scale) * meander) * 0.02);

                                    if (score < lowestScore) {
                                        lowestScore = score;
                                        bestX = nx;
                                        bestY = ny;
                                    }
                                }
                            }
                        }

                        if (bestX === cx && bestY === cy) break;
                        vx = (vx * 0.8) + (((bestX - cx)/scale) * 0.2);
                        vy = (vy * 0.8) + (((bestY - cy)/scale) * 0.2);
                        cx = bestX;
                        cy = bestY;
                        steps++;
                    }
                }
            }
        }
    }

    // Pass 2: Shading & Rendering
    for (let py = 0; py < height; py++) {
        for (let px = 0; px < width; px++) {
            let idx = py * width + px;
            let elevation = elevationGrid[idx];
            let dynamicBeachWidth = beachWidthGrid[idx];
            let isMountain = mountainGrid[idx] === 1;
            let isWater = waterGrid[idx] === 1;
            let isBigLake = bigLakeGrid[idx] === 1;
            let isSnowPeak = false;
            let isDeepBigLakeCore = false;
            let edgeDistance = 999; 

            if (isMountain) {
                let minBorderDist = 999;
                let searchRadius = Math.max(8, Math.round(snowBufferRadius * 2 * scale));
                for (let ry = -searchRadius; ry <= searchRadius; ry++) {
                    for (let rx = -searchRadius; rx <= searchRadius; rx++) {
                        let cx = px + rx, cy = py + ry;
                        if (cx >= 0 && cx < width && cy >= 0 && cy < height && mountainGrid[cy * width + cx] === 0) {
                            let dist = Math.sqrt(rx * rx + ry * ry);
                            if (dist < minBorderDist) minBorderDist = dist;
                        }
                    }
                }
                edgeDistance = minBorderDist;
                if (edgeDistance > snowBufferRadius * 1.8 * scale) {
                    let basePx = px / scale;
                    let basePy = py / scale;
                    let worldX = centerX + (basePx - centerX) / frameZoom;
                    let worldY = centerY + (basePy - centerY) / frameZoom;
                    let nx = (worldX * baseZoom) * noiseZoom, ny = (worldY * baseZoom) * noiseZoom;
                    let snowRoughness = Math.abs(currentWorld.snowNoiseGen.noise(nx * snowNoiseScale, ny * snowNoiseScale)) * 0.10; 
                    if ((ridgeGrid[idx] - snowRoughness) > (mountainThreshold * 0.7 + snowThresholdOffset)) {
                        isSnowPeak = true;
                    }
                }
            }

            if (isBigLake) {
                let minWaterDist = 999;
                let checkRad = Math.round(4 * scale);
                for (let ry = -checkRad; ry <= checkRad; ry++) {
                    for (let rx = -checkRad; rx <= checkRad; rx++) {
                        let cx = px + rx, cy = py + ry;
                        if (cx >= 0 && cx < width && cy >= 0 && cy < height && bigLakeGrid[cy * width + cx] === 0) {
                            let dist = Math.sqrt(rx * rx + ry * ry);
                            if (dist < minWaterDist) minWaterDist = dist;
                        }
                    }
                }
                if (minWaterDist > 5.0 * scale) isDeepBigLakeCore = true;
            }

                        let color;
            let beachTop = seaLevel + dynamicBeachWidth;

                        // Make the deep background ocean rich ocean blue instead of black
                        let basePx = px / scale;
                        let basePy = py / scale;
                        let dx = (basePx - (baseWidth / 2)) / ((baseWidth / 2) * 0.8);
                        let dy = (basePy - (baseHeight / 2)) / ((baseHeight / 2) * 0.8);
                        let distFromCenter = Math.sqrt(dx * dx + dy * dy);

                        if (elevation < seaLevel || basePx < 0 || basePx >= baseWidth || basePy < 0 || basePy >= baseHeight) {
                            color = [25, 60, 110];   
                        } else if (elevation < seaLevel + 0.02) {
                color = [50, 110, 160];  
            } else if (isWater) {
                color = isDeepBigLakeCore ? [54, 110, 191] : [70, 130, 180]; 
            } else if (elevation < beachTop) {
                color = [195, 185, 135]; 
            } else if (isMountain && isSnowPeak) {
                color = [235, 235, 235]; 
            } else if (isMountain) {
                color = edgeDistance >= 3 * scale ? [125, 120, 115] : [105, 100, 95];
            } else {
                let mountainBase = beachTop + mountainBaseOffset;
                let plainSpan = mountainBase - beachTop;
                let plainProgress = plainSpan > 0 ? (elevation - beachTop) / plainSpan : 0.5;
                color = plainProgress < 0.35 ? [55, 105, 40] : (plainProgress < 0.75 ? [65, 120, 45] : [80, 130, 50]);
            }

            data[idx * 4]     = color[0]; 
            data[idx * 4 + 1] = color[1]; 
            data[idx * 4 + 2] = color[2]; 
            data[idx * 4 + 3] = 255;      
        }
    }

    return {
        imgData: imgData,
        grids: { 
            elevationGrid, 
            mountainGrid, 
            waterGrid, 
            bigLakeGrid, 
            smallLakeGrid,
            beachWidthGrid, // <-- Add this here!
            width, 
            height 
        }
    };
}