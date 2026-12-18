// js/ui/camera.js

import { canvas, worldCanvas, gatherSettings } from './dom.js';

export let camPanX = 0;
export let camPanY = 0;
export let camZoom = 1.0;
export let isDragging = false;
export let startX = 0;
export let startY = 0;

function getCanvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: (event.clientX - rect.left) * canvas.width / rect.width,
        y: (event.clientY - rect.top) * canvas.height / rect.height
    };
}

export function resetCamera() {
    camPanX = 0;
    camPanY = 0;
    camZoom = 1.0;
}

export function setCamera(x, y, zoom) {
    camPanX = x;
    camPanY = y;
    camZoom = zoom;
}

export function initCameraEvents(renderViewportCallback, isConfirmedGetter) {
    canvas.addEventListener('mousedown', (e) => {
        isDragging = true;
        const point = getCanvasPoint(e);
        startX = point.x + camPanX;
        startY = point.y + camPanY;
    });

    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const point = getCanvasPoint(e);
        camPanX = startX - point.x;
        camPanY = startY - point.y;

        const isConfirmed = typeof isConfirmedGetter === 'function' ? isConfirmedGetter() : false;
        const settings = gatherSettings();
        const scale = isConfirmed ? settings.confirmScale : 1;

        const worldW = worldCanvas.width / scale;
        const worldH = worldCanvas.height / scale;

        let panBuffer = 200;
        let halfViewW = canvas.width / 2;
        let halfViewH = canvas.height / 2;

        let minPanX = -halfViewW + (worldW * camZoom) / 2 - panBuffer;
        let maxPanX = halfViewW - (worldW * camZoom) / 2 + panBuffer;
        let minPanY = -halfViewH + (worldH * camZoom) / 2 - panBuffer;
        let maxPanY = halfViewH - (worldH * camZoom) / 2 + panBuffer;

        if (minPanX > maxPanX) {
            camPanX = Math.max(maxPanX, Math.min(camPanX, minPanX));
        } else {
            camPanX = Math.max(minPanX, Math.min(camPanX, maxPanX));
        }

        if (minPanY > maxPanY) {
            camPanY = Math.max(maxPanY, Math.min(camPanY, minPanY));
        } else {
            camPanY = Math.max(minPanY, Math.min(camPanY, maxPanY));
        }

        if (typeof renderViewportCallback === 'function') {
            renderViewportCallback();
        }
    });

    window.addEventListener('mouseup', () => {
        isDragging = false;
    });

    canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        const zoomFactor = 1.1;
        if (e.deltaY < 0) {
            camZoom *= zoomFactor;
        } else {
            camZoom /= zoomFactor;
        }
        camZoom = Math.max(0.5, Math.min(camZoom, 10.0));
        if (typeof renderViewportCallback === 'function') {
            renderViewportCallback();
        }
    }, { passive: false });
}
