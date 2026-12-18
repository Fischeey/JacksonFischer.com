// js/ui/canvas_renderer.js

import { canvas, ctx, worldCanvas, worldCtx, gatherSettings } from './dom.js';
import { camPanX, camPanY, camZoom } from './camera.js';

export function drawCitiesToWorldCanvas(targetCtx, countries, scale) {
    if (!Array.isArray(countries)) return;

    countries.forEach(country => {
        country.provinces.forEach(province => {
            if (!province.pixels || province.pixels.length === 0) return;

            let pixelSet = new Set(province.pixels.map(p => `${p.x},${p.y}`));
            let color = country.color || '#215183';
            let hex = color.replace('#', '');
            let r = parseInt(hex.substring(0, 2), 16);
            let g = parseInt(hex.substring(2, 4), 16);
            let b = parseInt(hex.substring(4, 6), 16);

            r = isNaN(r) ? 255 : r;
            g = isNaN(g) ? 255 : g;
            b = isNaN(b) ? 255 : b;

            targetCtx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.35)`;
            targetCtx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.9)`;
            targetCtx.lineWidth = Math.max(1, Math.round(1.5 * scale));

            province.pixels.forEach(p => {
                targetCtx.fillRect(p.x * scale, p.y * scale, scale, scale);

                const neighbors = [
                    {x: p.x + 1, y: p.y}, {x: p.x - 1, y: p.y},
                    {x: p.x, y: p.y + 1}, {x: p.x, y: p.y - 1}
                ];

                neighbors.forEach(n => {
                    if (!pixelSet.has(`${n.x},${n.y}`)) {
                        targetCtx.beginPath();
                        if (n.x > p.x) {
                            targetCtx.moveTo((p.x + 1) * scale, p.y * scale);
                            targetCtx.lineTo((p.x + 1) * scale, (p.y + 1) * scale);
                        } else if (n.x < p.x) {
                            targetCtx.moveTo(p.x * scale, p.y * scale);
                            targetCtx.lineTo(p.x * scale, (p.y + 1) * scale);
                        } else if (n.y > p.y) {
                            targetCtx.moveTo(p.x * scale, (p.y + 1) * scale);
                            targetCtx.lineTo((p.x + 1) * scale, (p.y + 1) * scale);
                        } else if (n.y < p.y) {
                            targetCtx.moveTo(p.x * scale, p.y * scale);
                            targetCtx.lineTo((p.x + 1) * scale, p.y * scale);
                        }
                        targetCtx.stroke();
                    }
                });
            });

            // Draw Province City / Capital Marker
            let centerCoord = province.capitalCoords || (province.isCapital ? country.capital : province.pixels[0]);
            if (centerCoord) {
                let cx = centerCoord.x * scale;
                let cy = centerCoord.y * scale;
                let radius = province.isCapital ? Math.max(4, Math.round(4 * scale)) : Math.max(3, Math.round(3 * scale));
                
                targetCtx.fillStyle = province.isCapital ? (country.color || '#FFD700') : '#ffffff';
                targetCtx.strokeStyle = '#000000';
                targetCtx.lineWidth = Math.max(1, Math.round(1.5 * scale));

                targetCtx.beginPath();
                targetCtx.arc(cx, cy, radius, 0, Math.PI * 2);
                targetCtx.fill();
                targetCtx.stroke();
            }
        });
    });
}

export function drawShipsToWorldCanvas(targetCtx, countries, scale) {
    if (!Array.isArray(countries)) return;

    targetCtx.save();

    countries.forEach(country => {
        if (!country.flagship) return;
        let ship = country.flagship;

        let sx = ship.x * scale;
        let sy = ship.y * scale;
        let size = Math.max(4, Math.round(5 * scale));

        targetCtx.fillStyle = country.color || '#2196F3';
        targetCtx.strokeStyle = '#FFFFFF';
        targetCtx.lineWidth = Math.max(1, Math.round(1.2 * scale));

        targetCtx.beginPath();
        targetCtx.moveTo(sx, sy - size);          
        targetCtx.lineTo(sx - size * 1.2, sy + size);  
        targetCtx.lineTo(sx + size * 1.2, sy + size);  
        targetCtx.closePath();
        
        targetCtx.fill();
        targetCtx.stroke();
    });

    targetCtx.restore();
}

export function drawIndependentStructuresToWorldCanvas(targetCtx, structures, scale) {
    if (!Array.isArray(structures)) return;

    structures.forEach(struct => {
        if (!struct.pixels || struct.pixels.length === 0) return;

        let pixelSet = new Set(struct.pixels.map(p => `${p.x},${p.y}`));
        let hex = struct.color.replace('#', '');
        let r = parseInt(hex.substring(0, 2), 16);
        let g = parseInt(hex.substring(2, 4), 16);
        let b = parseInt(hex.substring(4, 6), 16);

        targetCtx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.65)`;
        targetCtx.strokeStyle = `rgba(${r}, ${g}, ${b}, 1.0)`;
        targetCtx.lineWidth = Math.max(1, Math.round(1.5 * scale));

        struct.pixels.forEach(p => {
            targetCtx.fillRect(p.x * scale, p.y * scale, scale, scale);

            const neighbors = [
                {x: p.x + 1, y: p.y}, {x: p.x - 1, y: p.y},
                {x: p.x, y: p.y + 1}, {x: p.x, y: p.y - 1}
            ];

            neighbors.forEach(n => {
                if (!pixelSet.has(`${n.x},${n.y}`)) {
                    targetCtx.beginPath();
                    if (n.x > p.x) {
                        targetCtx.moveTo((p.x + 1) * scale, p.y * scale);
                        targetCtx.lineTo((p.x + 1) * scale, (p.y + 1) * scale);
                    } else if (n.x < p.x) {
                        targetCtx.moveTo(p.x * scale, p.y * scale);
                        targetCtx.lineTo(p.x * scale, (p.y + 1) * scale);
                    } else if (n.y > p.y) {
                        targetCtx.moveTo(p.x * scale, (p.y + 1) * scale);
                        targetCtx.lineTo((p.x + 1) * scale, (p.y + 1) * scale);
                    } else if (n.y < p.y) {
                        targetCtx.moveTo(p.x * scale, (p.y + 1) * scale);
                        targetCtx.lineTo((p.x + 1) * scale, (p.y + 1) * scale);
                    }
                    targetCtx.stroke();
                }
            });
        });

        let cx = struct.capital.x * scale;
        let cy = struct.capital.y * scale;
        let radius = Math.max(4, Math.round(4 * scale));

        targetCtx.fillStyle = struct.color;
        targetCtx.strokeStyle = '#000000';
        targetCtx.lineWidth = Math.max(1, Math.round(1.5 * scale));

        targetCtx.beginPath();
        targetCtx.arc(cx, cy, radius, 0, Math.PI * 2);
        targetCtx.fill();
        targetCtx.stroke();
    });
}

export function drawDiplomaticLinesToWorldCanvas(targetCtx, selectedNation, allCountries, scale, arrowheadSize = 6) {
    if (!selectedNation || !Array.isArray(allCountries)) return;

    let selCap = selectedNation.capital;
    if (!selCap) return;

    allCountries.forEach(otherNation => {
        if (otherNation.id === selectedNation.id) return;
        let otherCap = otherNation.capital;
        if (!otherCap) return;

        let outgoingScore = 0;
        if (selectedNation.relations && selectedNation.relations[otherNation.id] !== undefined) {
            outgoingScore = selectedNation.relations[otherNation.id];
        }

        let isAtWar = selectedNation.diplomaticStatus && selectedNation.diplomaticStatus[otherNation.id] === 'war';

        let incomingScore = 0;
        if (otherNation.relations && otherNation.relations[selectedNation.id] !== undefined) {
            incomingScore = otherNation.relations[selectedNation.id];
        }
        let incomingAtWar = otherNation.diplomaticStatus && otherNation.diplomaticStatus[selectedNation.id] === 'war';

        let dx = otherCap.x - selCap.x;
        let dy = otherCap.y - selCap.y;
        let dist = Math.hypot(dx, dy);
        if (dist === 0) return;

        let nx = -dy / dist;
        let ny = dx / dist;
        let offset = 4 * scale;

        drawSingleRelationLine(targetCtx, {
            startX: selCap.x * scale + nx * offset,
            startY: selCap.y * scale + ny * offset,
            endX: otherCap.x * scale + nx * offset,
            endY: otherCap.y * scale + ny * offset
        }, outgoingScore, isAtWar, scale, true, arrowheadSize);

        drawSingleRelationLine(targetCtx, {
            startX: otherCap.x * scale - nx * offset,
            startY: otherCap.y * scale - ny * offset,
            endX: selCap.x * scale - nx * offset,
            endY: selCap.y * scale - ny * offset
        }, incomingScore, incomingAtWar, scale, true, arrowheadSize);
    });
}

function drawSingleRelationLine(ctx, coords, score, isAtWar, scale, drawArrowhead, arrowheadSize) {
    let lineColor = '#888888';
    let lineWidth = Math.max(1, Math.round(1.5 * scale));
    let isDashed = false;

    if (isAtWar || score < -25) {
        lineColor = '#FF4136';
        lineWidth = Math.max(1, Math.round(2.2 * scale));
    } else if (score > 25) {
        lineColor = '#4CAF50';
        lineWidth = Math.max(1, Math.round(2.2 * scale));
    } else {
        isDashed = true;
    }

    ctx.strokeStyle = lineColor;
    ctx.lineWidth = lineWidth;

    if (isDashed) {
        ctx.setLineDash([5 * scale, 4 * scale]);
    } else {
        ctx.setLineDash([]);
    }

    ctx.beginPath();
    ctx.moveTo(coords.startX, coords.startY);
    ctx.lineTo(coords.endX, coords.endY);
    ctx.stroke();
    ctx.setLineDash([]);

    if (drawArrowhead) {
        let dx = coords.endX - coords.startX;
        let dy = coords.endY - coords.startY;
        let totalDist = Math.hypot(dx, dy);
        let angle = Math.atan2(dy, dx);
        let arrowLength = arrowheadSize * scale;
        let spacing = Math.max(30 * scale, arrowLength * 6);

        for (let d = spacing; d < totalDist - 15 * scale; d += spacing) {
            let cx = coords.startX + Math.cos(angle) * d;
            let cy = coords.startY + Math.sin(angle) * d;

            if (isAtWar) {
                ctx.strokeStyle = '#FF4136';
                ctx.lineWidth = Math.max(1.5, Math.round(2 * scale));
                let xSize = arrowLength * 0.75;
                ctx.beginPath();
                ctx.moveTo(cx - xSize, cy - xSize);
                ctx.lineTo(cx + xSize, cy + xSize);
                ctx.moveTo(cx + xSize, cy - xSize);
                ctx.lineTo(cx - xSize, cy + xSize);
                ctx.stroke();
            } else {
                ctx.fillStyle = lineColor;
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.lineTo(
                    cx - arrowLength * Math.cos(angle - Math.PI / 6),
                    cy - arrowLength * Math.sin(angle - Math.PI / 6)
                );
                ctx.lineTo(
                    cx - arrowLength * Math.cos(angle + Math.PI / 6),
                    cy - arrowLength * Math.sin(angle + Math.PI / 6)
                );
                ctx.closePath();
                ctx.fill();
            }
        }
    }
}

export function renderViewport(isConfirmed) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    
    ctx.imageSmoothingEnabled = false;

    const settings = gatherSettings();
    const worldW = worldCanvas.width / (isConfirmed ? settings.confirmScale : 1);
    const worldH = worldCanvas.height / (isConfirmed ? settings.confirmScale : 1);

    ctx.translate(canvas.width / 2 - camPanX, canvas.height / 2 - camPanY);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-worldW / 2, -worldH / 2);
    
    ctx.drawImage(worldCanvas, 0, 0, worldW, worldH);
    
    ctx.restore();
}
