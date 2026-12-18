// js/perlin.js
export const Perlin = function() {
    var p = new Uint8Array(256);
    for (var i = 0; i < 256; i++) p[i] = Math.floor(Math.random() * 256);
    var permutation = new Uint8Array(512);
    for (var i = 0; i < 512; i++) permutation[i] = p[i & 255];

    function fade(t) { return t * t * t * (t * (t * 6 - 15) + 10); }
    function lerp(t, a, b) { return a + t * (b - a); }
    function grad(hash, x, y) {
        var h = hash & 7;
        var u = h < 4 ? x : y;
        var v = h < 4 ? y : x;
        return ((h & 1) ? -u : u) + ((h & 2) ? -v : v);
    }

    return {
        noise: function(x, y) {
            var X = Math.floor(x) & 255;
            var Y = Math.floor(y) & 255;
            x -= Math.floor(x);
            y -= Math.floor(y);
            var u = fade(x), v = fade(y);
            var A = permutation[X] + Y, B = permutation[X + 1] + Y;
            return lerp(v, lerp(u, grad(permutation[A], x, y), grad(permutation[B], x - 1, y)),
                            lerp(u, grad(permutation[A + 1], x, y - 1), grad(permutation[B + 1], x - 1, y - 1)));
        }
    };
};

