export function findWaterPath(start, goal, grids, settings) {
    const { elevationGrid, width, height } = grids;
    const seaLevel = settings && settings.seaLevel !== undefined ? settings.seaLevel : 0.45;

    // Safe water check (allowing deep ocean and light blue shallow water up to seaLevel + 0.02)
    function isSafeWater(x, y) {
        if (x < 0 || x >= width || y < 0 || y >= height) return false;
        
        let idx = y * width + x;
        let elevation = elevationGrid[idx];

        // If it's land (>= seaLevel + 0.02), impassable
        if (elevation >= seaLevel + 0.02) return false;

        // Relaxed clearance: set to 0 so ships don't get choked in open/shallow water
        const clearanceRadius = 0; 
        for (let ry = -clearanceRadius; ry <= clearanceRadius; ry++) {
            for (let rx = -clearanceRadius; rx <= clearanceRadius; rx++) {
                if (rx === 0 && ry === 0) continue;
                let nx = x + rx;
                let ny = y + ry;
                if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                    if (elevationGrid[ny * width + nx] >= seaLevel + 0.02) {
                        return false;
                    }
                }
            }
        }
        return true;
    }

    // If start or goal are invalid water, fallback or nudge slightly
    if (!isSafeWater(start.x, start.y)) {
        let found = false;
        for (let r = 1; r <= 3; r++) {
            for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 2) {
                let sx = Math.round(start.x + Math.cos(angle) * r);
                let sy = Math.round(start.y + Math.sin(angle) * r);
                if (isSafeWater(sx, sy)) {
                    start = { x: sx, y: sy };
                    found = true;
                    break;
                }
            }
            if (found) break;
        }
        if (!found) return null;
    }

    if (!isSafeWater(goal.x, goal.y)) {
        let foundGoalWater = false;
        let bestGoal = null;
        let minGoalDist = Infinity;

        for (let r = 1; r <= 10; r++) {
            for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 6) {
                let gx = Math.round(goal.x + Math.cos(angle) * r);
                let gy = Math.round(goal.y + Math.sin(angle) * r);
                if (isSafeWater(gx, gy)) {
                    let d = Math.hypot(gx - start.x, gy - start.y);
                    if (d < minGoalDist) {
                        minGoalDist = d;
                        bestGoal = { x: gx, y: gy };
                        foundGoalWater = true;
                    }
                }
            }
            if (foundGoalWater && r >= 3) break;
        }

        if (foundGoalWater && bestGoal) {
            goal = bestGoal;
        } else {
            return null;
        }
    }

    // --- TYPED ARRAY & PRE-ALLOCATED STRUCTURES FOR GC REDUCTION ---
    const gridSize = width * height;
    
    const CLOSED = 2;
    const OPEN = 1;
    
    const nodeState = new Uint8Array(gridSize);
    const gScore = new Float32Array(gridSize).fill(Infinity);
    const fScore = new Float32Array(gridSize).fill(Infinity);
    const parentIndex = new Int32Array(gridSize).fill(-1);

    const openSet = [];

    const startIdx = start.y * width + start.x;
    const goalIdx = goal.y * width + goal.x;

    gScore[startIdx] = 0;
    fScore[startIdx] = Math.hypot(goal.x - start.x, goal.y - start.y);
    nodeState[startIdx] = OPEN;
    openSet.push(startIdx);

    let iterations = 0;
    const maxIterations = 15000;
    let reachedGoal = false;
    let finalNodeIdx = -1;

    while (openSet.length > 0 && iterations < maxIterations) {
        iterations++;

        let lowestIndex = 0;
        let lowestF = fScore[openSet[0]];
        for (let i = 1; i < openSet.length; i++) {
            let f = fScore[openSet[i]];
            if (f < lowestF) {
                lowestF = f;
                lowestIndex = i;
            }
        }

        let currentIdx = openSet.splice(lowestIndex, 1)[0];
        let currX = currentIdx % width;
        let currY = Math.floor(currentIdx / width);

        let distToGoal = Math.hypot(currX - goal.x, currY - goal.y);
        if (distToGoal <= 3) {
            reachedGoal = true;
            finalNodeIdx = currentIdx;
            break;
        }

        nodeState[currentIdx] = CLOSED;

        const neighbors = [
            { x: currX + 1, y: currY, cost: 1.0 },
            { x: currX - 1, y: currY, cost: 1.0 },
            { x: currX, y: currY + 1, cost: 1.0 },
            { x: currX, y: currY - 1, cost: 1.0 },
            { x: currX + 1, y: currY + 1, cost: 1.414 },
            { x: currX - 1, y: currY - 1, cost: 1.414 },
            { x: currX + 1, y: currY - 1, cost: 1.414 },
            { x: currX - 1, y: currY + 1, cost: 1.414 }
        ];

        for (let i = 0; i < neighbors.length; i++) {
            let n = neighbors[i];
            if (n.x < 0 || n.x >= width || n.y < 0 || n.y >= height) continue;

            let nIdx = n.y * width + n.x;
            if (nodeState[nIdx] === CLOSED) continue;
            if (!isSafeWater(n.x, n.y)) continue;

            let tentativeG = gScore[currentIdx] + n.cost;

            if (tentativeG < gScore[nIdx]) {
                parentIndex[nIdx] = currentIdx;
                gScore[nIdx] = tentativeG;
                fScore[nIdx] = tentativeG + Math.hypot(goal.x - n.x, goal.y - n.y);

                if (nodeState[nIdx] !== OPEN) {
                    nodeState[nIdx] = OPEN;
                    openSet.push(nIdx);
                }
            }
        }
    }

    if (!reachedGoal && finalNodeIdx === -1) {
        return null;
    }

    let path = [];
    let curr = finalNodeIdx;
    while (curr !== -1) {
        path.push({ x: curr % width, y: Math.floor(curr / width) });
        curr = parentIndex[curr];
    }

    return path.reverse();
}