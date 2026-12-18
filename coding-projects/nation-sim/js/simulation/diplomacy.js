// js/simulation/diplomacy.js

export function processDiplomacy(countries, pixelOwner, grids, settings) {
    const { width, height } = grids;

    // Helper: Check if Nation A and Nation B share an adjacent pixel border
    function checkBordersTouch(nationA, nationB, pixelOwnerMap) {
        for (let provA of nationA.provinces) {
            for (let p of provA.borderPixels || provA.pixels) {
                const neighbors = [
                    { x: p.x + 1, y: p.y }, { x: p.x - 1, y: p.y },
                    { x: p.x, y: p.y + 1 }, { x: p.x, y: p.y - 1 }
                ];
                for (let n of neighbors) {
                    if (n.x >= 0 && n.x < width && n.y >= 0 && n.y < height) {
                        let nOwnerIdx = pixelOwnerMap[n.y * width + n.x];
                        if (nOwnerIdx !== -1 && countries[nOwnerIdx] && countries[nOwnerIdx].id === nationB.id) {
                            return true;
                        }
                    }
                }
            }
        }
        return false;
    }

    // Ensure diplomaticStatus property exists on all nations
    countries.forEach(nation => {
        if (!nation.diplomaticStatus) {
            nation.diplomaticStatus = {}; // format: { [otherNationId]: 'peace' | 'war' }
        }
        if (!nation.relations) {
            nation.relations = {};
        }
    });

    for (let i = 0; i < countries.length; i++) {
        for (let j = i + 1; j < countries.length; j++) {
            let nationA = countries[i];
            let nationB = countries[j];

            if (!nationA.diplomaticStatus[nationB.id]) nationA.diplomaticStatus[nationB.id] = 'peace';
            if (!nationB.diplomaticStatus[nationA.id]) nationB.diplomaticStatus[nationA.id] = 'peace';

            if (nationA.relations[nationB.id] === undefined) nationA.relations[nationB.id] = 0;
            if (nationB.relations[nationA.id] === undefined) nationB.relations[nationA.id] = 0;

            let relAB = nationA.relations[nationB.id];
            let relBA = nationB.relations[nationA.id];

            let bordersTouch = checkBordersTouch(nationA, nationB, pixelOwner);

            // --- 1. DYNAMIC DIPLOMATIC DRIFT & MOMENTUM ---
            let isAtWar = (nationA.diplomaticStatus[nationB.id] === 'war' || nationB.diplomaticStatus[nationA.id] === 'war');
            
            // Rarer and more random drift: only 35% chance per pair per turn to experience significant random diplomatic events/drifts
            let hasDriftEvent = Math.random() < 0.35;
            let baseDrift = 0;
            let randomFluctuation = 0;

            if (hasDriftEvent) {
                // Borders touching creates friction and border disputes (negative drift), whereas separated nations drift slightly positive or neutral
                let borderFriction = bordersTouch ? -0.4 : 0.15;
                baseDrift = isAtWar ? -1.25 : borderFriction;

                let aggA = nationA.personality?.aggression || 0.5;
                let aggB = nationB.personality?.aggression || 0.5;
                let diffAggression = Math.abs(aggA - aggB);
                baseDrift -= diffAggression * 0.25;

                // Halved random fluctuation range (-1.75 to +1.75) for more delicate, subtle diplomatic shifts
                randomFluctuation = (Math.random() - 0.5) * 3.5;
            }

            // Very subtle momentum feedback (0.005 instead of 0.02) so positive relations lean slightly positive,
            // but unlucky rolls can still overcome it and pull them back down
            let momentumAB = (relAB >= 0 ? 1 : -1) * Math.abs(relAB) * 0.005;
            let momentumBA = (relBA >= 0 ? 1 : -1) * Math.abs(relBA) * 0.005;

            let driftAB = baseDrift + randomFluctuation + momentumAB;
            let driftBA = baseDrift + randomFluctuation + momentumBA;

            relAB = Math.max(-100, Math.min(100, relAB + driftAB));
            relBA = Math.max(-100, Math.min(100, relBA + driftBA));

            let avgRel = (relAB + relBA) / 2;
            relAB = relAB * 0.7 + avgRel * 0.3;
            relBA = relBA * 0.7 + avgRel * 0.3;

            nationA.relations[nationB.id] = Math.round(Math.max(-100, Math.min(100, relAB)));
            nationB.relations[nationA.id] = Math.round(Math.max(-100, Math.min(100, relBA)));
            avgRel = (nationA.relations[nationB.id] + nationB.relations[nationA.id]) / 2;

            // War declarations are now purely based on hostile relations (avgRel < -25), regardless of whether borders touch
            if (avgRel < -25) {
                if (nationA.diplomaticStatus[nationB.id] === 'peace' || nationB.diplomaticStatus[nationA.id] === 'peace') {
                    //console.log(`⚔️ WAR DECLARED: ${nationA.name} and ${nationB.name} have gone to war due to hostile relations!`);
                    nationA.diplomaticStatus[nationB.id] = 'war';
                    nationB.diplomaticStatus[nationA.id] = 'war';
                }
            } else if (avgRel > 15) {
                // If relations improve past friendly threshold, make peace
                if (nationA.diplomaticStatus[nationB.id] === 'war' || nationB.diplomaticStatus[nationA.id] === 'war') {
                    //console.log(`🕊️ PEACE: ${nationA.name} and ${nationB.name} have signed a peace treaty as relations improved.`);
                    nationA.diplomaticStatus[nationB.id] = 'peace';
                    nationB.diplomaticStatus[nationA.id] = 'peace';
                }
            }

            // Failsafe for extreme hostility (<= -75 relations)
            if (nationA.relations[nationB.id] <= -75 || nationB.relations[nationA.id] <= -75) {
                if (nationA.diplomaticStatus[nationB.id] === 'peace' || nationB.diplomaticStatus[nationA.id] === 'peace') {
                    // console.log(`⚔️ HOSTILE WAR DECLARED: ${nationA.name} and ${nationB.name} plunged into war due to extreme hostility (<= -75 relations)!`);
                    nationA.diplomaticStatus[nationB.id] = 'war';
                    nationB.diplomaticStatus[nationA.id] = 'war';
                }
            }
        }
    }
}
