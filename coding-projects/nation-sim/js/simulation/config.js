// js/simulation/config.js

/**
 * SIMULATION CONFIGURATION & BALANCE TUNING CONSTANTS
 * Centralized source of truth for all economic multipliers, balance tuning variables,
 * world generation thresholds, war/peace rules, and nation color palettes.
 */

export const SIMULATION_CONFIG = {
    // --- ECONOMIC & POPULATION MULTIPLIERS ---
    populationGrowthPerPixel: 25,
    basePopulationFloor: 1500,
    minPopulationFloor: 1,
    minPopulationFloorAfterGrowth: 100,
    influenceTurnPoolInvestmentFraction: 0.10, // 10%
    influenceReserveBufferFraction: 0.02,     // 2%
    capitalInitialInfluence: 1500,
    provinceInitialHappiness: 85,
    initialWaterSupply: 1000,
    mountainSupplyHappinessThreshold: 10000,
    careForCitizensHappinessMultiplier: 30,
    minGrowthRateClamp: -0.02,
    maxGrowthRateClamp: 0.04,

    // --- ADMINISTRATIVE STRAIN & BANKRUPTCY ---
    administrativeStrainThreshold: 0.01,        // 1%
    bailoutLiquidationPercentage: 0.10,         // 10%
    administrativeStrainDecayTurns: 5,
    provinceOverextensionLandToPopRatio: 8.0,

    // --- WAR & PEACE THRESHOLDS ---
    maxWarFatigue: 100,
    warFatigueHappinessDivisor: 20,
    provinceDefaultHappinessBaseline: 85,
    opponentLowFatigueThreshold: 40,
    relativePowerSurrenderMultiplier: 1.5,
    mutualPeaceThreshold: 70,
    maxFatigueDiffForPeace: 15,
    warFatigueDecayRate: 5,
    peaceRelationsBoost: 30,
    peaceHappinessCelebrationBoost: 15,

    // --- ARMY & NAVAL POWER CONSTANTS ---
    minPowerFloorBase: 1000,                    // Scaled by map width / 1080
    flagshipNavalPowerThreshold: 2000,           // Scaled by map width / 1080
    flagshipAttackRange: 3,
    shipRebuildCooldownTurns: 80,
    navalCombatRangeTiles: 24,
    portDefenseDebuffMultiplier: 0.5,
    portDebuffDurationTurns: 100,

    // --- WORLD GENERATION & SETUP ---
    minStartingPixelFactor: 0.0005,             // width * height * 0.0005 (5x previous factor)
    portSearchRadiusSetup: 12,
    portSearchRadiusSplit: 8,
    maxStartingPixelsCap: 1500,
    minCityDistanceBase: 300,                   // Scaled by worldScale
    traitPointsPoolSum: 3.0,
    minTraitClamp: 0.05,
    maxTraitClamp: 0.95,
    elevationOffsetPortDiscovery: 0.02,

    // --- PROVINCE SPLITTING & EXPANSION ---
    provinceSplitPopulationThreshold: 14000,
    provinceSplitPixelThreshold: 2400,
    maxProvincesPerNation: 16,
    minProvinceSizeAfterSplit: 800,
    expansionInfluenceCostHostile: 2,
    expansionMinInfluenceRequired: 1,
    maxPixelsToAnnexPerStep: 100,
    hostileAnnexationStrengthMultiplier: 1.5,

    // --- REVOLUTION & COLLAPSE ---
    criticalHappinessThreshold: 10,
    consecutiveTurnsCriticalHappiness: 4,
    splinterProvinceHappiness: 65,
    splinterBilateralRelationsPenalty: -90,
    splinterAggressionDefault: 0.65,
    splinterRiskTakingDefault: 0.5,
    splinterKindnessDefault: 0.4,
    splinterMilitaristicDefault: 0.6,
    splinterInitialArmyPowerRatio: 0.15,

    // --- NATION COLOR PALETTES ---
    NATION_COLORS: [
        '#FF4136', // Bright Red
        '#ffffff', // White
        '#2ECC40', // Green
        '#FF851B', // Orange
        '#B10DC9', // Purple
        '#FFDC00', // Yellow
        '#39CCCC', // Teal
        '#F012BE', // Magenta
        '#01FF70', // Lime
        '#7FDBFF', // Light Blue
        '#FF6F61', // Coral
        '#6b5b95', // Slate Purple
        '#88B04B', // Olive Green
        '#92A8D1', // Periwinkle
        '#E066FF', // Electric Orchid
        '#00CED1'  // Dark Turquoise
    ],

    SPLINTER_COLORS: [
        '#9C27B0', // Deep Purple
        '#00BCD4', // Cyan
        '#E91E63', // Pink
        '#FF5722', // Deep Orange
        '#8BC34A', // Light Green
        '#CDDC39'  // Lime Yellow
    ]
};
