import { getNationEventModifier } from './events.js';
import { SIMULATION_CONFIG } from './config.js';

export function processProvinceGrowth(nation, settings) {
    let nationPopGrowth = 0;

    // Get active event modifiers for population growth and happiness
    let popGrowthMod = getNationEventModifier(nation, 'populationGrowth');
    let coastalGrowthMod = getNationEventModifier(nation, 'coastalGrowth');
    let happinessMod = getNationEventModifier(nation, 'happiness');

    nation.provinces.forEach(province => {
        // --- SUPPLY-DEPENDENT POPULATION GROWTH & PERCENTAGES ---
        let totalPop = Math.max(SIMULATION_CONFIG.minPopulationFloor, province.population);

        let waterRatioNum = (province.resources.waterSupply / totalPop) * 100;
        let foodRatioNum = (province.resources.foodSupply / totalPop) * 100;
        let mountainRatioNum = (province.resources.mountainSupply / totalPop) * 100;

        province.resources.waterRatio = waterRatioNum.toFixed(1);
        province.resources.foodRatio = foodRatioNum.toFixed(1);
        province.resources.mountainRatio = mountainRatioNum.toFixed(1);

        let cappedWaterRatio = Math.min(100, waterRatioNum);
        let cappedFoodRatio = Math.min(100, foodRatioNum);
        let cappedMountainRatio = Math.min(100, mountainRatioNum);

        let avgSupplyRatio = (cappedWaterRatio + cappedFoodRatio) / 2;
        let baseHappiness = avgSupplyRatio;

        if (province.population >= SIMULATION_CONFIG.mountainSupplyHappinessThreshold) {
            baseHappiness += cappedMountainRatio;
        }

        // Factor in nation's careForCitizens trait (ranges from ~0.1 to 0.95, centered around 0.5)
        let careForCitizens = nation.personality ? (nation.personality.careForCitizens || 0.5) : 0.5;
        let careMultiplier = (careForCitizens - 0.5) * SIMULATION_CONFIG.careForCitizensHappinessMultiplier;
        baseHappiness += careMultiplier;

        // Apply event happiness modifiers (e.g. disease, golden age)
        baseHappiness += happinessMod;

        province.happiness = Math.max(0, Math.min(100, Math.round(baseHappiness)));

        let supplyRatio = (waterRatioNum + foodRatioNum) / 200;
        let growthRate = (supplyRatio - 1.0) * 0.03;
        
        // Apply event growth modifiers (famines, golden harvests, coastal spawn collapse)
        growthRate += popGrowthMod;
        if (province.isPort) {
            growthRate += coastalGrowthMod;
        }

        growthRate = Math.max(SIMULATION_CONFIG.minGrowthRateClamp, Math.min(SIMULATION_CONFIG.maxGrowthRateClamp, growthRate));

                let addedPop = Math.round(province.population * growthRate);
        province.population = Math.max(SIMULATION_CONFIG.minPopulationFloorAfterGrowth, province.population + addedPop);
        nationPopGrowth += province.population - (province.population - addedPop); // or simply addedPop adjusted by clamps
    });

    nation.totalPopulation = nation.provinces.reduce((sum, p) => sum + p.population, 0);
    // nation.militaryPower.army = Math.round(nation.totalPopulation * 0.25);
    // nation.militaryPower.naval = Math.round(nation.totalPopulation * 0.25);
}
