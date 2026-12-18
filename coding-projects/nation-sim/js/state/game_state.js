// js/state/game_state.js

import { createNewWorldState } from '../terrain/terrain.js';

export class GameState {
    constructor() {
        this.world = null;
        this.grids = null;
        this.countries = [];
        this.worldImageResult = null;
        this.baseTerrainImage = null;
        
        this.turnNumber = 1;
        this.isConfirmed = false;
        this.isAutoPlaying = false;
        this.autoPlayInterval = null;

        this.selectedProvince = null;
        this.selectedNation = null;

        this.showRelations = true;
        this.arrowheadSize = 6;

        // Cached lookup map for pixel owners across turns (replaces global window.cachedPixelOwner)
        this.cachedPixelOwner = null;
        this.cachedGridWidth = 0;
        this.cachedGridHeight = 0;
    }

    resetWorld() {
        this.world = createNewWorldState();
        this.grids = null;
        this.countries = [];
        this.worldImageResult = null;
        this.baseTerrainImage = null;
        this.turnNumber = 1;
        this.isConfirmed = false;
        this.selectedProvince = null;
        this.selectedNation = null;
        this.cachedPixelOwner = null;
        this.cachedGridWidth = 0;
        this.cachedGridHeight = 0;
    }
}
