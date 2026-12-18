// js/ui/dom.js

export const canvas = document.getElementById('mapCanvas');
export const ctx = canvas.getContext('2d');

export const worldCanvas = document.createElement('canvas');
export const worldCtx = worldCanvas.getContext('2d');

// UI Elements & Panels
export const controlPanel = document.getElementById('controlPanel');
export const nationPanel = document.getElementById('nationPanel');
export const confirmBtn = document.getElementById('confirmBtn');
export const newWorldBtn = document.getElementById('regenerateSeedBtn');
export const centerViewBtn = document.getElementById('centerViewBtn');
export const confirmNationBtn = document.getElementById('confirmNationBtn');

export const targetNationsRange = document.getElementById('targetNationsRange');
export const maxStartPixelsRange = document.getElementById('maxStartPixelsRange');
export const landInfluenceDivisorRange = document.getElementById('landInfluenceDivisorRange');
export const warFatigueRateRange = document.getElementById('warFatigueRateRange');
export const waterSupplyMultiplierRange = document.getElementById('waterSupplyMultiplierRange');
export const foodSupplyMultiplierRange = document.getElementById('foodSupplyMultiplierRange');
export const mountainSupplyMultiplierRange = document.getElementById('mountainSupplyMultiplierRange');

// Sliders and controls
export const mapWidthRange = document.getElementById('mapWidthRange');
export const mapHeightRange = document.getElementById('mapHeightRange');
export const confirmScaleRange = document.getElementById('confirmScaleRange');
export const noiseZoomRange = document.getElementById('noiseZoomRange');
export const frameZoomRange = document.getElementById('frameZoomRange');
export const islandSpreadRange = document.getElementById('islandSpreadRange');
export const roughnessRange = document.getElementById('roughnessRange');
export const seaLevelRange = document.getElementById('seaLevelRange');
export const beachWidthRange = document.getElementById('beachWidthRange');
export const beachVarRange = document.getElementById('beachVarRange');
export const mountainThreshRange = document.getElementById('mountainThreshRange');
export const mountainBaseOffsetRange = document.getElementById('mountainBaseOffsetRange');
export const snowThreshRange = document.getElementById('snowThreshRange');
export const snowNoiseScaleRange = document.getElementById('snowNoiseScaleRange');
export const smallLakeScaleRange = document.getElementById('smallLakeScaleRange');
export const smallLakeThreshRange = document.getElementById('smallLakeThreshRange');
export const bigLakeScaleRange = document.getElementById('bigLakeScaleRange');
export const bigLakeThreshRange = document.getElementById('bigLakeThreshRange');
export const waterRoughnessRange = document.getElementById('waterRoughnessRange');
export const lakeRiverSpacingRange = document.getElementById('lakeRiverSpacingRange');
export const lakeRiverThicknessRange = document.getElementById('lakeRiverThicknessRange');
export const lakeRiverWanderRange = document.getElementById('lakeRiverWanderRange');
export const transRiverSpacingRange = document.getElementById('transRiverSpacingRange');
export const transRiverThicknessRange = document.getElementById('transRiverThicknessRange');
export const transRiverWanderRange = document.getElementById('transRiverWanderRange');
export const warp1Range = document.getElementById('warp1Range');
export const warp2Range = document.getElementById('warp2Range');
export const edgeDetailRange = document.getElementById('edgeDetailRange');
export const bufferRadiusRange = document.getElementById('bufferRadiusRange');

// Turn Engine UI Controls
export const nextTurnBtn = document.getElementById('nextTurnBtn');
export const autoPlayBtn = document.getElementById('autoPlayBtn');
export const simSpeedRange = document.getElementById('simSpeedRange');
export const turnEngineBar = document.getElementById('turnEngineBar');
export const turnCounter = document.getElementById('turnCounter');

// Diplomacy Panel Controls
export const showRelationsCheck = document.getElementById('showRelationsCheck');
export const arrowheadSizeRange = document.getElementById('arrowheadSizeRange');
export const valArrowheadSizeRange = document.getElementById('val_arrowheadSizeRange');

// Sidebar Elements
export const infoSidebar = document.getElementById('infoSidebar');
export const sidebarTitle = document.getElementById('sidebarTitle');
export const sidebarContent = document.getElementById('sidebarContent');
export const closeSidebarBtn = document.getElementById('closeSidebarBtn');

// Event Logging / Notification Elements
export const eventLogBox = document.getElementById('eventLogBox');
export const popupNotificationList = document.getElementById('popupNotificationList');
export const triggerEventBtn = document.getElementById('triggerEventBtn');
export const manualEventSelect = document.getElementById('manualEventSelect');

export function gatherSettings() {
    return {
        mapWidth: parseInt(mapWidthRange ? mapWidthRange.value : 1080),
        mapHeight: parseInt(mapHeightRange ? mapHeightRange.value : 720),
        confirmScale: parseFloat(confirmScaleRange ? confirmScaleRange.value : 2.0),
        targetNations: parseInt(targetNationsRange ? targetNationsRange.value : 10),
        maxStartPixels: parseInt(maxStartPixelsRange ? maxStartPixelsRange.value : 50),
        landInfluenceDivisor: parseInt(landInfluenceDivisorRange ? landInfluenceDivisorRange.value : 10),
        warFatigueRate: parseFloat(warFatigueRateRange ? warFatigueRateRange.value : 0.25),
        waterSupplyMultiplier: parseFloat(waterSupplyMultiplierRange ? waterSupplyMultiplierRange.value : 1.0),
        foodSupplyMultiplier: parseFloat(foodSupplyMultiplierRange ? foodSupplyMultiplierRange.value : 1.0),
        mountainSupplyMultiplier: parseFloat(mountainSupplyMultiplierRange ? mountainSupplyMultiplierRange.value : 1.0),
        noiseZoom: parseFloat(noiseZoomRange ? noiseZoomRange.value : 1.0),
        frameZoom: parseFloat(frameZoomRange ? frameZoomRange.value : 1.0),
        islandSpread: parseFloat(islandSpreadRange ? islandSpreadRange.value : 1.0),
        roughness: parseInt(roughnessRange ? roughnessRange.value : 5),
        seaLevel: parseFloat(seaLevelRange ? seaLevelRange.value : 0.4),
        beachWidth: parseFloat(beachWidthRange ? beachWidthRange.value : 0.05),
        beachVar: parseFloat(beachVarRange ? beachVarRange.value : 0.01),
        mountainThresh: parseFloat(mountainThreshRange ? mountainThreshRange.value : 0.7),
        mountainBaseOffset: parseFloat(mountainBaseOffsetRange ? mountainBaseOffsetRange.value : 0.05),
        snowThresh: parseFloat(snowThreshRange ? snowThreshRange.value : 0.85),
        snowNoiseScale: parseFloat(snowNoiseScaleRange ? snowNoiseScaleRange.value : 1.0),
        smallLakeScale: parseFloat(smallLakeScaleRange ? smallLakeScaleRange.value : 1.0),
        smallLakeThresh: parseFloat(smallLakeThreshRange ? smallLakeThreshRange.value : 0.5),
        bigLakeScale: parseFloat(bigLakeScaleRange ? bigLakeScaleRange.value : 1.0),
        bigLakeThresh: parseFloat(bigLakeThreshRange ? bigLakeThreshRange.value : 0.5),
        waterRoughness: parseInt(waterRoughnessRange ? waterRoughnessRange.value : 3),
        lakeRiverSpacing: parseInt(lakeRiverSpacingRange ? lakeRiverSpacingRange.value : 50),
        lakeRiverThickness: parseFloat(lakeRiverThicknessRange ? lakeRiverThicknessRange.value : 1.0),
        lakeRiverWander: parseFloat(lakeRiverWanderRange ? lakeRiverWanderRange.value : 1.0),
        transRiverSpacing: parseInt(transRiverSpacingRange ? transRiverSpacingRange.value : 100),
        transRiverThickness: parseFloat(transRiverThicknessRange ? transRiverThicknessRange.value : 1.5),
        transRiverWander: parseFloat(transRiverWanderRange ? transRiverWanderRange.value : 1.0),
        warp1: parseFloat(warp1Range ? warp1Range.value : 0.0),
        warp2: parseFloat(warp2Range ? warp2Range.value : 0.0),
        edgeDetail: parseFloat(edgeDetailRange ? edgeDetailRange.value : 1.0),
        bufferRadius: parseInt(bufferRadiusRange ? bufferRadiusRange.value : 10)
    };
}

export function updateLabels() {
    const labelIds = {
        mapWidthRange: 'val_mapWidth',
        mapHeightRange: 'val_mapHeight'
    };

    document.querySelectorAll('input[type="range"]').forEach(slider => {
        const label = document.getElementById(labelIds[slider.id] || `val_${slider.id}`);
        if (!label) return;

        const value = Number(slider.value);
        label.textContent = ['confirmScaleRange', 'noiseZoomRange'].includes(slider.id)
            ? value.toFixed(1)
            : slider.value;
    });
}
