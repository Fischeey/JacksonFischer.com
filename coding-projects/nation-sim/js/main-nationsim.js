// js/main.js

import { GameState } from './state/game_state.js';
import { 
    canvas, ctx, worldCanvas, worldCtx, controlPanel, nationPanel, 
    confirmBtn, confirmNationBtn, newWorldBtn, centerViewBtn, 
    targetNationsRange, maxStartPixelsRange, showRelationsCheck, 
    arrowheadSizeRange, valArrowheadSizeRange, nextTurnBtn, 
    autoPlayBtn, simSpeedRange, turnEngineBar, turnCounter, 
    closeSidebarBtn, triggerEventBtn, manualEventSelect, 
    eventLogBox, popupNotificationList, infoSidebar,
    gatherSettings, updateLabels 
} from './ui/dom.js';
import { camPanX, camPanY, camZoom, resetCamera, setCamera, initCameraEvents } from './ui/camera.js';
import { 
    drawCitiesToWorldCanvas, drawShipsToWorldCanvas, 
    drawDiplomaticLinesToWorldCanvas, renderViewport 
} from './ui/canvas_renderer.js';
import { updateSidebarContent, hideSidebar } from './ui/sidebar.js';
import { generateMasterWorldData } from './terrain/terrain.js';
import { analyzeTerritories } from './simulation/simulation_setup.js';
import { initializeNationFlagship } from "./entities/navy.js";
import { runSimulationTurn } from './simulation/simulation_turn.js';
import { createNewWorldState } from './terrain/terrain.js';

// Initialize Central Game State
const gameState = new GameState();
gameState.world = createNewWorldState();
renderTerrain();

// Initialize Camera Events
initCameraEvents(
    () => renderViewport(gameState.isConfirmed),
    () => gameState.isConfirmed
);

let renderSkipCounter = 0;

function redrawMapWithDiplomacy() {
    if (!gameState.isConfirmed || !gameState.worldImageResult) return;
    const settings = gatherSettings();
    const scale = settings.confirmScale;

    worldCtx.clearRect(0, 0, worldCanvas.width, worldCanvas.height);
    worldCtx.imageSmoothingEnabled = false;

        if (gameState.baseTerrainImage) {
        worldCtx.drawImage(gameState.baseTerrainImage, 0, 0);
    } else {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = settings.mapWidth * scale;
        tempCanvas.height = settings.mapHeight * scale;
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.imageSmoothingEnabled = false;

        if (gameState.worldImageResult.imgData.width === tempCanvas.width) {
            tempCtx.putImageData(gameState.worldImageResult.imgData, 0, 0);
        } else {
            const baseCanvas = document.createElement('canvas');
            baseCanvas.width = settings.mapWidth;
            baseCanvas.height = settings.mapHeight;
            baseCanvas.getContext('2d').putImageData(gameState.worldImageResult.imgData, 0, 0);
            tempCtx.drawImage(baseCanvas, 0, 0, tempCanvas.width, tempCanvas.height);
        }
        worldCtx.drawImage(tempCanvas, 0, 0);
    }

    drawCitiesToWorldCanvas(worldCtx, gameState.countries, 1);
    drawShipsToWorldCanvas(worldCtx, gameState.countries, 1);
    if (gameState.selectedNation && gameState.showRelations) {
        drawDiplomaticLinesToWorldCanvas(worldCtx, gameState.selectedNation, gameState.countries, 1, gameState.arrowheadSize);
    }
    renderViewport(gameState.isConfirmed);
}

function renderTerrain() {
    if (!gameState.world) return;
    const settings = gatherSettings();
    
    canvas.width = 1080;
    canvas.height = 720;

    const scale = gameState.isConfirmed ? settings.confirmScale : 1;
    worldCanvas.width = settings.mapWidth * scale;
    worldCanvas.height = settings.mapHeight * scale;

    const result = generateMasterWorldData(gameState.world, settings, gameState.isConfirmed);
    if (result) {
        gameState.worldImageResult = result;
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = settings.mapWidth * scale;
        tempCanvas.height = settings.mapHeight * scale;
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.imageSmoothingEnabled = false;

        if (result.imgData.width === tempCanvas.width) {
            tempCtx.putImageData(result.imgData, 0, 0);
        } else {
            const baseCanvas = document.createElement('canvas');
            baseCanvas.width = settings.mapWidth;
            baseCanvas.height = settings.mapHeight;
            baseCanvas.getContext('2d').putImageData(result.imgData, 0, 0);
            tempCtx.drawImage(baseCanvas, 0, 0, tempCanvas.width, tempCanvas.height);
        }

        worldCtx.clearRect(0, 0, worldCanvas.width, worldCanvas.height);
        worldCtx.imageSmoothingEnabled = false;
        worldCtx.drawImage(tempCanvas, 0, 0);

                gameState.baseTerrainImage = document.createElement('canvas');
        gameState.baseTerrainImage.width = tempCanvas.width;
        gameState.baseTerrainImage.height = tempCanvas.height;
        gameState.baseTerrainImage.getContext('2d').drawImage(tempCanvas, 0, 0);

        gameState.grids = result.grids;

                if (gameState.isConfirmed) {
            gameState.cachedPixelOwner = null; 
            gameState.countries = analyzeTerritories(gameState.grids, settings);
            initializeNationFlagship(gameState.countries, gameState.grids, settings);
            drawCitiesToWorldCanvas(worldCtx, gameState.countries, 1);
            drawShipsToWorldCanvas(worldCtx, gameState.countries, 1);
        }
    }
    
    resetCamera();
    renderViewport(gameState.isConfirmed);
}

function generateNewWorld() {
    updateLabels();
    if (controlPanel) controlPanel.classList.remove('collapsed');
    if (nationPanel) {
        nationPanel.classList.add('collapsed');
        nationPanel.style.display = 'none';
    }
    
    if (turnEngineBar) {
        turnEngineBar.style.display = 'none';
        turnEngineBar.classList.add('collapsed');
    }
    if (gameState.isAutoPlaying) toggleAutoPlay();

        gameState.resetWorld();
    if (turnCounter) turnCounter.textContent = gameState.turnNumber;

    if (eventLogBox) eventLogBox.innerHTML = '';
    if (popupNotificationList) popupNotificationList.innerHTML = '';

    hideSidebar();
    renderTerrain();
}

function executeTurn() {
    if (!gameState.isConfirmed || !gameState.countries) return;
    const settings = gatherSettings();

    const simResult = runSimulationTurn(gameState.countries, gameState.grids, settings, gameState.turnNumber, gameState);
    gameState.countries = simResult.countries;
    let turnEventsLog = simResult.events || [];

        gameState.turnNumber++;
    if (turnCounter) turnCounter.textContent = gameState.turnNumber;

    if (turnEventsLog && turnEventsLog.length > 0) {
        turnEventsLog.forEach(logMsg => {
            if (eventLogBox) {
                eventLogBox.innerHTML = `<div>${logMsg}</div>` + eventLogBox.innerHTML;
            }
            if (popupNotificationList) {
                let isGlobal = logMsg.includes('[GLOBAL EVENT]');
                let noticeColor = isGlobal ? '#FF9800' : '#2196F3';
                let notificationEl = document.createElement('div');
                notificationEl.style.cssText = `background: rgba(255,255,255,0.05); border-left: 3px solid ${noticeColor}; padding: 6px 8px; border-radius: 4px; font-size: 11px; margin-bottom: 4px;`;
                notificationEl.innerHTML = `<strong style="color: ${noticeColor};">Turn ${gameState.turnNumber - 1}:</strong> ${logMsg.replace(/\[Turn \d+\]\s*/, '')}`;
                popupNotificationList.insertBefore(notificationEl, popupNotificationList.firstChild);

                while (popupNotificationList.children.length > 20) {
                    popupNotificationList.removeChild(popupNotificationList.lastChild);
                }
            }
        });
    }

    renderSkipCounter++;
    if (!gameState.isAutoPlaying || renderSkipCounter >= 3) {
        renderSkipCounter = 0;
        redrawMapWithDiplomacy();
    }

    if (gameState.selectedProvince && gameState.selectedNation) {
        const updatedNation = gameState.countries.find(n => n.id === gameState.selectedNation.id);
        if (updatedNation) {
            const updatedProvince = updatedNation.provinces.find(p => p.id === gameState.selectedProvince.id);
            if (updatedProvince) {
                gameState.selectedNation = updatedNation;
                gameState.selectedProvince = updatedProvince;
                updateSidebarContent(gameState.selectedNation, gameState.selectedProvince, gameState.countries);
            }
        }
    }
}

function toggleAutoPlay() {
    gameState.isAutoPlaying = !gameState.isAutoPlaying;
    if (gameState.isAutoPlaying) {
        autoPlayBtn.textContent = 'Pause';
        autoPlayBtn.style.background = '#f44336';
        
        const speedVal = parseInt(simSpeedRange ? simSpeedRange.value : 5);
        const intervalTime = Math.max(100, 1100 - (speedVal * 100));

        gameState.autoPlayInterval = setInterval(() => {
            executeTurn();
        }, intervalTime);
    } else {
        autoPlayBtn.textContent = 'Auto-Play';
        autoPlayBtn.style.background = '#2196F3';
        if (gameState.autoPlayInterval) {
            clearInterval(gameState.autoPlayInterval);
            gameState.autoPlayInterval = null;
        }
    }
}

function updateNationsAndRender() {
    updateLabels();
    if (gameState.isConfirmed && gameState.grids && gameState.worldImageResult) {
        const settings = gatherSettings();
        gameState.countries = analyzeTerritories(gameState.grids, settings);
        redrawMapWithDiplomacy();
    }
}

// Event Listeners Wiring
if (confirmBtn) {
    confirmBtn.addEventListener('click', () => {
        if (controlPanel) controlPanel.classList.add('collapsed');
        if (nationPanel) {
            nationPanel.style.display = 'grid';
            nationPanel.classList.remove('collapsed');
        }
        renderTerrain();
    });
}

if (confirmNationBtn) {
    confirmNationBtn.addEventListener('click', () => {
        if (nationPanel) nationPanel.classList.add('collapsed');
        if (turnEngineBar) {
            turnEngineBar.style.display = 'flex';
            turnEngineBar.classList.remove('collapsed');
        }

        gameState.isConfirmed = true;
        gameState.turnNumber = 1;
        if (turnCounter) turnCounter.textContent = gameState.turnNumber;

        renderTerrain();
    });
}

if (newWorldBtn) {
    newWorldBtn.addEventListener('click', () => {
        generateNewWorld();
    });
}

if (showRelationsCheck) {
    showRelationsCheck.addEventListener('change', () => {
        gameState.showRelations = showRelationsCheck.checked;
        redrawMapWithDiplomacy();
    });
}

if (arrowheadSizeRange) {
    arrowheadSizeRange.addEventListener('input', () => {
        gameState.arrowheadSize = parseInt(arrowheadSizeRange.value);
        if (valArrowheadSizeRange) valArrowheadSizeRange.textContent = gameState.arrowheadSize;
        redrawMapWithDiplomacy();
    });
}

if (nextTurnBtn) {
    nextTurnBtn.addEventListener('click', () => {
        if (gameState.isAutoPlaying) toggleAutoPlay();
        executeTurn();
    });
}

if (autoPlayBtn) {
    autoPlayBtn.addEventListener('click', toggleAutoPlay);
}

if (simSpeedRange) {
    simSpeedRange.addEventListener('input', () => {
        if (gameState.isAutoPlaying) {
            clearInterval(gameState.autoPlayInterval);
            const speedVal = parseInt(simSpeedRange.value);
            const intervalTime = Math.max(100, 1100 - (speedVal * 100));
            gameState.autoPlayInterval = setInterval(() => {
                executeTurn();
            }, intervalTime);
        }
    });
}

if (centerViewBtn) {
    centerViewBtn.addEventListener('click', () => {
        resetCamera();
        renderViewport(gameState.isConfirmed);
    });
}

if (targetNationsRange) targetNationsRange.addEventListener('input', updateNationsAndRender);
if (maxStartPixelsRange) maxStartPixelsRange.addEventListener('input', updateNationsAndRender);

document.querySelectorAll('input[type="range"]').forEach(slider => {
    slider.addEventListener('input', () => {
        updateLabels();
        if (!gameState.isConfirmed) {
            renderTerrain();
        }
    });
});

// Canvas Click for Province Selection
canvas.addEventListener('click', (e) => {
    if (!gameState.isConfirmed || !gameState.countries || gameState.countries.length === 0) return;

    const settings = gatherSettings();
    const scale = settings.confirmScale;

    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const canvasClickX = clickX * scaleX;
    const canvasClickY = clickY * scaleY;

    const worldClickX = (canvasClickX - canvas.width / 2) / camZoom + canvas.width / 2 + camPanX;
    const worldClickY = (canvasClickY - canvas.height / 2) / camZoom + canvas.height / 2 + camPanY;

    const px = Math.floor(worldClickX * scale);
    const py = Math.floor(worldClickY * scale);

    let foundProvince = null;
    let foundNation = null;

    for (const nation of gameState.countries) {
        for (const prov of nation.provinces) {
            if (prov.bbox) {
                if (px < prov.bbox.minX || px > prov.bbox.maxX || py < prov.bbox.minY || py > prov.bbox.maxY) {
                    continue;
                }
            }
            if (prov.pixels && prov.pixels.some(p => p.x === px && p.y === py)) {
                foundProvince = prov;
                foundNation = nation;
                break;
            }
        }
        if (foundProvince) break;
    }

    if (foundProvince && foundNation) {
        gameState.selectedProvince = foundProvince;
        gameState.selectedNation = foundNation;
        updateSidebarContent(foundNation, foundProvince, gameState.countries);
        redrawMapWithDiplomacy();
    } else {
        gameState.selectedProvince = null;
        gameState.selectedNation = null;
        hideSidebar();
        redrawMapWithDiplomacy();
    }
});

if (closeSidebarBtn) {
    closeSidebarBtn.addEventListener('click', () => {
        gameState.selectedProvince = null;
        gameState.selectedNation = null;
        hideSidebar();
    });
}

if (triggerEventBtn && manualEventSelect) {
    triggerEventBtn.addEventListener('click', () => {
        if (!gameState.isConfirmed || !gameState.countries || gameState.countries.length === 0) {
            alert("Please confirm world settings and start simulation first.");
            return;
        }
        const selectedEventId = manualEventSelect.value;
        const targetNation = gameState.selectedNation || gameState.countries[Math.floor(Math.random() * gameState.countries.length)];
        
        if (!targetNation.activeEvents) targetNation.activeEvents = [];
        targetNation.activeEvents.push({
            eventId: selectedEventId,
            name: selectedEventId.toUpperCase(),
            targetMetric: 'happiness',
            initialMagnitude: -20,
            currentMagnitude: -20,
            durationTotal: 30,
            turnsRemaining: 30
        });

        let msg = `[Turn ${gameState.turnNumber}] [MANUAL EVENT] Triggered ${selectedEventId} on ${targetNation.name}!`;
        if (eventLogBox) {
            eventLogBox.innerHTML = `<div>${msg}</div>` + eventLogBox.innerHTML;
        }
        if (popupNotificationList) {
            let notificationEl = document.createElement('div');
            notificationEl.style.cssText = `background: rgba(255,255,255,0.05); border-left: 3px solid #FF9800; padding: 6px 8px; border-radius: 4px; font-size: 11px; margin-bottom: 4px;`;
            notificationEl.innerHTML = `<strong style="color: #FF9800;">Turn ${gameState.turnNumber}:</strong> ${msg}`;
            popupNotificationList.insertBefore(notificationEl, popupNotificationList.firstChild);

            while (popupNotificationList.children.length > 20) {
                popupNotificationList.removeChild(popupNotificationList.lastChild);
            }
        }
    });
}