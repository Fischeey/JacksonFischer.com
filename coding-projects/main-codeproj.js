const simDiv = document.getElementById("simDiv");
simDiv.addEventListener("click", function() {
    nationsim();
});


const ficlioDiv = document.getElementById("ficlioDiv");
ficlioDiv.addEventListener("click", function() {
    ficlio();
});

const curlerDiv = document.getElementById("curlerDiv");
curlerDiv.addEventListener("click", function() {
    curler();
});
const droneDiv = document.getElementById("droneDiv");
droneDiv.addEventListener("click", function() {
    drone();
});

//content for canvas backgroun ascii display
var ge = Object.defineProperty;
var me = (e, t, s) => t in e ? ge(e, t, {
    enumerable: !0,
    configurable: !0,
    writable: !0,
    value: s
}) : e[t] = s;
var m = (e, t, s) => me(e, typeof t != "symbol" ? t + "" : t, s);
(function() {
    const t = document.createElement("link").relList;
    if (t && t.supports && t.supports("modulepreload")) return;
    for (const n of document.querySelectorAll('link[rel="modulepreload"]')) i(n);
    new MutationObserver(n => {
        for (const a of n)
            if (a.type === "childList")
                for (const o of a.addedNodes) o.tagName === "LINK" && o.rel === "modulepreload" && i(o)
    }).observe(document, {
        childList: !0,
        subtree: !0
    });

    function s(n) {
        const a = {};
        return n.integrity && (a.integrity = n.integrity), n.referrerPolicy && (a.referrerPolicy = n.referrerPolicy), n.crossOrigin === "use-credentials" ? a.credentials = "include" : n.crossOrigin === "anonymous" ? a.credentials = "omit" : a.credentials = "same-origin", a
    }

    function i(n) {
        if (n.ep) return;
        n.ep = !0;
        const a = s(n);
        fetch(n.href, a)
    }
})();

function V(e, t, s) {
    const i = document.createElement(e);
    return t && (i.className = t), s && (i.textContent = s), i
}

function Me(e, t, {
    animals: s = [],
    currentAnimal: i = "",
    onPickAnimal: n
} = {}) {
    let a = i;
    const o = V("aside", "compact-widget glass");
    o.setAttribute("aria-label", "Settings");
    o.classList.add("is-collapsed");
    const toggle = V("button", "compact-widget-toggle");
    toggle.type = "button";
    toggle.setAttribute("aria-label", "Open settings");
    toggle.setAttribute("aria-expanded", "false");
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("width", "24");
    icon.setAttribute("height", "24");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("fill", "none");
    icon.setAttribute("stroke", "currentColor");
    icon.setAttribute("stroke-width", "2");
    icon.setAttribute("stroke-linecap", "round");
    icon.setAttribute("stroke-linejoin", "round");
    icon.classList.add("compact-widget-icon", "feather", "feather-sliders");
    for (const [x1, y1, x2, y2] of [
        [4, 21, 4, 14], [4, 10, 4, 3], [12, 21, 12, 12],
        [12, 8, 12, 3], [20, 21, 20, 16], [20, 12, 20, 3],
        [1, 14, 7, 14], [9, 8, 15, 8], [17, 16, 23, 16]
    ]) {
        const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("x1", String(x1));
        line.setAttribute("y1", String(y1));
        line.setAttribute("x2", String(x2));
        line.setAttribute("y2", String(y2));
        icon.append(line);
    }
    const label = V("span", "compact-widget-label");
    toggle.append(icon, label);
    toggle.addEventListener("click", () => {
        const expanded = o.classList.toggle("is-expanded");
        o.classList.toggle("is-collapsed", !expanded);
        label.textContent = expanded ? "Close settings" : "";
        toggle.setAttribute("aria-label", expanded ? "Close settings" : "Open settings");
        toggle.setAttribute("aria-expanded", String(expanded));
    });
    o.append(toggle);
    const h = V("div", "compact-section"),
        r = V("div", "compact-animals"),
        l = ["koi", "frogs", "whaleShark"],
        p = s.filter(u => l.includes(u.key)),
        c = p.length >= 3 ? p.slice(0, 3) : s.slice(0, 3);
    let g = [];
    for (const u of c) {
        const y = V("button", "compact-animal-btn");
        y.type = "button", y.style.setProperty("--swatch", u.swatch), u.key === a && y.classList.add("active");
        const A = V("span", "", u.label);
        y.append(A), y.addEventListener("click", () => {
            u.key !== a && (a = u.key, g.forEach(b => b.classList.remove("active")), y.classList.add("active"), n == null || n(u.key))
        }), r.append(y), g.push(y)
    }
    h.append(r), o.append(h);
    const x = V("div", "compact-section compact-sliders"),
        d = (u, y, A, b, w) => {
            const I = V("div", "compact-slider-row"),
                G = V("span", "compact-slider-label", y),
                C = V("input", "compact-range");
            C.type = "range", C.min = String(A), C.max = String(b), C.step = String(w);
            const O = () => {
                const _ = e.tuning,
                    Y = Number(_[u] ?? t[u] ?? A);
                C.value = String(Y), C.style.setProperty("--fill", `${(Y - A) / (b - A) * 100}%`)
            };
            return C.addEventListener("input", () => {
                const _ = Number(C.value);
                e.set(u, _), O()
            }), I.append(G, C), x.append(I), O
        },
        M = d("speed", "Speed", .2, 3, .1),
        v = d("size", "Size", .3, 2.5, .05),
        S = d("density", "Density", .1, 4, .05);
    o.append(x), document.body.append(o), e.set("speed", 1.6), e.set("size", 1.4), e.set("density", 2.05);
    const f = () => {
        M(), v(), S()
    };
    return f(), {
        sync() {
            f()
        },
        updateAnimal(u, y, A) {
            a = u, e.set("speed", 1.6), e.set("size", 1.4), e.set("density", 2.05), f(), g.forEach((b, w) => {
                var I;
                ((I = c[w]) == null ? void 0 : I.key) === u ? b.classList.add("active") : b.classList.remove("active")
            })
        },
        destroy() {
            o.remove()
        }
    }
}
const ot = Math.PI * 2,
    R = (e, t, s) => e < t ? t : e > s ? s : e,
    $ = (e, t) => e + Math.random() * (t - e),
    zt = e => e - Math.floor(e),
    ht = (e, t, s) => e + (t - e) * s;

function tt(e, t, s) {
    const i = R((s - e) / (t - e), 0, 1);
    return i * i * (3 - 2 * i)
}

function ct(e, t) {
    let s = (t - e) % ot;
    return s > Math.PI && (s -= ot), s < -Math.PI && (s += ot), s
}

function Z(e, t, s) {
    let i = Math.imul(e | 0, 374761393) ^ Math.imul(t | 0, 668265263) ^ Math.imul(s | 0, 1442695041);
    return i = Math.imul(i ^ i >>> 13, 1274126177), i ^= i >>> 16, (i >>> 0) / 4294967296
}
const Ht = {
        density: 1,
        corner: !1,
        get direction() {
            return Math.floor(Math.random() * 360)
        },
        speed: 1,
        sway: .04,
        spread: .06,
        size: 1,
        farthest: .45,
        farBias: 1.6,
        grip: 2,
        separation: 300,
        hueShift: 0,
        shimmer: .1,
        sparkle: .12,
        fog: .75,
        trail: 1,
        trailFade: 1.3,
        grid: .5,
        detail: 1.3
    },
    Gt = 240,
    ye = 160;
class Yt {
    constructor(t, s, i) {
        m(this, "width", 0);
        m(this, "height", 0);
        m(this, "time", 0);
        m(this, "creatures", []);
        m(this, "events", []);
        m(this, "base", 120);
        m(this, "acc", {
            x: 0,
            y: 0
        });
        m(this, "nextId", 1);
        this.animal = t, this.tuning = s, this.count = i
    }
    resize(t, s) {
        const i = this.width === 0;
        this.width = t, this.height = s, this.base = R(Math.min(t, s) * .2, 80, 190) * this.animal.scale, i && this.populate(!0)
    }
    get course() {
        const t = this.tuning;
        return t.corner ? Math.atan2(-this.height, this.width) : -t.direction * Math.PI / 180
    }
    get heading() {
        const t = this.time;
        return this.course + this.tuning.sway * (Math.sin(t * .13) + .5 * Math.sin(t * .31 + 1.7))
    }
    get target() {
        const {
            width: t,
            height: s,
            animal: i
        } = this, n = (this.base / i.scale / ye) ** 2;
        return this.count ?? R(Math.round(t * s / (i.area * n) * this.tuning.density), 1, i.max ?? 200)
    }
    depthOf(t) {
        const s = this.tuning;
        return s.farthest + (1 - s.farthest) * Math.pow(t, s.farBias)
    }
    cruise(t) {
        return this.animal.speed * (.55 + .45 * t.depth) * this.tuning.speed
    }
    startle(t, s) {
        if (this.animal.tap) {
            this.animal.tap(t, s, this);
            return
        }
        this.events.push({
            x: t,
            y: s,
            radius: 6,
            amount: 1.4
        });
        for (const i of this.creatures) {
            const n = i.x - t,
                a = i.y - s,
                o = Math.hypot(n, a) || 1;
            if (o > Gt) continue;
            const h = 1 - o / Gt;
            if (this.animal.startle) this.animal.startle(i, n / o, a / o, h, this);
            else {
                const r = h * 420 * i.depth;
                i.vx += n / o * r, i.vy += a / o * r, i.startledUntil = this.time + $(.6, 1.2)
            }
        }
    }
    step(t) {
        var s, i;
        this.time += t, this.populate(!1);
        for (const n of this.creatures) n.depth = this.depthOf(n.roll), n.span = this.base * n.depth * this.tuning.size;
        (i = (s = this.animal).prepare) == null || i.call(s, this, t);
        for (const n of this.creatures) this.animal.update(n, this, t)
    }
    populate(t) {
        var i, n;
        const s = this.target;
        for (; this.creatures.length > s;) {
            const [a] = this.creatures.splice(Math.floor(Math.random() * this.creatures.length), 1);
            a.gone = !0
        }
        for (; this.creatures.length < s;) {
            const a = this.spawn();
            (t || Math.random() < .5) && (a.x = $(0, this.width), a.y = $(0, this.height), (n = (i = this.animal).enter) == null || n.call(i, a, this)), this.insert(a)
        }
    }
    insert(t) {
        const s = this.creatures.findIndex(i => i.roll > t.roll);
        this.creatures.splice(s < 0 ? this.creatures.length : s, 0, t)
    }
    spawn() {
        const t = {
            id: this.nextId++,
            roll: Math.random(),
            depth: 1,
            span: 0,
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            heading: 0,
            bias: 0,
            startledUntil: 0,
            gone: !1
        };
        t.depth = this.depthOf(t.roll), t.span = this.base * t.depth * this.tuning.size;
        const s = this.animal.create(t, this);
        return this.reenter(s), s
    }
    reenter(t) {
        var c, g;
        const {
            width: s,
            height: i,
            course: n
        } = this, a = t.span * .6, o = Math.cos(n), h = Math.sin(n), r = i * Math.abs(o), l = s * Math.abs(h);
        Math.random() * (r + l) < r ? (t.x = o >= 0 ? -a : s + a, t.y = $(0, i)) : (t.x = $(0, s), t.y = h <= 0 ? i + a : -a);
        const p = this.cruise(t);
        t.heading = n, t.vx = o * p, t.vy = h * p, t.bias = $(-1, 1), (g = (c = this.animal).enter) == null || g.call(c, t, this)
    }
    passed(t, s = t.span) {
        const {
            width: i,
            height: n,
            course: a
        } = this, o = Math.cos(a), h = Math.sin(a), r = o > .05 && t.x > i + s || o < -.05 && t.x < -s || h < -.05 && t.y < -s || h > .05 && t.y > n + s, l = t.x < -3 * s || t.x > i + 3 * s || t.y < -3 * s || t.y > n + 3 * s;
        return r || l
    }
    begin() {
        return this.acc.x = 0, this.acc.y = 0, this.acc
    }
    steer(t, s, i, n) {
        this.acc.x += (Math.cos(s) * i - t.vx) * n, this.acc.y += (Math.sin(s) * i - t.vy) * n
    }
    separate(t, s = this.tuning.separation, i = .42) {
        if (!(s <= 0))
            for (const n of this.creatures) {
                if (n === t || Math.abs(n.depth - t.depth) > .18) continue;
                const a = t.x - n.x,
                    o = t.y - n.y,
                    h = Math.hypot(a, o),
                    r = (t.span + n.span) * i;
                if (h < r && h > .001) {
                    const l = (1 - h / r) * s;
                    this.acc.x += a / h * l, this.acc.y += o / h * l
                }
            }
    }
    move(t, s, i) {
        t.vx += this.acc.x * s, t.vy += this.acc.y * s;
        let n = Math.hypot(t.vx, t.vy);
        const a = i + (this.time < t.startledUntil ? 300 : 0);
        return n > a && (t.vx *= a / n, t.vy *= a / n, n = a), t.x += t.vx * s, t.y += t.vy * s, n
    }
    face(t, s, i = 7, n = Math.atan2(t.vy, t.vx)) {
        const a = i * s;
        t.heading += R(ct(t.heading, n), -a, a)
    }
}
const Dt = 0,
    lt = 1,
    fe = 2,
    rt = 3,
    dt = 4,
    we = 5,
    xe = 6,
    bt = 7;

function F(e, t, s, i, n = Dt, a = null) {
    return e.r = t, e.g = s, e.b = i, e.kind = n, e.glyphs = a, !0
}
const N = 14,
    ve = {
        ...Ht,
        fog: .64,
        density: 1.6,
        speed: 1.6,
        spread: 0,
        sway: 0,
        farthest: .33,
        farBias: 1.3,
        grip: 2.65,
        separation: 780,
        trail: 4,
        trailFade: .4,
        shimmer: .35,
        sparkle: .08,
        meander: .4,
        foodRange: 200,
        tailBeat: 1
    },
    be = [244, 240, 230],
    kt = [222, 66, 40],
    Ut = [34, 34, 40],
    Se = [238, 182, 64],
    Ot = [236, 124, 44],
    Ae = [236, 226, 214],
    le = ["kohaku", "sanke", "showa", "ogon", "chagoi"];

function Kt(e) {
    return e < .12 ? .1 * Math.pow(Math.sin(e / .12 * Math.PI / 2), .6) : e < .35 ? .1 + .016 * Math.sin((e - .12) / .23 * (Math.PI / 2)) : e < .82 ? .116 - .088 * tt(.35, .82, e) : .028 + (e - .82) / .18 * .1
}

function Wt(e, t, s) {
    return Math.sin(e * 11 + s) * Math.cos(t * 22 + s * 1.3) + .6 * Math.sin(e * 23 + t * 15 + s * 2.1) + .35 * Math.sin(e * 5 - s * .7)
}
const de = 14,
    Ie = [232, 178, 104],
    Ee = [14, 12, 16],
    Fe = [255, 252, 246],
    qt = new WeakMap,
    St = e => {
        let t = qt.get(e);
        return t || qt.set(e, t = []), t
    };
let ue = 0;

function Le(e, t, s) {
    let i = null,
        n = s;
    for (const a of St(t)) {
        const o = Math.hypot(a.x - e.x, a.y - e.y);
        o < n && (n = o, i = a)
    }
    return ue = i ? 1 - n / s : 0, i
}
const Te = {
    key: "koi",
    label: "Koi",
    swatch: [244, 196, 44],
    defaults: ve,
    controls: [
        ["Swimming", [{
            key: "meander",
            label: "Meander",
            min: 0,
            max: 3,
            step: .05,
            hint: "How much they weave in lazy S-curves."
        }, {
            key: "tailBeat",
            label: "Tail beat",
            min: .2,
            max: 3,
            step: .05,
            hint: "How fast and wide the tail swishes."
        }]],
        ["Feeding", [{
            key: "foodRange",
            label: "Food range",
            min: 0,
            max: 500,
            step: 10,
            hint: "How close a koi has to be to notice food you drop. The closer it is, the harder it turns and the faster it swims over."
        }]]
    ],
    area: 75e3,
    scale: 1.15,
    speed: 50,
    trail: {
        light: [90, 140, 190],
        dark: [110, 170, 220]
    },
    create: e => ({
        ...e,
        nodes: new Float32Array(N * 2),
        phase: $(0, ot),
        variety: Math.floor(Z(e.id, 7, 3) * le.length)
    }),
    enter(e) {
        const t = e.span / (N - 1),
            s = Math.cos(e.heading),
            i = Math.sin(e.heading);
        for (let n = 0; n < N; n++) e.nodes[n * 2] = e.x - s * t * n, e.nodes[n * 2 + 1] = e.y - i * t * n
    },
    prepare(e, t) {
        const s = St(e);
        for (const n of s) n.vx *= Math.exp(-t * .8), n.vy *= Math.exp(-t * .8), n.x += n.vx * t, n.y += n.vy * t;
        const i = e.time;
        for (let n = s.length - 1; n >= 0; n--) i - s[n].born > de && s.splice(n, 1)
    },
    tap(e, t, s) {
        const i = St(s),
            n = 7 + Math.floor(Math.random() * 5);
        for (let a = 0; a < n; a++) {
            const o = $(0, ot),
                h = 70 * Math.sqrt(Math.random()),
                r = {
                    x: e + Math.cos(o) * h,
                    y: t + Math.sin(o) * h,
                    vx: Math.cos(o) * $(4, 14),
                    vy: Math.sin(o) * $(4, 14),
                    born: s.time
                };
            i.push(r), s.events.push({
                x: r.x,
                y: r.y,
                radius: 1,
                amount: .5
            })
        }
        i.length > 60 && i.splice(0, i.length - 60)
    },
    update(e, t, s) {
        const i = t.tuning,
            n = t.time,
            a = Le(e, t, i.foodRange),
            o = a ? .25 + .75 * ue : 0;
        let h = a ? Math.atan2(a.y - e.y, a.x - e.x) : t.heading + e.bias * i.spread + i.meander * .6 * Math.sin(n * .35 + e.id * 1.7);
        const r = t.begin();
        if (t.separate(e, i.separation, .5), r.x || r.y) {
            const d = t.cruise(e);
            h = Math.atan2(Math.sin(h) * d + r.y * .3, Math.cos(h) * d + r.x * .3)
        }
        const l = ht(.9 * i.grip, 2.6, o) * s;
        e.heading += R(ct(e.heading, h), -l, l);
        const p = t.cruise(e) * ht(.85 + .25 * Math.sin(n * .5 + e.id), 1.8, o);
        e.vx = Math.cos(e.heading) * p, e.vy = Math.sin(e.heading) * p, e.x += e.vx * s, e.y += e.vy * s, e.phase += s * (2 + p / 25) * i.tailBeat;
        const c = e.nodes,
            g = e.span / (N - 1);
        c[0] = e.x, c[1] = e.y;
        let x = e.heading + Math.PI;
        for (let d = 1; d < N; d++) {
            let M = Math.atan2(c[d * 2 + 1] - c[d * 2 - 1], c[d * 2] - c[d * 2 - 2]);
            M = x + R(ct(x, M), -.22, .22), c[d * 2] = c[d * 2 - 2] + Math.cos(M) * g, c[d * 2 + 1] = c[d * 2 - 1] + Math.sin(M) * g, x = M
        }
        if (a && Math.hypot(a.x - e.x, a.y - e.y) < e.span * .1 + 6) {
            const d = St(t);
            d.splice(d.indexOf(a), 1), t.events.push({
                x: a.x,
                y: a.y,
                radius: 1,
                amount: .7
            })
        }
        t.passed(e, e.span * 1.3) && t.reenter(e)
    },
    drawAll(e, t) {
        Pe(e, t);
        for (const s of e.creatures) ke(s, t, e)
    }
};

function Pe(e, t) {
    const s = e.time;
    for (const i of St(e)) {
        const n = (s - i.born) / de;
        t.dot(i.x, i.y, n < .7 ? "o" : ".", Ie, 1, Math.min(.9, Math.max(0, n - .5) * 1.6))
    }
}

function ke(e, t, s) {
    const i = s.tuning,
        n = e.span,
        a = e.nodes,
        o = t.ink,
        h = le[e.variety],
        r = e.id * 1.37,
        l = t.theme === "light" ? [222, 217, 206] : be,
        p = t.theme === "light" ? [206, 196, 182] : Ae,
        c = new Float32Array(N * 2),
        g = new Float32Array(N);
    for (let f = 0; f < N; f++) {
        const u = f / (N - 1),
            y = Math.max(0, f - 1),
            A = Math.min(N - 1, f + 1);
        let b = a[y * 2] - a[A * 2],
            w = a[y * 2 + 1] - a[A * 2 + 1];
        const I = Math.hypot(b, w) || 1;
        b /= I, w /= I;
        const G = n * .06 * Math.pow(u, 1.6) * Math.sin(e.phase - u * 4.5) * Math.min(1.5, i.tailBeat);
        c[f * 2] = a[f * 2] - w * G, c[f * 2 + 1] = a[f * 2 + 1] + b * G, f > 0 && (g[f] = g[f - 1] + Math.hypot(c[f * 2] - c[f * 2 - 2], c[f * 2 + 1] - c[f * 2 - 1]))
    }
    const x = g[N - 1] || 1,
        d = N / 2 | 0,
        M = {
            x: c[d * 2],
            y: c[d * 2 + 1],
            heading: e.heading,
            span: n,
            depth: e.depth,
            id: e.id
        },
        v = .8 + .2 * Math.sin(e.phase * .7);
    t.shape(M, .72, (f, u, y, A) => {
        let b = 1 / 0,
            w = 0,
            I = 0,
            G = 0;
        for (let B = 0; B < N - 1; B++) {
            const L = c[B * 2],
                T = c[B * 2 + 1],
                E = c[B * 2 + 2] - L,
                P = c[B * 2 + 3] - T,
                D = E * E + P * P || 1,
                st = ((y - L) * E + (A - T) * P) / D,
                nt = R(st, 0, 1),
                Q = Math.sqrt(D);
            if (B === N - 2 && st > 1) {
                const X = Math.abs(E * (A - T) - P * (y - L)) / Q;
                X * X < b && (b = X * X, w = 1, G = (st - 1) * Q / n, I = X / n * (E * (A - T) - P * (y - L) >= 0 ? 1 : -1));
                continue
            }
            const k = (y - L - E * nt) ** 2 + (A - T - P * nt) ** 2;
            k < b && (b = k, w = (g[B] + nt * Q) / x, I = Math.sqrt(k) / n * (E * (A - T) - P * (y - L) >= 0 ? 1 : -1), G = 0)
        }
        const C = Math.abs(I),
            O = Kt(w);
        if (o.au = w, o.av = I, G > 0) return !1;
        const _ = w > .17 && w < .34 && C < O + .1 * v * Math.sin((w - .17) / .17 * Math.PI),
            Y = w > .48 && w < .6 && C < O + .05 * Math.sin((w - .48) / .12 * Math.PI);
        if (C > O) return (_ || Y) && F(o, ...p, dt, "-=");
        if (w > .82) return w > .93 && C < (w - .93) / .07 * .06 ? !1 : F(o, ...p, dt, w > .9 ? "/\\" : "=");
        const U = Wt(w, I, r) > .25,
            K = C / O;
        switch (h) {
            case "kohaku":
                return U && w < .8 ? F(o, ...kt) : F(o, ...l);
            case "sanke":
                return Z(Math.round(w * 30), Math.round(I * 60), e.id) > .9 && w > .15 ? F(o, ...Ut, lt) : U && w < .8 ? F(o, ...kt) : F(o, ...l);
            case "showa":
                return Wt(w, I, r + 4) > .55 ? F(o, ...l) : U ? F(o, ...kt) : F(o, ...Ut, lt, "%#");
            case "ogon":
                return F(o, ...Se, rt);
            default:
                return F(o, Ot[0] * (1 - .15 * K), Ot[1] * (1 - .15 * K), Ot[2], rt)
        }
    });
    const S = Kt(.09) * .55 * n;
    if (2 * S >= t.cw) {
        const f = .09 * x;
        let u = 0;
        for (; u < N - 2 && g[u + 1] < f;) u++;
        const y = g[u + 1] - g[u] || 1,
            A = (f - g[u]) / y,
            b = (c[u * 2 + 2] - c[u * 2]) / y,
            w = (c[u * 2 + 3] - c[u * 2 + 1]) / y,
            I = c[u * 2] + b * A * y,
            G = c[u * 2 + 1] + w * A * y;
        for (const C of [-1, 1]) t.spot(I - w * S * C, G + b * S * C, "●", Fe, Ee, e.depth)
    }
    t.shed(c[(N - 2) * 2], c[(N - 2) * 2 + 1], .02 * e.depth)
}
const At = {
    t: 0
};

function Oe(e, t, s, i, n, a) {
    const o = n - s,
        h = a - i,
        r = R(((e - s) * o + (t - i) * h) / (o * o + h * h || 1), 0, 1);
    return At.t = r, Math.hypot(e - s - o * r, t - i - h * r)
}

function Xt(e, t, s, i, n) {
    const a = e / s,
        o = t / s,
        h = Math.floor(a),
        r = Math.floor(o),
        l = .25 + .5 * Z(h, r, n),
        p = .25 + .5 * Z(h, r, n + 11),
        c = i / s * (.6 + .6 * Z(h, r, n + 23));
    return (a - h - l) ** 2 + (o - r - p) ** 2 < c * c
}
const Re = {
        ...Ht,
        fog: 0,
        size: 1.2,
        density: 1.3,
        sway: 0,
        spread: 0,
        farthest: .35,
        farBias: 1.4,
        separation: 450,
        trail: 3.45,
        trailFade: .4,
        shimmer: .15,
        sparkle: .05,
        hop: 1,
        leap: .45,
        height: 1
    },
    Ft = [104, 184, 76],
    Ce = [92, 164, 66],
    _e = [30, 70, 30],
    De = [190, 222, 130],
    Ne = [206, 226, 150],
    Be = [36, 80, 32],
    He = [240, 240, 228],
    $e = [16, 16, 12],
    ze = [20, 30, 16],
    Vt = [120, 190, 90],
    Ge = [
        [-.16, .11],
        [0, .22],
        [-.19, .25],
        [-.04, .31]
    ],
    Ye = [
        [-.17, .09],
        [-.38, .15],
        [-.56, .13],
        [-.68, .15]
    ],
    Ue = [.056, .04, .026],
    jt = [
        [.06, .1],
        [.09, .19],
        [.18, .2]
    ],
    Zt = [
        [.06, .1],
        [.02, .16],
        [-.06, .15]
    ],
    Ke = [
        [.08, .11],
        [.16, .19],
        [.27, .19]
    ],
    We = [.028, .022],
    Jt = [.18, .1],
    Rt = (e, t, s) => e.map(([i, n], a) => [ht(i, t[a][0], s), ht(n, t[a][1], s)]);

function qe(e, t) {
    const s = .155 * Math.sqrt(Math.max(0, 1 - ((e + .1) / .18) ** 2));
    let i = .15 * t * Math.sqrt(Math.max(0, 1 - ((e - .12) / .18) ** 2));
    return e > .18 && (i *= 1 - .5 * ((e - .18) / .12) ** 2), Math.max(s, i)
}

function Qt(e, t, s, i) {
    for (let n = 0; n < e.length - 1; n++) {
        const [a, o] = e[n], [h, r] = e[n + 1];
        if (Oe(s, i, a, o, h, r) <= t[n] * (1 - .25 * At.t)) return At.t = (n + At.t) / (e.length - 1), !0
    }
    return !1
}
const ft = {
        x: 0,
        y: 0
    },
    te = .35,
    Xe = [1, .8, 1.2, .65, 1.35],
    Ve = {
        key: "frogs",
        label: "Frog",
        swatch: [104, 184, 76],
        defaults: Re,
        hide: ["grip"],
        controls: [
            ["Leaping", [{
                key: "hop",
                label: "How often",
                min: .2,
                max: 4,
                step: .05,
                hint: "How often they leap."
            }, {
                key: "leap",
                label: "Leap length",
                min: .3,
                max: 2.5,
                step: .05,
                hint: "How far each leap goes."
            }, {
                key: "height",
                label: "Leap height",
                min: 0,
                max: 2.5,
                step: .05,
                hint: "How high each leap arcs: they draw bigger at the top and the shadow slides further away."
            }]]
        ],
        area: 75e3,
        scale: .95,
        speed: 80,
        trail: {
            light: [80, 150, 170],
            dark: [110, 200, 220]
        },
        create: e => ({
            ...e,
            leaping: !1,
            until: 0,
            aim: 0,
            s: 0,
            dur: .5,
            fromX: 0,
            fromY: 0,
            toX: 0,
            toY: 0
        }),
        enter(e, t) {
            e.leaping = !1, e.s = 0, e.vx = 0, e.vy = 0, e.aim = t.heading + e.bias * t.tuning.spread, e.heading = e.aim, e.until = t.time + $(0, 1.5)
        },
        update(e, t, s) {
            const i = t.tuning,
                n = t.time;
            if (!e.leaping) {
                e.vx = 0, e.vy = 0, t.face(e, s, 2.5, e.aim), n >= e.until && ee(e, t, e.aim, 1);
                return
            }
            if (e.s += s / e.dur, e.s >= 1) {
                e.leaping = !1, e.x = e.toX, e.y = e.toY, e.vx = 0, e.vy = 0, e.until = n + $(.5, 2.2) / (i.hop * i.speed), e.aim = t.heading + (e.bias + $(-.7, .7)) * i.spread, t.events.push({
                    x: e.x,
                    y: e.y,
                    radius: 2,
                    amount: .7 * e.depth * i.trail
                }), t.passed(e) && t.reenter(e);
                return
            }
            e.x = ht(e.fromX, e.toX, e.s), e.y = ht(e.fromY, e.toY, e.s)
        },
        startle(e, t, s, i, n) {
            e.leaping || (ee(e, n, Math.atan2(s, t), 1 + i, !1), e.startledUntil = n.time + e.dur)
        },
        draw: (e, t, s) => je(e, t, s)
    };

function ee(e, t, s, i, n = !0) {
    const a = t.tuning;
    n && (s = t.heading + R(ct(t.heading, s), -te, te));
    const o = Math.cos(s),
        h = Math.sin(s),
        r = e.span * $(2.4, 3.6) * a.leap * a.speed * i;
    let l = r;
    if (n && a.separation > 0) {
        let p = -1;
        for (const c of Xe) {
            const g = e.x + o * r * c,
                x = e.y + h * r * c;
            let d = 1 / 0;
            for (const M of t.creatures) {
                if (M === e || Math.abs(M.depth - e.depth) > .2) continue;
                const v = M.leaping ? M.toX : M.x,
                    S = M.leaping ? M.toY : M.y;
                d = Math.min(d, Math.hypot(g - v, x - S) / (e.span + M.span))
            }
            if (d > p && (p = d, l = r * c), d >= .6 * (a.separation / 300)) break
        }
    }
    e.leaping = !0, e.s = 0, e.dur = $(.42, .55) * Math.sqrt(a.leap) * (i > 1 ? .8 : 1), e.heading = s, e.fromX = e.x, e.fromY = e.y, e.toX = e.x + o * l, e.toY = e.y + h * l, e.vx = (e.toX - e.fromX) / e.dur, e.vy = (e.toY - e.fromY) / e.dur
}

function je(e, t, s) {
    const i = s.tuning,
        n = e.leaping ? e.s : 0,
        a = 4 * n * (1 - n) * i.height,
        o = e.span * (1 + .35 * a),
        h = {
            x: e.x,
            y: e.y,
            heading: e.heading,
            span: o,
            depth: e.depth,
            id: e.id
        },
        r = t.ink,
        l = e.leaping ? tt(0, .16, n) * (1 - tt(.72, 1, n)) : 0,
        p = Rt(Ge, Ye, l),
        c = e.leaping ? n < .6 ? Rt(jt, Zt, tt(0, .2, n)) : Rt(Zt, Ke, tt(.6, .95, n)) : jt,
        g = e.leaping ? 1 : 1 + .045 * Math.sin(t.t * 6 + e.id),
        x = !e.leaping && zt(t.t * .21 + e.id * .37) < .035;
    for (const d of [-1, 1]) {
        const M = (v, S, f, u, y) => {
            const A = Math.atan2(S[1] - v[1], S[0] - v[0]);
            for (let b = 0; b < f; b++) {
                const w = A + (b / (f - 1) - .5) * y;
                t.lineBody(h, S[0], S[1] * d, S[0] + Math.cos(w) * u, (S[1] + Math.sin(w) * u) * d, Vt)
            }
        };
        M(p[2], p[3], 4, .075, 1.2), M(c[1], c[2], 3, .045, 1.1)
    }
    t.shape(h, .9, (d, M) => {
        const v = Math.abs(M),
            S = qe(d, g);
        if (v <= S && d > -.29 && d < .3) {
            if (Math.abs(v - .11) < .012 && d > -.22 && d < .14) return F(r, ...Ne, bt);
            if (d < .1) {
                if (Xt(d, M, .085, .024, e.id)) return F(r, ..._e, lt);
                if (Xt(d, M, .085, .036, e.id)) return F(r, ...De, bt)
            }
            const I = .9 + .2 * (1 - v / Math.max(S, .001));
            return F(r, Ft[0] * I, Ft[1] * I, Ft[2] * I, bt)
        }
        const [f, u] = p[3], [y, A] = p[2], b = Math.atan2(u - A, f - y), w = Math.atan2(v - u, d - f) - b;
        return Math.hypot(d - f, v - u) < .06 && Math.abs(Math.atan2(Math.sin(w), Math.cos(w))) < .5 ? F(r, ...Vt, dt, ".") : Qt(p, Ue, d, v) || Qt(c, We, d, v) ? zt(At.t * 4.5) < .3 ? F(r, ...Be, lt) : F(r, ...Ce, bt) : !1
    }, {
        light: 1 + .15 * a
    });
    for (const d of [-1, 1]) t.toWorld(h, Jt[0], Jt[1] * d, ft), x ? t.spot(ft.x, ft.y, "-", ze, Ft, e.depth) : t.spot(ft.x, ft.y, "●", $e, He, e.depth)
}
const H = 16,
    Ze = {
        ...Ht,
        fog: 0,
        density: .5,
        speed: 1.2,
        spread: .8,
        sway: .5,
        farthest: 1,
        farBias: 1,
        grip: 1.4,
        separation: 2500,
        trail: 5,
        trailFade: .5,
        shimmer: .3,
        sparkle: .05,
        meander: 1.2,
        tailBeat: .7
    },
    Je = [45, 75, 102],
    Qe = [235, 240, 246],
    ts = [250, 250, 255],
    se = [70, 110, 145];

function es(e) {
    return e < .15 ? .16 * Math.pow(Math.sin(e / .15 * Math.PI / 2), .5) : e < .4 ? .16 - .02 * tt(.15, .4, e) : e < .85 ? .14 - .11 * tt(.4, .85, e) : .03 + (e - .85) / .15 * .14
}

function ss(e, t, s) {
    const i = Math.sin(e * 45 + s * 1.3),
        n = Math.cos(t * 60 + s * 2.1);
    return i * n > .65
}
const ns = {
    key: "whaleShark",
    label: "Whale Shark",
    swatch: [40, 110, 160],
    defaults: Ze,
    controls: [
        ["Swimming", [{
            key: "meander",
            label: "Meander",
            min: 0,
            max: 3,
            step: .05,
            hint: "How much they weave in majestic curves."
        }, {
            key: "tailBeat",
            label: "Tail beat",
            min: .5,
            max: 1,
            step: .05,
            hint: "How fast and wide the tail swishes."
        }]]
    ],
    area: 6e5,
    scale: 2,
    speed: 30,
    trail: {
        light: [70, 120, 170],
        dark: [90, 150, 200]
    },
    create: e => ({
        ...e,
        depth: 1,
        nodes: new Float32Array(H * 2),
        phase: $(0, ot)
    }),
    enter(e) {
        const t = e.span / (H - 1),
            s = Math.cos(e.heading),
            i = Math.sin(e.heading);
        for (let n = 0; n < H; n++) e.nodes[n * 2] = e.x - s * t * n, e.nodes[n * 2 + 1] = e.y - i * t * n
    },
    prepare() {},
    tap() {},
    update(e, t, s) {
        const i = t.tuning,
            n = t.time;
        let a = t.heading + e.bias * (i.spread + .5 * Math.sin(n * .15 + e.id)) + i.meander * 1.2 * Math.sin(n * .2 + e.id * 1.3);
        const o = t.begin();
        if (t.separate(e, i.separation, .6), o.x || o.y) {
            const g = t.cruise(e);
            a = Math.atan2(Math.sin(a) * g + o.y * .5, Math.cos(a) * g + o.x * .5)
        }
        const h = i.grip * s;
        e.heading += R(ct(e.heading, a), -h, h);
        const r = t.cruise(e) * (.8 + .3 * Math.sin(n * .3 + e.id));
        e.vx = Math.cos(e.heading) * r, e.vy = Math.sin(e.heading) * r, e.x += e.vx * s, e.y += e.vy * s, e.phase += s * (1.2 + r / 30) * i.tailBeat;
        const l = e.nodes,
            p = e.span / (H - 1);
        l[0] = e.x, l[1] = e.y;
        let c = e.heading + Math.PI;
        for (let g = 1; g < H; g++) {
            let x = Math.atan2(l[g * 2 + 1] - l[g * 2 - 1], l[g * 2] - l[g * 2 - 2]);
            x = c + R(ct(c, x), -.18, .18), l[g * 2] = l[g * 2 - 2] + Math.cos(x) * p, l[g * 2 + 1] = l[g * 2 - 1] + Math.sin(x) * p, c = x
        }
        t.passed(e, e.span * 1.3) && t.reenter(e)
    },
    drawAll(e, t) {
        for (const s of e.creatures) is(s, t, e)
    }
};

function is(e, t, s) {
    const i = s.tuning,
        n = e.span,
        a = e.nodes,
        o = t.ink,
        h = e.id * 2.17,
        r = new Float32Array(H * 2),
        l = new Float32Array(H);
    for (let d = 0; d < H; d++) {
        const M = d / (H - 1),
            v = Math.max(0, d - 1),
            S = Math.min(H - 1, d + 1);
        let f = a[v * 2] - a[S * 2],
            u = a[v * 2 + 1] - a[S * 2 + 1];
        const y = Math.hypot(f, u) || 1;
        f /= y, u /= y;
        const A = n * .08 * Math.pow(M, 1.5) * Math.sin(e.phase - M * 4) * Math.min(1.4, i.tailBeat);
        r[d * 2] = a[d * 2] - u * A, r[d * 2 + 1] = a[d * 2 + 1] + f * A, d > 0 && (l[d] = l[d - 1] + Math.hypot(r[d * 2] - r[d * 2 - 2], r[d * 2 + 1] - r[d * 2 - 1]))
    }
    const p = l[H - 1] || 1,
        c = H / 2 | 0,
        g = {
            x: r[c * 2],
            y: r[c * 2 + 1],
            heading: e.heading,
            span: n,
            depth: e.depth,
            id: e.id
        },
        x = .8 + .2 * Math.sin(e.phase * .6);
    t.shape(g, .75, (d, M, v, S) => {
        let f = 1 / 0,
            u = 0,
            y = 0,
            A = 0;
        for (let O = 0; O < H - 1; O++) {
            const _ = r[O * 2],
                Y = r[O * 2 + 1],
                U = r[O * 2 + 2] - _,
                K = r[O * 2 + 3] - Y,
                B = U * U + K * K || 1,
                L = ((v - _) * U + (S - Y) * K) / B,
                T = R(L, 0, 1),
                E = Math.sqrt(B);
            if (O === H - 2 && L > 1) {
                const D = Math.abs(U * (S - Y) - K * (v - _)) / E;
                D * D < f && (f = D * D, u = 1, A = (L - 1) * E / n, y = D / n * (U * (S - Y) - K * (v - _) >= 0 ? 1 : -1));
                continue
            }
            const P = (v - _ - U * T) ** 2 + (S - Y - K * T) ** 2;
            P < f && (f = P, u = (l[O] + T * E) / p, y = Math.sqrt(P) / n * (U * (S - Y) - K * (v - _) >= 0 ? 1 : -1), A = 0)
        }
        const b = Math.abs(y),
            w = es(u);
        if (o.au = u, o.av = y, A > 0) return !1;
        const I = u > .15 && u < .32 && b < w + .18 * x * Math.sin((u - .15) / .17 * Math.PI),
            G = u > .3 && u < .45 && y > 0 && y < w + .12 * Math.sin((u - .3) / .15 * Math.PI);
        return b > w ? (I || G) && F(o, ...se, dt, "-=") : u > .85 ? u > .92 && b < (u - .92) / .08 * .08 ? !1 : F(o, ...se, dt, u > .9 ? "/\\" : "=") : y < -w * .6 ? F(o, ...Qe) : ss(u, y, h) ? F(o, ...ts, rt) : F(o, ...Je, lt)
    }), t.shed(r[(H - 2) * 2], r[(H - 2) * 2 + 1], .03 * e.depth)
}
const et = {
        koi: Te,
        frogs: Ve,
        whaleShark: ns
    },
    as = Object.keys(et),
    wt = 6,
    ne = {
        light: {
            background: [246, 243, 236],
            grid: [30, 34, 60, .07],
            trailAlpha: .7,
            ink: [42, 42, 59]
        },
        dark: {
            background: [6, 7, 12],
            grid: [255, 255, 255, .055],
            trailAlpha: .85,
            ink: [150, 160, 200]
        }
    },
    ie = ".:;+=*%#",
    os = "#%@",
    rs = "o*",
    hs = "8#@",
    cs = ".:+*",
    ls = ":;",
    ds = ".',`",
    at = [
        [255, 255, 255],
        [228, 246, 255],
        [200, 244, 255]
    ],
    us = 0,
    J = 1,
    Lt = 2,
    Ct = [.25, .3, .75, .3, .25, .72, .75, .72];

function ae(e) {
    const t = Math.cos(e * Math.PI / 180),
        s = Math.sin(e * Math.PI / 180);
    return [.213 + t * .787 - s * .213, .715 - t * .715 - s * .715, .072 - t * .072 + s * .928, .213 - t * .213 + s * .143, .715 + t * .285 + s * .14, .072 - t * .072 - s * .283, .213 - t * .213 - s * .787, .715 - t * .715 + s * .715, .072 + t * .928 + s * .072]
}

function ps(e, t, s, i, n, a, o = "rgba(30,34,60,0.07)") {
    e.setTransform(1, 0, 0, 1, 0, 0), e.strokeStyle = o, e.lineWidth = 1, e.beginPath();
    for (let h = 0; h <= Math.ceil(t / i); h++) {
        const r = Math.round(h * i * a) + .5;
        e.moveTo(r, 0), e.lineTo(r, s * a)
    }
    for (let h = 0; h <= Math.ceil(s / n); h++) {
        const r = Math.round(h * n * a) + .5;
        e.moveTo(0, r), e.lineTo(t * a, r)
    }
    e.stroke()
}
const _t = (e, t, s) => `rgb(${R(Math.round(e), 0, 255)},${R(Math.round(t), 0, 255)},${R(Math.round(s), 0, 255)})`,
    xt = (e, t, s) => R(Math.round(e), 0, 255) << 16 | R(Math.round(t), 0, 255) << 8 | R(Math.round(s), 0, 255);

function gs(e) {
    let t = e % Math.PI;
    return t < 0 && (t += Math.PI), t < Math.PI / 8 || t >= 7 * Math.PI / 8 ? "-" : t < 3 * Math.PI / 8 ? "\\" : t < 5 * Math.PI / 8 ? "|" : "/"
}
class ms {
    constructor(t) {
        m(this, "ink", {
            r: 0,
            g: 0,
            b: 0,
            kind: 0,
            glyphs: null,
            au: 0,
            av: 0
        });
        m(this, "t", 0);
        m(this, "theme", "light");
        m(this, "a", {
            x: 0,
            y: 0
        });
        m(this, "b", {
            x: 0,
            y: 0
        });
        this.r = t
    }
    get cw() {
        return this.r.cw
    }
    get ch() {
        return this.r.ch
    }
    get cols() {
        return this.r.cols
    }
    get rows() {
        return this.r.rows
    }
    get contrast() {
        return this.r.palette.ink
    }
    toWorld(t, s, i, n) {
        const a = Math.cos(t.heading),
            o = Math.sin(t.heading);
        return n.x = t.x + (s * a - i * o) * t.span, n.y = t.y + (s * o + i * a) * t.span, n
    }
    fogFor(t) {
        return (1 - t) * this.r.tuning.fog
    }
    shape(t, s, i, n = {}) {
        this.r.shape(t, s, i, n)
    }
    line(t, s, i, n, a, o, h, r = this.fogFor(o)) {
        this.r.line(t, s, i, n, a, r, h)
    }
    lineBody(t, s, i, n, a, o, h) {
        const r = this.toWorld(t, s, i, this.a),
            l = this.toWorld(t, n, a, this.b);
        this.r.line(r.x, r.y, l.x, l.y, o, this.fogFor(t.depth), h)
    }
    dot(t, s, i, n, a, o = this.fogFor(a)) {
        this.r.dot(t, s, i, n, o)
    }
    spot(t, s, i, n, a, o) {
        this.r.spot(t, s, i, n, a, this.fogFor(o))
    }
    shed(t, s, i) {
        this.r.shed(t, s, i)
    }
    cellIndex(t, s) {
        return this.r.cellIndex(t, s)
    }
}
class Ms {
    constructor(t, s) {
        m(this, "cw", 12);
        m(this, "ch", 18);
        m(this, "cols", 0);
        m(this, "rows", 0);
        m(this, "palette", ne.light);
        m(this, "pen", new ms(this));
        m(this, "ctx");
        m(this, "bg");
        m(this, "dpr", 1);
        m(this, "width", 0);
        m(this, "height", 0);
        m(this, "fontFamily", "ui-monospace, Menlo, monospace");
        m(this, "theme", "light");
        m(this, "animal", null);
        m(this, "energy", new Float32Array(0));
        m(this, "energyTmp", new Float32Array(0));
        m(this, "trailStyles", []);
        m(this, "hue", ae(0));
        m(this, "hueOn", !1);
        m(this, "cellFlag", new Uint8Array(0));
        m(this, "cellFill", new Uint32Array(0));
        m(this, "cellColor", new Uint32Array(0));
        m(this, "cellGlyph", new Uint16Array(0));
        this.canvas = t, this.tuning = s;
        const i = t.getContext("2d", {
            alpha: !1
        });
        if (!i) throw new Error("2D canvas unavailable");
        this.ctx = i, this.bg = document.createElement("canvas"), this.setTheme("light")
    }
    setFontFamily(t) {
        t && (this.fontFamily = t)
    }
    setTheme(t) {
        this.theme = t, this.pen.theme = t, this.palette = ne[t], this.restyle()
    }
    setAnimal(t, s) {
        this.animal = t, this.tuning = s, this.energy.fill(0), this.restyle()
    }
    restyle() {
        var o;
        const t = this.palette,
            s = ((o = this.animal) == null ? void 0 : o.trail[this.theme]) ?? t.ink;
        this.hue = ae(this.tuning.hueShift), this.hueOn = this.tuning.hueShift % 360 !== 0;
        const [i, n, a] = this.turn(s[0], s[1], s[2]);
        this.trailStyles = [];
        for (let h = 0; h < wt; h++) this.trailStyles.push(`rgba(${i},${n},${a},${(t.trailAlpha * (h + 1) / wt).toFixed(3)})`);
        this.paintBackground()
    }
    turn(t, s, i) {
        if (!this.hueOn) return [t, s, i];
        const n = this.hue;
        return [n[0] * t + n[1] * s + n[2] * i, n[3] * t + n[4] * s + n[5] * i, n[6] * t + n[7] * s + n[8] * i]
    }
    fade(t, s, i, n) {
        const [a, o, h] = this.palette.background;
        return xt(t + (a - t) * n, s + (o - s) * n, i + (h - i) * n)
    }
    resize(t, s, i) {
        const n = this.cols,
            a = this.rows;
        this.width = t, this.height = s, this.dpr = i, this.cw = R(Math.round(t / 124 / this.tuning.detail), 5, 24), this.ch = Math.round(this.cw * 1.45), this.cols = Math.ceil(t / this.cw), this.rows = Math.ceil(s / this.ch), this.canvas.width = Math.round(t * i), this.canvas.height = Math.round(s * i), this.bg.width = this.canvas.width, this.bg.height = this.canvas.height;
        const o = this.cols * this.rows;
        (this.cols !== n || this.rows !== a) && (this.energy = new Float32Array(o), this.energyTmp = new Float32Array(o), this.cellFlag = new Uint8Array(o), this.cellFill = new Uint32Array(o), this.cellColor = new Uint32Array(o), this.cellGlyph = new Uint16Array(o)), this.paintBackground()
    }
    paintBackground() {
        const t = this.bg.getContext("2d");
        if (!t) return;
        const {
            width: s,
            height: i,
            dpr: n,
            cw: a,
            ch: o
        } = this;
        t.setTransform(n, 0, 0, n, 0, 0), t.fillStyle = _t(...this.palette.background), t.fillRect(0, 0, s, i);
        const [h, r, l, p] = this.palette.grid;
        ps(t, s, i, a, o, n, `rgba(${h},${r},${l},${(p * this.tuning.grid).toFixed(3)})`)
    }
    render(t, s) {
        const {
            ctx: i,
            dpr: n,
            cols: a,
            ch: o
        } = this;
        if (a === 0) return;
        this.pen.t = t.time;
        for (const r of t.events) this.stamp(r.x, r.y, r.radius, r.amount);
        t.events.length = 0, this.diffuse(s), this.cellFlag.fill(us);
        const h = t.animal;
        if (h.drawAll) h.drawAll(t, this.pen);
        else if (h.draw)
            for (const r of t.creatures) h.draw(r, this.pen, t);
        i.setTransform(1, 0, 0, 1, 0, 0), i.drawImage(this.bg, 0, 0), i.setTransform(n, 0, 0, n, 0, 0), this.drawTrail(t.time), i.font = `600 ${Math.round(o * .74)}px ${this.fontFamily}`, i.textAlign = "center", i.textBaseline = "middle", this.drawCells()
    }
    cellIndex(t, s) {
        const i = Math.floor(t / this.cw),
            n = Math.floor(s / this.ch);
        return i < 0 || n < 0 || i >= this.cols || n >= this.rows ? -1 : n * this.cols + i
    }
    shed(t, s, i) {
        const n = this.cellIndex(t, s);
        n >= 0 && (this.energy[n] = Math.min(1.6, this.energy[n] + i * this.tuning.trail))
    }
    stamp(t, s, i, n) {
        const a = this.energy,
            o = Math.floor(t / this.cw),
            h = Math.floor(s / this.ch);
        for (let r = h - i; r <= h + i; r++)
            for (let l = o - i; l <= o + i; l++) {
                if (l < 0 || r < 0 || l >= this.cols || r >= this.rows) continue;
                const p = Math.hypot(l - o, (r - h) * 1.4);
                if (p > i + .5) continue;
                const c = r * this.cols + l;
                a[c] = Math.min(1.6, a[c] + n * (1 - p / (i + 1)))
            }
    }
    diffuse(t) {
        const {
            cols: s,
            rows: i,
            energy: n,
            energyTmp: a
        } = this, o = Math.exp(-t * this.tuning.trailFade);
        for (let h = 0; h < i; h++)
            for (let r = 0; r < s; r++) {
                const l = h * s + r,
                    p = r > 0 ? n[l - 1] : n[l],
                    c = r < s - 1 ? n[l + 1] : n[l],
                    g = h > 0 ? n[l - s] : n[l],
                    x = h < i - 1 ? n[l + s] : n[l];
                a[l] = (n[l] * 4 + p + c + g + x) * .125 * o
            }
        this.energy = a, this.energyTmp = n
    }
    drawTrail(t) {
        const {
            ctx: s,
            cols: i,
            cw: n,
            ch: a,
            energy: o,
            cellFlag: h
        } = this, r = Math.max(2, Math.round(n * .19));
        for (let l = 0; l < wt; l++) {
            s.fillStyle = this.trailStyles[l];
            for (let p = 0; p < o.length; p++) {
                const c = o[p];
                if (c < .12 || h[p] === J) continue;
                const g = p % i,
                    x = p / i | 0,
                    d = .75 + .25 * Math.sin(t * 5 + Z(g, x, 3) * 40);
                if (R(Math.floor(c * d * 4 * wt) - 1, 0, wt - 1) !== l) continue;
                const M = c > .6 ? r + 1 : r;
                s.fillRect(Math.round(g * n + n * .5 - M / 2), Math.round(x * a + a * .6 - M / 2), M, M)
            }
        }
    }
    probe(t, s, i, n, a, o) {
        const h = this.pen.ink,
            r = a - s.x,
            l = o - s.y,
            p = (r * i + l * n) / s.span,
            c = (l * i - r * n) / s.span;
        return h.glyphs = null, h.au = p, h.av = c, t(p, c, a, o)
    }
    shape(t, s, i, {
        light: n = 1,
        tilt: a = 0,
        fog: o = (1 - t.depth) * this.tuning.fog
    }) {
        const {
            cellFlag: h,
            cellFill: r,
            cellColor: l,
            cellGlyph: p,
            cw: c,
            ch: g,
            cols: x,
            rows: d
        } = this, M = this.pen.ink, v = this.pen.t, {
            shimmer: S,
            sparkle: f
        } = this.tuning, u = t.span, y = Math.cos(t.heading), A = Math.sin(t.heading), b = s * u, w = Math.max(0, Math.floor((t.x - b) / c)), I = Math.min(x - 1, Math.floor((t.x + b) / c)), G = Math.max(0, Math.floor((t.y - b) / g)), C = Math.min(d - 1, Math.floor((t.y + b) / g));
        for (let O = G; O <= C; O++)
            for (let _ = w; _ <= I; _++) {
                const Y = _ * c,
                    U = O * g,
                    K = this.probe(i, t, y, A, Y + c / 2, U + g / 2);
                let B = K ? 1 : 0,
                    L = M.r,
                    T = M.g,
                    E = M.b;
                const P = M.kind,
                    D = M.glyphs,
                    st = M.au,
                    nt = M.av;
                for (let q = 0; q < Ct.length; q += 2) this.probe(i, t, y, A, Y + Ct[q] * c, U + Ct[q + 1] * g) && (B === 0 && (L = M.r, T = M.g, E = M.b), B++);
                if (B === 0) continue;
                const Q = B / 5,
                    k = O * x + _,
                    X = K && Q >= .6;
                if (!X && h[k] === J) continue;
                [L, T, E] = this.turn(L, T, E);
                let It = n * (1 + (Z(_, O, Math.floor(v * 6)) - .5) * .06);
                X && P === rt && (It *= 1 - .4 * S + S * Math.sin(v * 2.2 + st * 9 + nt * 6 + a + t.heading * 2)), L *= It, T *= It, E *= It;
                const W = Z(Math.round(st * u / (c * .9)), Math.round(nt * u / (c * .9)), t.id) * 4294967295 >>> 0;
                if (!X) {
                    const q = Q >= .5 ? ls : ds;
                    h[k] = Lt, l[k] = this.fade(L, T, E, Math.min(1, o + .55 - .45 * Q)), p[k] = q.charCodeAt((W >>> 8) % q.length);
                    continue
                }
                if (P === we) {
                    if (h[k] === J) continue;
                    const q = (.3 * L + .59 * T + .11 * E) / 255,
                        it = D ?? cs;
                    h[k] = Lt, l[k] = this.fade(L, T, E, o), p[k] = it.charCodeAt(D ? (W >>> 8) % it.length : R(Math.floor(q * it.length), 0, it.length - 1));
                    continue
                }
                h[k] = J;
                const Tt = Z(W, Math.floor(v * 2.4 + W % 997 / 97), 7);
                let z, ut, pt, gt;
                if (P === dt) {
                    r[k] = this.fade(L, T, E, Math.min(1, .62 + o * .38)), z = D ?? ie, l[k] = this.fade(L, T, E, o), p[k] = z.charCodeAt((W >>> 8) % z.length), Tt < f && (l[k] = xt(...at[W % at.length]));
                    continue
                }
                if (P === bt) {
                    r[k] = this.fade(L * .58, T * .58, E * .58, o), z = D ?? ".:*", l[k] = Tt < f ? xt(...at[W % at.length]) : this.fade(Math.min(255, L * 1.05 + 50), Math.min(255, T * 1.05 + 50), Math.min(255, E * 1.05 + 50), o), p[k] = z.charCodeAt((W >>> 8) % z.length);
                    continue
                }
                const Et = this.fade(L, T, E, o);
                r[k] = Et;
                const mt = Et >>> 16,
                    Mt = Et >>> 8 & 255,
                    yt = Et & 255;
                P === xe ? (z = D ?? hs, [ut, pt, gt] = [mt * 1.6 + 44, Mt * 1.6 + 40, yt * 1.6 + 36]) : P === lt ? (z = D ?? os, [ut, pt, gt] = [mt * 1.7 + 34, Mt * 1.7 + 30, yt * 1.7 + 30]) : P === fe ? (z = D ?? rs, [ut, pt, gt] = [mt * .4, Mt * .4, yt * .4]) : (z = D ?? ie, [ut, pt, gt] = [mt * .42, Mt * .42, yt * .42]);
                let Pt;
                if (D || P !== Dt && P !== rt) Pt = z.charCodeAt((W >>> 8) % z.length);
                else {
                    const q = (.3 * mt + .59 * Mt + .11 * yt) / 255,
                        it = (W >>> 4) % 3 - 1;
                    Pt = z.charCodeAt(R(Math.floor((1 - q) * (z.length - .01)) + it, 0, z.length - 1))
                }
                p[k] = Pt;
                const pe = P === rt ? f : P === Dt ? f / 3 : 0;
                l[k] = Tt < pe ? xt(...at[W % at.length]) : xt(ut, pt, gt)
            }
    }
    line(t, s, i, n, a, o, h) {
        const {
            cellFlag: r,
            cellColor: l,
            cellGlyph: p,
            cw: c
        } = this, [g, x, d] = this.turn(a[0], a[1], a[2]), M = this.fade(g, x, d, o), v = gs(Math.atan2(n - s, i - t)).charCodeAt(0), S = Math.max(1, Math.ceil(Math.hypot(i - t, n - s) / (c * .5)));
        let f = -1;
        for (let u = 1; u <= S; u++) {
            const y = this.cellIndex(t + (i - t) * u / S, s + (n - s) * u / S);
            y < 0 || r[y] === J || (r[y] = Lt, l[y] = M, p[y] = v, f = y)
        }
        h && f >= 0 && (p[f] = h.charCodeAt(0))
    }
    dot(t, s, i, n, a) {
        const o = this.cellIndex(t, s);
        if (o < 0 || this.cellFlag[o] === J) return;
        const [h, r, l] = this.turn(n[0], n[1], n[2]);
        this.cellFlag[o] = Lt, this.cellColor[o] = this.fade(h, r, l, a), this.cellGlyph[o] = i.charCodeAt(0)
    }
    spot(t, s, i, n, a, o) {
        const h = this.cellIndex(t, s);
        if (h < 0) return;
        const [r, l, p] = this.turn(n[0], n[1], n[2]), [c, g, x] = this.turn(a[0], a[1], a[2]);
        this.cellFlag[h] = J, this.cellFill[h] = this.fade(c, g, x, o), this.cellColor[h] = this.fade(r, l, p, o), this.cellGlyph[h] = i.charCodeAt(0)
    }
    drawCells() {
        const {
            ctx: t,
            cols: s,
            rows: i,
            cw: n,
            ch: a,
            cellFlag: o,
            cellFill: h,
            cellColor: r,
            cellGlyph: l
        } = this, p = s * i;
        for (let c = 0; c < p; c++) {
            const g = o[c];
            if (!g) continue;
            const x = c % s * n,
                d = (c / s | 0) * a;
            if (g === J) {
                const v = h[c];
                t.fillStyle = _t(v >>> 16, v >>> 8 & 255, v & 255), t.fillRect(x + 1, d + 1, n - 1, a - 1)
            }
            const M = r[c];
            t.fillStyle = _t(M >>> 16, M >>> 8 & 255, M & 255), t.fillText(String.fromCharCode(l[c]), x + n / 2, d + a / 2 + 1)
        }
    }
}
const vt = 1 / 60,
    oe = e => typeof e == "string" ? et[e] : e,
    re = 4;
class ys {
    constructor(t, {
        animal: s = "koi",
        count: i,
        theme: n = "light",
        tuning: a
    } = {}) {
        m(this, "tuning");
        m(this, "animal");
        m(this, "flock");
        m(this, "renderer");
        m(this, "count");
        m(this, "raf", 0);
        m(this, "last", 0);
        m(this, "acc", 0);
        m(this, "visible", !0);
        m(this, "reducedMotion");
        m(this, "resizeObserver");
        m(this, "intersectionObserver");
        m(this, "disposed", !1);
        m(this, "frame", t => {
            const s = Math.min(.1, (t - this.last) / 1e3);
            this.last = t, this.acc += s;
            let i = 0;
            for (; this.acc >= vt && i < re;) this.flock.step(vt), this.acc -= vt, i++;
            i === re && (this.acc = 0), this.renderer.render(this.flock, s), this.raf = requestAnimationFrame(this.frame)
        });
        m(this, "onMotionPreference", () => {
            this.reducedMotion.matches ? (cancelAnimationFrame(this.raf), this.drawStill()) : this.schedule()
        });
        m(this, "onPointerDown", t => {
            if (this.reducedMotion.matches || t.target !== this.canvas) return;
            const s = this.canvas.getBoundingClientRect();
            this.flock.startle(t.clientX - s.left, t.clientY - s.top)
        });
        var o;
        this.canvas = t, this.count = i, this.animal = oe(s), this.tuning = {
            ...this.animal.defaults,
            ...a
        }, this.flock = new Yt(this.animal, this.tuning, i), this.renderer = new Ms(t, this.tuning), this.renderer.setFontFamily(getComputedStyle(t).fontFamily), this.renderer.setAnimal(this.animal, this.tuning), this.renderer.setTheme(n), this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)"), this.resizeObserver = new ResizeObserver(() => this.resize()), this.resizeObserver.observe(t), this.intersectionObserver = new IntersectionObserver(([h]) => {
            this.visible = h.isIntersecting, this.schedule()
        }), this.intersectionObserver.observe(t), this.reducedMotion.addEventListener("change", this.onMotionPreference), window.addEventListener("pointerdown", this.onPointerDown, {
            passive: !0
        }), this.resize(), (o = document.fonts) == null || o.load(`600 16px ${getComputedStyle(t).fontFamily}`).then(() => {
            !this.disposed && this.reducedMotion.matches && this.drawStill()
        }), this.schedule()
    }
    destroy() {
        this.disposed = !0, cancelAnimationFrame(this.raf), this.resizeObserver.disconnect(), this.intersectionObserver.disconnect(), this.reducedMotion.removeEventListener("change", this.onMotionPreference), window.removeEventListener("pointerdown", this.onPointerDown)
    }
    setAnimal(t, s) {
        this.animal = oe(t), this.tuning = {
            ...this.animal.defaults,
            ...s
        }, this.flock = new Yt(this.animal, this.tuning, this.count), this.renderer.setAnimal(this.animal, this.tuning), this.resize()
    }
    set(t, s) {
        this.tuning[t] = s, t === "detail" ? this.resize() : (t === "hueShift" || t === "grid") && this.renderer.restyle(), this.reducedMotion.matches && this.drawStill()
    }
    setTheme(t) {
        this.renderer.setTheme(t), this.reducedMotion.matches && this.drawStill()
    }
    resize() {
        const t = this.canvas.getBoundingClientRect();
        if (t.width < 1 || t.height < 1) return;
        const s = Math.min(window.devicePixelRatio || 1, 2);
        this.renderer.resize(t.width, t.height, s), this.flock.resize(t.width, t.height), this.reducedMotion.matches && this.drawStill()
    }
    schedule() {
        cancelAnimationFrame(this.raf), !(this.disposed || !this.visible || this.reducedMotion.matches) && (this.last = performance.now(), this.raf = requestAnimationFrame(this.frame))
    }
    drawStill() {
        if (this.flock.time < 4)
            for (let t = 0; t < 240; t++) this.flock.step(vt);
        this.renderer.render(this.flock, vt)
    }
}
const $t = "ascii-animals:",
    Nt = new URLSearchParams(location.search),
    fs = Number(Nt.get("count")) || void 0,
    he = e => e !== null && e in et;
let Bt = null;
try {
    Bt = localStorage.getItem($t + "animal")
} catch {}
let j = he(Nt.get("animal")) ? Nt.get("animal") : he(Bt) ? Bt : "koi";
const ws = Math.floor(Math.random() * 360),
    ce = new ys(document.querySelector("canvas"), {
        animal: j,
        count: fs,
        theme: "dark",
        tuning: {
            corner: !1,
            direction: ws
        }
    }),
    xs = e => `${$t}widget:${e}`,
    vs = as.map(e => ({
        key: e,
        label: et[e].label,
        swatch: `rgb(${et[e].swatch.join(",")})`
    })),
    bs = Me(ce, et[j].defaults, {
        animals: vs,
        currentAnimal: j,
        onPickAnimal: e => {
            j = e;
            const t = Math.floor(Math.random() * 360);
            ce.setAnimal(j, {
                corner: !1,
                direction: t
            }), bs.updateAnimal(j, et[j].defaults);
            try {
                localStorage.setItem($t + "animal", j)
            } catch {}
        }
    });
window.addEventListener("storage", e => {
    e.key === xs(j) && location.reload()
});