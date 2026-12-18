// js/ui/sidebar.js

import { sidebarTitle, sidebarContent, infoSidebar } from './dom.js';

export function updateSidebarContent(foundNation, foundProvince, currentCountries) {
    if (!foundNation || !foundProvince) {
        if (infoSidebar) infoSidebar.classList.add('collapsed');
        return;
    }

    const nationColor = foundNation.color || '#4CAF50';

    if (sidebarTitle) {
        sidebarTitle.textContent = `${foundNation.name} - ${foundProvince.name}`;
        sidebarTitle.style.color = nationColor;
    }

    if (sidebarContent) {
        const landArea = foundProvince.pixels.length;
        const provWater = foundProvince.resources.waterSupply;
        const provWaterRatio = foundProvince.resources.waterRatio;
        const provFood = foundProvince.resources.foodSupply;
        const provFoodRatio = foundProvince.resources.foodRatio;
        const provMountain = foundProvince.resources.mountainSupply;
        const provMountainRatio = foundProvince.resources.mountainRatio;

        const isMountainActive = foundProvince.population >= 10000;
        const mountainDisplay = isMountainActive 
            ? `${provMountain.toLocaleString()} (${provMountainRatio}%)` 
            : `<span style="text-decoration: line-through; color: #777;">${provMountain.toLocaleString()} (${provMountainRatio}%)</span> <span style="font-size: 10px; color: #888; font-style: italic;">(Req. 10k pop)</span>`;

        let traitsHtml = '';
        if (foundNation.personality) {
            traitsHtml = Object.entries(foundNation.personality).map(([key, val]) => {
                let formattedKey = key.replace(/([A-Z])/g, ' $1').toLowerCase();
                let percentage = Math.round(val * 100);
                return `<div style="margin-bottom: 5px;">
                    <div style="display: flex; justify-content: space-between; font-size: 11px; color: #ccc; margin-bottom: 2px;">
                        <span style="text-transform: capitalize;">${formattedKey}:</span>
                        <span style="font-weight: bold; color: #fff;">${percentage}%</span>
                    </div>
                    <div style="width: 100%; background: rgba(255,255,255,0.1); height: 6px; border-radius: 3px; overflow: hidden;">
                        <div style="width: ${percentage}%; background: ${nationColor}; height: 100%; border-radius: 3px;"></div>
                    </div>
                </div>`;
            }).join('');
        }

        let relationsHtml = '';
        if (foundNation.relations && currentCountries) {
            relationsHtml = currentCountries
                .filter(other => other.id !== foundNation.id)
                .map(other => {
                    let outgoing = foundNation.relations[other.id] !== undefined ? foundNation.relations[other.id] : 0;
                    let incoming = other.relations && other.relations[foundNation.id] !== undefined ? other.relations[foundNation.id] : 0;
                    
                    let outColor = outgoing > 25 ? '#4CAF50' : (outgoing < -25 ? '#FF4136' : '#aaa');
                    let inColor = incoming > 25 ? '#4CAF50' : (incoming < -25 ? '#FF4136' : '#aaa');

                    return `<div style="display: flex; justify-content: space-between; align-items: center; font-size: 11px; margin-bottom: 4px; padding: 2px 4px; background: rgba(255,255,255,0.02); border-radius: 4px;">
                        <span style="color: ${other.color || '#fff'}; font-weight: bold; max-width: 110px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${other.name}">${other.name}</span>
                        <div style="display: flex; gap: 8px;">
                            <span title="Outgoing relation" style="color: ${outColor};">Out: <strong>${outgoing > 0 ? '+' : ''}${outgoing}</strong></span>
                            <span title="Incoming relation" style="color: ${inColor};">In: <strong>${incoming > 0 ? '+' : ''}${incoming}</strong></span>
                        </div>
                    </div>`;
                }).join('');
        }

        sidebarContent.innerHTML = `
            <div style="background: rgba(255,255,255,0.04); border-left: 3px solid ${nationColor}; padding: 8px 10px; border-radius: 0 6px 6px 0; margin-bottom: 5px;">
                <strong style="color: ${nationColor}; display: block; margin-bottom: 4px;">Province Statistics</strong>
                <div><strong>Land Area:</strong> ${landArea} px</div>
                <div><strong>Population:</strong> ${foundProvince.population.toLocaleString()}</div>
                <div><strong>Port City:</strong> ${foundProvince.isPort ? '<span style="color: #4CAF50; font-weight: bold;">True</span>' : '<span style="color: #888;">False</span>'}</div>
                <div><strong>Happiness:</strong> ${foundProvince.happiness}%</div>
                <div><strong>Current Want:</strong> ${foundProvince.currentWant.toUpperCase()}</div>
                <div style="margin-top: 4px; font-size: 11px; color: #aaa;">
                    • Water Supply: ${provWater.toLocaleString()} (${provWaterRatio}%)<br>
                    • Food Supply: ${provFood.toLocaleString()} (${provFoodRatio}%)<br>
                    • Mountain Supply: ${mountainDisplay}
                </div>
            </div>
            <div style="background: rgba(255,255,255,0.04); border-left: 3px solid ${nationColor}; padding: 8px 10px; border-radius: 0 6px 6px 0; margin-bottom: 5px;">
                <strong style="color: ${nationColor}; display: block; margin-bottom: 4px;">Nation Overview (${foundNation.name})</strong>
                <div><strong>Total Population:</strong> ${foundNation.totalPopulation.toLocaleString()}</div>
                <div><strong>Influence:</strong> ${foundNation.influence.toLocaleString()} / ${foundNation.maxInfluence.toLocaleString()}</div>
                <div><strong>Provinces Owned:</strong> ${foundNation.provinces.length}</div>
                <div><strong>Army Power:</strong> ${foundNation.militaryPower.army.toLocaleString()}</div>
                <div><strong>Naval Power:</strong> ${foundNation.militaryPower.naval.toLocaleString()}</div>
                <div><strong>Flagship Status:</strong> ${
                    !foundNation.provinces.some(p => p.isPort) 
                        ? '<span style="color: #888;">No Port City</span>' 
                        : (foundNation.flagship 
                            ? `<span style="color: #4CAF50; font-weight: bold;">Active (${foundNation.flagship.targetMission.toUpperCase()})</span>` 
                            : '<span style="color: #ff9800;">Accumulating Naval Power</span>')
                }</div>
            </div>
            <div style="background: rgba(255,255,255,0.04); border-left: 3px solid ${nationColor}; padding: 8px 10px; border-radius: 0 6px 6px 0; margin-bottom: 5px;">
                <strong style="color: ${nationColor}; display: block; margin-bottom: 6px;">Nation Attributes / Personality</strong>
                ${traitsHtml || '<div style="color: #888; font-style: italic;">No traits assigned</div>'}
            </div>
            <div style="background: rgba(255,255,255,0.04); border-left: 3px solid ${nationColor}; padding: 8px 10px; border-radius: 0 6px 6px 0;">
                <strong style="color: ${nationColor}; display: block; margin-bottom: 6px;">Diplomatic Relations & Reputations</strong>
                <div style="max-height: 160px; overflow-y: auto; padding-right: 2px;">
                    ${relationsHtml || '<div style="color: #888; font-style: italic;">No relations established</div>'}
                </div>
            </div>
        `;
    }

    if (infoSidebar) infoSidebar.classList.remove('collapsed');
}

export function hideSidebar() {
    if (infoSidebar) infoSidebar.classList.add('collapsed');
}
