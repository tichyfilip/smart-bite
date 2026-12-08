const tube = document.querySelector('#product-tube');
const TUBE_RADIUS = '135%';
const ingFG = document.querySelector('.ingredients-container');
const ingBG = document.querySelector('.ingredients-container-bg');
const flakesBG = document.querySelector('.flakes-container');
const allIngredients = document.querySelectorAll('.ingredient');
const cards = document.querySelectorAll('.card');
let isSwitching = false;
let switchSpin = 0;

// Extra tube rotation per state (GSAP proxies, summed so overlapping transitions don't fight)
const tubeView = { comp: 0, ride: 0 };
// Settled page state: 'home' | 'bars' | 'composition'; isAnimating while the router transitions
let view = 'home';
let isAnimating = false;

const TUBES = {
    malina: 'assets/models/tube-malina.glb',
    datle: 'assets/models/tube-datle.glb'
};

const INGREDIENTS = {
    malina: ['assets/models/raspberry.glb', 'assets/models/cranberry.glb', 'assets/models/coconut.glb'],
    datle: ['assets/models/date.glb', 'assets/models/fig.glb', 'assets/models/almond.glb']
};

const PARTICLE_SETS = {
    malina: [
        { shape: 'flake', color: '#E8D3A8', weight: 60 },
        { shape: 'shred', color: '#F7F2E8', weight: 25 },
        { shape: 'seed', color: '#2A2A2A', weight: 15 }
    ],
    datle: [
        { shape: 'flake', color: '#C9A27A', weight: 50 },
        { shape: 'shred', color: '#4A2A1C', weight: 30 },
        { shape: 'seed', color: '#6B6A3A', weight: 20 }
    ]
};

// Big background particles: size is flake width / seed diameter / shred height in px
const BG_FLAKES = [
    { cls: 'l1', shape: 'flake', size: 60 },
    { cls: 'l2', shape: 'flake', size: 140 },
    { cls: 'l3', shape: 'seed', size: 24 },
    { cls: 'l4', shape: 'flake', size: 120 }
];

let currentFlavor = 'malina';

const THEMES = {
    malina: { inner: '#8a1f3d', mid: '#4a1233', outer: '#14040e', accent: '#E63956' },
    datle: { inner: '#6b3a1f', mid: '#3a1d12', outer: '#120805', accent: '#D9A47A' }
};

function tweenTheme(flavor) {
    const t = THEMES[flavor];
    gsap.to(document.body, {
        '--bg-inner': t.inner,
        '--bg-mid': t.mid,
        '--bg-outer': t.outer,
        '--accent-headline': t.accent,
        duration: 1.5,
        ease: 'power2.inOut'
    });
}

cards.forEach(card => {
    card.addEventListener('click', () => {
        if (isSwitching || isAnimating || card.classList.contains('active')) return;
        cards.forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        switchFlavor(card.dataset.flavor);
    });
});

document.querySelectorAll('.nav-arrow').forEach(btn => {
    btn.addEventListener('click', () => {
        const next = [...cards].find(c => !c.classList.contains('active'));
        if (next) next.click();
    });
});

function switchFlavor(flavor) {
    if (isSwitching) return;
    isSwitching = true;
    const body = document.body;
    const heroCenter = document.querySelector('.hero-center');

    // New rising particles spawn in the new set right away; old ones keep their colors
    currentFlavor = flavor;
    recolorBgFlakes(flavor);

    // In the Složení state the ingredients sit blurred at the edges: swap models in place
    const quickSwap = view === 'composition';
    if (quickSwap) swapCompositionContent(flavor);

    // 1. Background Animation
    tweenTheme(flavor);

    // 2. Tube Spin Animation (360 spin + blur, swap at peak, settle to 720)
    const spinObj = { val: 0, blur: 0 };
    gsap.to(spinObj, {
        val: 360,
        blur: 15,
        duration: 0.6,
        ease: 'power2.in',
        onUpdate: () => {
            switchSpin = spinObj.val;
            tube.style.filter = `blur(${spinObj.blur}px) drop-shadow(0 40px 60px rgba(0,0,0,0.45))`;
        },
        onComplete: () => {
            body.classList.toggle('datle-theme', flavor === 'datle');
            tube.src = TUBES[flavor];

            gsap.to(spinObj, {
                val: 720,
                blur: 0,
                duration: 1.5,
                ease: 'back.out(0.7)',
                onUpdate: () => {
                    switchSpin = spinObj.val;
                    tube.style.filter = `blur(${spinObj.blur}px) drop-shadow(0 40px 60px rgba(0,0,0,0.45))`;
                },
                onComplete: () => {
                    switchSpin = 0;
                    tube.style.filter = '';
                    if (quickSwap) finishSwitch();
                }
            });
        }
    });

    // 3. Ingredients "Hide & Reveal" with Dynamic Positioning
    if (quickSwap) {
        const list = INGREDIENTS[flavor];
        allIngredients.forEach((ing, i) => { ing.src = list[i % list.length]; });
        return;
    }
    let completed = 0;
    allIngredients.forEach((ing, i) => {
        const bW = ing.offsetWidth / 2;
        const bH = ing.offsetHeight / 2;
        const centerX = (window.innerWidth / 2 - ing.offsetLeft - bW);
        const centerY = (window.innerHeight / 2 - ing.offsetTop - bH);

        const startAngle = parseFloat(ing.dataset.angle) || 0;
        const currentBaseX = parseFloat(ing.dataset.baseX) || 0;
        const currentBaseY = parseFloat(ing.dataset.baseY) || 0;

        const nextBaseX = (Math.random() - 0.5) * 200;
        const nextBaseY = (Math.random() - 0.5) * 200;

        gsap.set(ing, { rotation: startAngle, x: currentBaseX, y: currentBaseY });

        gsap.timeline()
            .to(ing, {
                x: centerX,
                y: centerY,
                rotation: startAngle + 45,
                scale: 0.1,
                opacity: 0,
                duration: 0.5,
                ease: 'power2.in',
                onComplete: () => {
                    const list = INGREDIENTS[flavor];
                    ing.src = list[i % list.length];
                    heroCenter.style.zIndex = 50;
                }
            })
            .to(ing, { duration: 0.3 })
            .to(ing, {
                onStart: () => { heroCenter.style.zIndex = 1; },
                x: nextBaseX,
                y: nextBaseY,
                rotation: startAngle + 90,
                scale: 1,
                opacity: '',
                duration: 0.9,
                ease: 'back.out(1.5)',
                onComplete: () => {
                    ing.dataset.angle = startAngle + 90;
                    ing.dataset.baseX = nextBaseX;
                    ing.dataset.baseY = nextBaseY;
                    ing.dataset.rx = 0;
                    ing.dataset.ry = 0;
                    gsap.set(ing, { clearProps: 'transform,opacity' });

                    completed++;
                    if (completed === allIngredients.length) finishSwitch();
                }
            });
    });
}

// Track ingredient states for smoothing
allIngredients.forEach(b => {
    b.dataset.rx = 0; b.dataset.ry = 0; b.dataset.angle = Math.random() * 360;
    b.dataset.baseX = 0; b.dataset.baseY = 0;
});

let mouse = { x: 0, y: 0, px: -9999, py: -9999 };
let currentMouse = { x: 0, y: 0 };

window.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / window.innerWidth) - 0.5;
    mouse.y = (e.clientY / window.innerHeight) - 0.5;
    mouse.px = e.clientX;
    mouse.py = e.clientY;
});

// Tilt the tube toward the cursor + switch spin + state turns, via the camera orbit
let lastOrbit = '';
function updateTubeOrbit() {
    const theta = (currentMouse.x * 40) + switchSpin + tubeView.comp + tubeView.ride;
    const phi = 90 + currentMouse.y * 20;
    // Re-render the tube only when the orbit actually moves; an idle page then draws no 3D at all
    const orbit = `${theta.toFixed(2)}deg ${phi.toFixed(2)}deg ${TUBE_RADIUS}`;
    if (orbit === lastOrbit) return;
    lastOrbit = orbit;
    tube.cameraOrbit = orbit;
    if (tube.jumpCameraToGoal) tube.jumpCameraToGoal();
}

const flakeEls = flakesBG.getElementsByClassName('flake');

function animate() {
    const time = Date.now() * 0.001;
    currentMouse.x += (mouse.x - currentMouse.x) * 0.05;
    currentMouse.y += (mouse.y - currentMouse.y) * 0.05;

    updateTubeOrbit();

    // Parallax containers
    ingFG.style.transform = `translate(${currentMouse.x * 60}px, ${currentMouse.y * 60}px)`;
    ingBG.style.transform = `translate(${currentMouse.x * -30}px, ${currentMouse.y * -30}px)`;
    flakesBG.style.transform = `translate(${currentMouse.x * -15}px, ${currentMouse.y * -15}px)`;

    // Each ingredient: pointer repulsion + float (only if not switching)
    if (!isSwitching) {
        // All reads before any write: one layout per frame instead of one per ingredient; none without a mouse
        const rects = mouse.px > -9999 ? [...allIngredients].map(ing => ing.getBoundingClientRect()) : null;
        allIngredients.forEach((ing, i) => {
            let targetRx = 0, targetRy = 0, speedMult = 1;
            const r = rects && rects[i];
            const diffX = r ? mouse.px - (r.left + r.width / 2) : 0;
            const diffY = r ? mouse.py - (r.top + r.height / 2) : 0;
            const distance = r ? Math.sqrt(diffX * diffX + diffY * diffY) || 1 : Infinity;

            if (distance < 400) {
                const force = (400 - distance) / 400;
                targetRx = (diffX / distance) * force * -80;
                targetRy = (diffY / distance) * force * -80;
                speedMult = 1 + force * 5;
            }

            let rx = parseFloat(ing.dataset.rx) || 0;
            let ry = parseFloat(ing.dataset.ry) || 0;
            let angle = parseFloat(ing.dataset.angle) || 0;
            const baseX = parseFloat(ing.dataset.baseX) || 0;
            const baseY = parseFloat(ing.dataset.baseY) || 0;

            rx += (targetRx - rx) * 0.1;
            ry += (targetRy - ry) * 0.1;
            angle += 0.2 * speedMult;

            ing.dataset.rx = rx;
            ing.dataset.ry = ry;
            ing.dataset.angle = angle;

            const dur = [5, 7, 6, 8, 5.5, 6.5, 9, 11, 10][i % 9];
            const phase = (time + i * 0.7) * (Math.PI * 2 / dur);
            const floatY = Math.sin(phase) * 15;
            const floatAngle = Math.cos(phase) * 6;

            ing.style.transform = `translate(${rx + baseX}px, ${ry + baseY + floatY}px) rotate(${angle + floatAngle}deg)`;
        });
    }

    // Flakes float - always
    [...flakeEls].forEach((flake, i) => {
        const dur = 10 + i * 2;
        const phase = (time + i * 1.2) * (Math.PI * 2 / dur);
        const floatY = Math.sin(phase) * 20;
        const floatX = Math.cos(phase * 0.5) * 15;
        const floatAngle = Math.sin(phase * 0.3) * 15;
        flake.style.transform = `translate(${floatX}px, ${floatY}px) rotate(${floatAngle}deg)`;
    });

    requestAnimationFrame(animate);
}

animate();

// ---------- SVG particle shapes ----------
const SVG_NS = 'http://www.w3.org/2000/svg';
let gradientCount = 0;

// amt > 0 mixes toward white, amt < 0 toward black
function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const mix = c => Math.round(amt > 0 ? c + (255 - c) * amt : c * (1 + amt));
    return `rgb(${mix(n >> 16)}, ${mix((n >> 8) & 255)}, ${mix(n & 255)})`;
}

// Irregular oval: jittered points on an ellipse joined by a smooth closed curve
function blobPath(w, h) {
    const n = 8, pts = [];
    for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const j = 0.82 + Math.random() * 0.18;
        pts.push([w / 2 + Math.cos(a) * (w / 2) * j, h / 2 + Math.sin(a) * (h / 2) * j]);
    }
    const f = p => `${p[0].toFixed(2)},${p[1].toFixed(2)}`;
    let d = `M${f(pts[0])}`;
    for (let i = 0; i < n; i++) {
        const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
        const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
        const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
        d += ` C${f(c1)} ${f(c2)} ${f(p2)}`;
    }
    return d + 'Z';
}

function svgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    return el;
}

function paintShape(svg, color) {
    if (svg.dataset.shape === 'flake') {
        const [a, b, c] = svg.querySelectorAll('stop');
        a.style.stopColor = shade(color, 0.35);
        b.style.stopColor = color;
        c.style.stopColor = shade(color, -0.2);
    } else {
        svg.firstChild.style.fill = color;
    }
}

function createShape(shape, color, size) {
    let w, h, body;
    if (shape === 'flake') {
        w = size || 10 + Math.random() * 14;
        h = w * (0.55 + Math.random() * 0.25);
        const id = `particle-grad-${gradientCount++}`;
        const grad = svgEl('linearGradient', { id, x1: 0, y1: 0, x2: 1, y2: 1 });
        [0, 0.55, 1].forEach(o => grad.appendChild(svgEl('stop', { offset: o })));
        const defs = svgEl('defs', {});
        defs.appendChild(grad);
        body = [svgEl('path', { d: blobPath(w, h), fill: `url(#${id})`, 'fill-opacity': 0.85 }), defs];
    } else if (shape === 'shred') {
        h = size || 14;
        w = h * 4 / 14;
        body = [svgEl('rect', { width: w, height: h, rx: w / 2, 'fill-opacity': 0.9 })];
    } else {
        w = h = size || 3 + Math.random() * 3;
        body = [svgEl('circle', { cx: w / 2, cy: w / 2, r: w / 2 })];
    }
    const svg = svgEl('svg', { width: w, height: h, viewBox: `0 0 ${w} ${h}`, 'aria-hidden': 'true' });
    svg.dataset.shape = shape;
    body.forEach(el => svg.appendChild(el));
    paintShape(svg, color);
    return svg;
}

function pickParticle(flavor) {
    const set = PARTICLE_SETS[flavor];
    let r = Math.random() * set.reduce((sum, p) => sum + p.weight, 0);
    return set.find(p => (r -= p.weight) < 0) || set[0];
}

function shapeColor(flavor, shape) {
    return PARTICLE_SETS[flavor].find(p => p.shape === shape).color;
}

// Big floating background particles
BG_FLAKES.forEach(f => {
    const svg = createShape(f.shape, shapeColor(currentFlavor, f.shape), f.size);
    svg.classList.add('flake', f.cls);
    svg.querySelectorAll('stop, rect, circle').forEach(el => {
        el.style.transition = 'stop-color 1.5s ease-in-out, fill 1.5s ease-in-out';
    });
    flakesBG.appendChild(svg);
});

function recolorBgFlakes(flavor) {
    flakesBG.querySelectorAll('.flake').forEach(svg => paintShape(svg, shapeColor(flavor, svg.dataset.shape)));
}

// Rising particles generator
const particlesContainer = document.getElementById('particles-container');
function createParticle() {
    if (!particlesContainer) return;
    const { shape, color } = pickParticle(currentFlavor);
    const p = createShape(shape, color);
    p.classList.add('particle');
    p.style.left = Math.random() * 100 + '%';
    p.style.bottom = '-50px';
    p.style.setProperty('--particle-opacity', (Math.random() * 0.4 + 0.2).toFixed(2));

    const duration = Math.random() * 6 + 4;
    p.style.animation = `floatUp ${duration}s linear forwards`;

    particlesContainer.appendChild(p);
    setTimeout(() => p.remove(), duration * 1000);
}
setInterval(createParticle, 400);

// ---------- Složení state ----------
// Per 100 g; null renders as "[—]" until the manufacturer confirms the numbers
const NUTRITION_PLACEHOLDER = {
    energyKj: null, energyKcal: null,
    fat: null, saturates: null,
    carbs: null, sugars: null,
    protein: null, salt: null
};

const COMPOSITION = {
    malina: {
        name: 'Malina & kokos',
        ingredients: 'Maliny [— %], brusinky [podsložky doplnit], kokosové vločky [— %], vločky [UPŘESNIT DRUH], <strong>ARAŠÍDOVÉ</strong> máslo [podsložky doplnit], <strong>OVESNÉ</strong> vločky, javorový sirup, chia semínka, citronová kůra, vanilkový extrakt, mořská sůl, citronová šťáva, antioxidant: [NÁZEV / E ČÍSLO].',
        allergens: 'Alergeny: viz zvýrazněné složky. Stopy: [OVĚŘIT U VÝROBCE].',
        nutrition: { ...NUTRITION_PLACEHOLDER }
    },
    datle: {
        name: 'Datle & fíky',
        ingredients: 'Datlovo-fíková pasta [datle — %, fíky — %; podsložky doplnit], sekané <strong>MANDLE</strong> [— %], konopná semínka, hořká čokoláda [— %; podsložky doplnit], kakaový prášek, kokosový olej, vanilkový extrakt, mořská sůl, citronová šťáva, antioxidant: [NÁZEV / E ČÍSLO].',
        allergens: 'Alergeny: viz zvýrazněné složky. Čokoláda a stopy: [OVĚŘIT U VÝROBCE].',
        nutrition: { ...NUTRITION_PLACEHOLDER }
    }
};

function nutritionRows(n) {
    return [
        { label: 'Energie', values: [[n.energyKj, 'kJ'], [n.energyKcal, 'kcal']] },
        { label: 'Tuky', values: [[n.fat, 'g']] },
        { label: 'z toho nasycené mastné kyseliny', values: [[n.saturates, 'g']], sub: true },
        { label: 'Sacharidy', values: [[n.carbs, 'g']] },
        { label: 'z toho cukry', values: [[n.sugars, 'g']], sub: true },
        { label: 'Bílkoviny', values: [[n.protein, 'g']] },
        { label: 'Sůl', values: [[n.salt, 'g']] }
    ];
}

const compCard = document.querySelector('.ingredients-card');
const tubeStage = document.querySelector('.tube-stage');
const carousel = document.querySelector('.product-carousel');
const navPill = document.querySelector('.nav-pill');
const navHome = document.querySelector('.nav-item[data-view="home"]');
const navComposition = document.querySelector('.nav-item[data-view="composition"]');
const navBars = document.querySelector('.nav-item[data-view="bars"]');
const compactQuery = window.matchMedia('(max-width: 899px)');
let compositionTl = null;
let flyOut = null;

// Keep the stage's centering in xPercent/yPercent so GSAP x/y are plain offsets
gsap.set(tubeStage, { x: 0, y: 0, xPercent: -50, yPercent: -50 });

function decimalsOf(value) {
    return (String(value).split('.')[1] || '').length;
}

function formatNumber(value, decimals) {
    return value.toLocaleString('cs-CZ', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

function formatValue(value) {
    if (typeof value !== 'number') return '[—]';
    return `<span class="num" data-value="${value}">${formatNumber(0, decimalsOf(value))}</span>`;
}

function renderCompositionCard(flavor) {
    const d = COMPOSITION[flavor];
    const rows = nutritionRows(d.nutrition).map(r => `
        <tr class="ic-row${r.sub ? ' sub' : ''}">
            <th scope="row">${r.label}</th>
            <td>${r.values.map(([value, unit]) => `${formatValue(value)} ${unit}`).join(' / ')}</td>
        </tr>`).join('');

    compCard.innerHTML = `
        <div class="ic-head ic-row">
            <span class="ic-badge">KONCEPT — NEPRODEJNÝ VZOREK</span>
            <button class="ic-close" type="button" aria-label="Zavřít složení">×</button>
        </div>
        <h2 class="ic-title ic-row" id="ingredients-card-title">${d.name}</h2>
        <section class="ic-section">
            <h3 class="ic-heading ic-row">Složení</h3>
            <p class="ic-text ic-row">${d.ingredients}</p>
            <p class="ic-allergens ic-row">${d.allergens}</p>
            <p class="ic-note ic-row">Pořadí a podíly surovin potvrdí výrobce.</p>
        </section>
        <section class="ic-section">
            <h3 class="ic-heading ic-row">Výživové údaje na 100 g</h3>
            <table class="ic-table"><tbody>${rows}</tbody></table>
        </section>
        <p class="ic-footer ic-row">Rozměry, složení a hodnoty čekají na potvrzení výrobce.</p>`;
}

// Count a numeric value up from 0; returns the tween so it can sit in a timeline
function countUp(el, delay = 0) {
    const target = parseFloat(el.dataset.value);
    const decimals = decimalsOf(el.dataset.value);
    const proxy = { v: 0 };
    return gsap.fromTo(proxy, { v: 0 }, {
        v: target,
        duration: 0.6,
        delay,
        ease: 'power2.out',
        onUpdate: () => { el.textContent = formatNumber(proxy.v, decimals); }
    });
}

function pillPos(item) {
    return { x: item.offsetLeft, width: item.offsetWidth };
}

function setActiveNav(item) {
    if (!item || item.classList.contains('active')) return;
    document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
    item.classList.add('active');
}

const NAV_ITEMS = { home: navHome, composition: navComposition, bars: navBars };

function placeNavPill() {
    gsap.set(navPill, pillPos(NAV_ITEMS[view]));
}

// Label colour follows whichever item the sliding pill is over
function syncNavToPill() {
    const center = gsap.getProperty(navPill, 'x') + gsap.getProperty(navPill, 'width') / 2;
    setActiveNav([...document.querySelectorAll('.nav-item')]
        .find(i => center >= i.offsetLeft && center <= i.offsetLeft + i.offsetWidth));
}

// Card sits right of the tube, beside the carousel if there's room, otherwise under it
function layoutCard(compact) {
    const W = window.innerWidth, H = window.innerHeight;
    let left, width, top = null;

    if (compact) {
        left = 16;
        width = W - 32;
        top = H * 0.46;
    } else {
        const car = carousel.getBoundingClientRect();
        left = W * 0.42;
        const beside = car.left - 32 - left;
        if (beside >= 400) {
            width = Math.min(560, beside);
        } else {
            width = Math.min(560, W * 0.96 - left);
            left = W * 0.96 - width;
            top = car.bottom + 24;
        }
    }

    compCard.style.left = `${left}px`;
    compCard.style.width = `${width}px`;
    if (top === null) {
        const minTop = document.querySelector('.header').getBoundingClientRect().bottom + 16;
        compCard.style.maxHeight = `${Math.min(H * 0.78, H - minTop - 16)}px`;
        top = Math.max(minTop, (H - compCard.offsetHeight) / 2);
    } else {
        compCard.style.maxHeight = `${Math.min(H * 0.78, H - top - 16)}px`;
    }
    compCard.style.top = `${top}px`;
}

// Pick each floating element's nearest viewport edge once per open, so reverse returns it home
function measureFlyOut() {
    const W = window.innerWidth, H = window.innerHeight;
    return [...allIngredients, ...flakesBG.querySelectorAll('.flake')].map(el => {
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const dist = { left: cx, right: W - cx, top: cy, bottom: H - cy };
        const edge = Object.keys(dist).reduce((a, b) => (dist[a] <= dist[b] ? a : b));
        return { el, edge, push: 0.15 + Math.random() * 0.1, opacity: getComputedStyle(el).opacity };
    });
}

function buildCompositionTimeline() {
    const W = window.innerWidth, H = window.innerHeight;
    const compact = compactQuery.matches;

    const TUBE_AT = 0.15, TUBE_DUR = 0.8;
    const CARD_AT = TUBE_AT + TUBE_DUR * 0.6;
    const ROWS_AT = CARD_AT + 0.2;

    // Tube home center, independent of any offset already applied
    const r = tubeStage.getBoundingClientRect();
    const homeCx = r.left + r.width / 2 - gsap.getProperty(tubeStage, 'x');
    const homeCy = r.top + r.height / 2 - gsap.getProperty(tubeStage, 'y');
    const tubeTo = compact
        ? { x: W / 2 - homeCx, y: H * 0.27 - homeCy, scale: 0.55 }
        : { x: W * 0.28 - homeCx, y: 0, scale: 0.85 };

    layoutCard(compact);
    const clipFrom = compact
        ? 'inset(100% 0% 0% 0% round 28px)'
        : `inset(0px ${Math.max(compCard.offsetWidth - 160, 0)}px 0px 0px round 28px)`;
    const clipTo = compact
        ? 'inset(0% 0% 0% 0% round 28px)'
        : 'inset(0px 0px 0px 0px round 28px)';

    const tl = gsap.timeline({
        paused: true,
        defaults: { ease: 'power3.inOut' }
    });

    // 1. Hero copy out
    tl.fromTo(['.main-title', '.description', '.cta-group', '.side-title'],
        { x: 0, autoAlpha: 1 },
        { x: i => (i < 3 ? -80 : 80), autoAlpha: 0, duration: 0.5, stagger: 0.05 }, 0);

    // 2. Floating ingredients + SVG particles out to the nearest edge
    flyOut.forEach(f => {
        const horizontal = f.edge === 'left' || f.edge === 'right';
        const sign = f.edge === 'left' || f.edge === 'top' ? -1 : 1;
        const push = sign * f.push * (horizontal ? W : H);
        tl.fromTo(f.el,
            { '--fly-x': '0px', '--fly-y': '0px', '--fly-s': 1, '--fly-blur': '0px', opacity: f.opacity },
            {
                '--fly-x': `${horizontal ? push : 0}px`,
                '--fly-y': `${horizontal ? 0 : push}px`,
                '--fly-s': 0.8,
                '--fly-blur': '6px',
                opacity: 0.35,
                duration: 0.8
            }, 0.05);
    });

    // 3. Tube to the left third, turning to its back side
    tl.fromTo(tubeStage, { x: 0, y: 0, scale: 1 }, { ...tubeTo, duration: TUBE_DUR }, TUBE_AT)
        .fromTo(tubeView, { comp: 0 }, { comp: 180, duration: TUBE_DUR, onUpdate: updateTubeOrbit }, TUBE_AT);

    // 4. Card reveal
    tl.fromTo(compCard, { autoAlpha: 0, clipPath: clipFrom }, { autoAlpha: 1, clipPath: clipTo, duration: 0.55 }, CARD_AT);

    // 5. Card rows + number count-up
    const rows = [...compCard.querySelectorAll('.ic-row')];
    tl.fromTo(rows, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out', stagger: 0.04 }, ROWS_AT);
    compCard.querySelectorAll('.num').forEach(el => {
        tl.add(countUp(el), ROWS_AT + rows.indexOf(el.closest('.ic-row')) * 0.04);
    });

    return tl;
}

// Measure the hero as it sits at home, even while the Tyčinky ride has it off screen
function measureAtHome(fn) {
    const style = document.body.style;
    const saved = ['--ride-far', '--ride-mid', '--ride-near'].map(p => [p, style.getPropertyValue(p)]);
    const carouselY = gsap.getProperty(carousel, 'y');
    saved.forEach(([p]) => style.setProperty(p, '0vw'));
    gsap.set(carousel, { y: 0 });
    try {
        return fn();
    } finally {
        saved.forEach(([p, v]) => style.setProperty(p, v));
        gsap.set(carousel, { y: carouselY });
    }
}

// Router hook: fresh paused timeline for opening Složení
function prepareComposition() {
    if (compositionTl) compositionTl.kill();
    renderCompositionCard(currentFlavor);
    compCard.scrollTop = 0;
    flyOut = measureAtHome(measureFlyOut);
    compositionTl = measureAtHome(buildCompositionTimeline);
    return compositionTl;
}

// Flavor switch while open: crossfade the card content
function swapCompositionContent(flavor) {
    gsap.to(compCard.querySelectorAll('.ic-row'), {
        opacity: 0,
        duration: 0.25,
        ease: 'power2.in',
        onComplete: () => {
            renderCompositionCard(flavor);
            const rows = [...compCard.querySelectorAll('.ic-row')];
            gsap.fromTo(rows, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out', stagger: 0.04 });
            compCard.querySelectorAll('.num').forEach(el => countUp(el, rows.indexOf(el.closest('.ic-row')) * 0.04));
        }
    });
}

compCard.addEventListener('click', e => { if (e.target.closest('.ic-close')) goTo('home'); });

// Rebuild the open state for the new viewport; reverse still returns to the home layout
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        if (isAnimating) return;
        if (view === 'composition') {
            compositionTl.kill();
            compositionTl = measureAtHome(buildCompositionTimeline);
            compositionTl.progress(1, true);
        } else if (view === 'bars') {
            barsTl.kill();
            barsTl = buildBarsTimeline();
            barsTl.progress(1, true);
        } else {
            placeNavPill();
        }
    }, 150);
});

// ---------- Tyčinky state ----------
const PRODUCTS = {
    flavors: [
        { id: 'malina', label: 'Malina & kokos', model: TUBES.malina },
        { id: 'datle', label: 'Datle & fíky', model: TUBES.datle },
        { id: 'mix', label: 'Mix', note: 'půl napůl' }
    ],
    sizes: [
        { id: 12, label: '12 ks', price: { oneTime: 588, subscription: 500 } },
        { id: 24, label: '24 ks', price: { oneTime: 1176, subscription: 1000 } }
    ],
    types: [
        { id: 'subscription', label: 'Předplatné', badge: '−15 %' },
        { id: 'oneTime', label: 'Jednorázově' }
    ],
    frequencies: [
        { id: 1, label: 'Každý měsíc' },
        { id: 2, label: 'Každé 2 měsíce' },
        { id: 3, label: 'Každé 3 měsíce' }
    ]
};

const GROUPS = { flavor: 'flavors', size: 'sizes', type: 'types', frequency: 'frequencies' };
const barsConfig = { flavor: 'malina', size: 12, type: 'subscription', frequency: 1 };
const cart = [];

const barsScene = document.querySelector('.bars-scene');
const barsTubesLayer = document.querySelector('.bars-tubes');
const barsConfigWrap = document.querySelector('.bars-config-wrap');
const barsConfigCard = document.querySelector('.bars-config');
const cartBtn = document.querySelector('.contact-btn');
const mixBg = document.querySelector('.mix-bg');
let barsTl = null;
let shownPrice = 0;

mixBg.style.background = `
    radial-gradient(circle at 25% 50%, ${THEMES.malina.inner} 0%, ${THEMES.malina.mid} 35%, transparent 65%),
    radial-gradient(circle at 75% 50%, ${THEMES.datle.inner} 0%, ${THEMES.datle.mid} 35%, transparent 65%),
    linear-gradient(90deg, ${THEMES.malina.outer}, ${THEMES.datle.outer})`;

barsTubesLayer.innerHTML = PRODUCTS.flavors.filter(f => f.model).map(f => `
    <button class="bars-tube" type="button" data-flavor="${f.id}" aria-label="Vybrat ${f.label}">
        <div class="bars-tube-float">
            <model-viewer src="${f.model}" alt="${f.label}" environment-image="neutral" exposure="1.2"
                interaction-prompt="none" disable-zoom auto-rotate-delay="0"
                rotation-per-second="18deg" camera-orbit="0deg 85deg auto"></model-viewer>
        </div>
    </button>`).join('');
const barTubes = barsTubesLayer.querySelectorAll('.bars-tube');
const barModels = barsTubesLayer.querySelectorAll('model-viewer');

// Auto-rotate redraws every frame, even while the scene is hidden: spin only around the Tyčinky view
function spinBarTubes(on) {
    barModels.forEach(m => m.toggleAttribute('auto-rotate', on));
}

function optionButtons(group, cls) {
    return PRODUCTS[GROUPS[group]].map(o => `
        <button type="button" class="${cls}" data-group="${group}" data-value="${o.id}">
            ${o.label}${o.badge ? `<span class="bc-badge">${o.badge}</span>` : ''}
        </button>`).join('');
}

barsConfigCard.innerHTML = `
    <div class="bc-section bc-row">
        <div class="bc-label">Příchuť <span class="bc-label-note"></span></div>
        <div class="bc-pills">${optionButtons('flavor', 'bc-pill')}</div>
    </div>
    <div class="bc-section bc-row">
        <div class="bc-label">Balení</div>
        <div class="bc-options">${optionButtons('size', 'bc-option')}</div>
    </div>
    <div class="bc-section bc-row">
        <div class="bc-label">Typ nákupu</div>
        <div class="bc-options">${optionButtons('type', 'bc-option')}</div>
    </div>
    <div class="bc-freq">
        <div class="bc-section bc-row">
            <div class="bc-label">Frekvence</div>
            <div class="bc-pills">${optionButtons('frequency', 'bc-pill')}</div>
        </div>
    </div>
    <div class="bc-price-block bc-row">
        <div class="bc-price-row">
            <span class="bc-price"></span>
            <s class="bc-old"></s>
        </div>
        <p class="bc-unit"></p>
        <p class="bc-cancel">Zrušit můžeš kdykoliv.</p>
    </div>
    <button class="primary-btn bc-add bc-row" type="button">
        Přidat do košíku
        <span class="plus-icon">+</span>
    </button>`;

const bcFreq = barsConfigCard.querySelector('.bc-freq');
const bcPrice = barsConfigCard.querySelector('.bc-price');

function formatKc(value) {
    return `${Math.round(value).toLocaleString('cs-CZ')} Kč`;
}

function currentPrice() {
    const size = PRODUCTS.sizes.find(s => s.id === barsConfig.size);
    return { ...size.price, now: size.price[barsConfig.type], size: size.id };
}

function updateConfigUI(animate = true) {
    barsConfigCard.querySelectorAll('[data-group]').forEach(btn => {
        btn.classList.toggle('active', String(barsConfig[btn.dataset.group]) === btn.dataset.value);
    });

    const flavor = PRODUCTS.flavors.find(f => f.id === barsConfig.flavor);
    barsConfigCard.querySelector('.bc-label-note').textContent = flavor.note || '';

    // Frequency only makes sense for a subscription
    const sub = barsConfig.type === 'subscription';
    if (!animate) gsap.set(bcFreq, { height: sub ? 'auto' : 0, autoAlpha: sub ? 1 : 0 });
    else if (sub) gsap.fromTo(bcFreq, { height: bcFreq.offsetHeight }, { height: 'auto', autoAlpha: 1, duration: 0.35, ease: 'power2.out', overwrite: true });
    else gsap.to(bcFreq, { height: 0, autoAlpha: 0, duration: 0.35, ease: 'power2.out', overwrite: true });

    const p = currentPrice();
    barsConfigCard.querySelector('.bc-old').textContent = sub ? formatKc(p.oneTime) : '';
    barsConfigCard.querySelector('.bc-unit').textContent = sub
        ? `${(p.subscription / p.size).toLocaleString('cs-CZ', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} Kč / ks · ušetříš ${formatKc(p.oneTime - p.subscription)}`
        : '';
    barsConfigCard.querySelector('.bc-unit').hidden = !sub;
    barsConfigCard.querySelector('.bc-cancel').hidden = !sub;

    // Price count-up between the old and new value
    const proxy = { v: shownPrice };
    shownPrice = p.now;
    gsap.to(proxy, {
        v: p.now,
        duration: animate ? 0.4 : 0,
        ease: 'power2.out',
        onUpdate: () => { bcPrice.textContent = formatKc(proxy.v); }
    });
}

// Tube emphasis + theme for the chosen flavor (Mix = both tubes, blended background)
function applyBarsFlavor(flavor, instant = false) {
    barTubes.forEach(el => {
        const on = flavor === 'mix' || flavor === el.dataset.flavor;
        gsap.to(el, {
            scale: on ? 1 : 0.85,
            opacity: on ? 1 : 0.45,
            filter: `blur(${on ? 0 : 2}px)`,
            duration: instant ? 0 : 0.5,
            ease: 'power2.out'
        });
    });
    gsap.to(mixBg, { autoAlpha: flavor === 'mix' ? 1 : 0, duration: 1.2, ease: 'power2.inOut' });
    if (flavor !== 'mix') applyTheme(flavor);
}

function applyTheme(flavor) {
    currentFlavor = flavor;
    recolorBgFlakes(flavor);
    document.body.classList.toggle('datle-theme', flavor === 'datle');
    tweenTheme(flavor);
}

// Swap the hero to a flavor without its spin, while it is off screen
function syncHeroFlavor(flavor) {
    cards.forEach(c => c.classList.toggle('active', c.dataset.flavor === flavor));
    tube.src = TUBES[flavor];
    const list = INGREDIENTS[flavor];
    allIngredients.forEach((ing, i) => { ing.src = list[i % list.length]; });
}

function setConfig(group, value) {
    const option = PRODUCTS[GROUPS[group]].find(o => String(o.id) === String(value));
    if (!option || barsConfig[group] === option.id) return;
    barsConfig[group] = option.id;
    if (group === 'flavor') applyBarsFlavor(option.id);
    updateConfigUI();
}

function addToCart(fromEl) {
    const p = currentPrice();
    cart.push({
        flavor: barsConfig.flavor,
        size: barsConfig.size,
        type: barsConfig.type,
        frequency: barsConfig.type === 'subscription' ? barsConfig.frequency : null,
        price: p.now
    });

    // Accent dot flies in an arc to the cart, then the cart bumps
    const a = fromEl.getBoundingClientRect();
    const b = cartBtn.getBoundingClientRect();
    const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2;
    const x1 = b.left + b.width / 2, y1 = b.top + b.height / 2;
    const cx = (x0 + x1) / 2, cy = Math.min(y0, y1) - 160;
    const dot = document.createElement('div');
    dot.className = 'cart-fly';
    document.body.appendChild(dot);

    const path = { t: 0 };
    gsap.to(path, {
        t: 1,
        duration: 0.8,
        ease: 'power1.inOut',
        onUpdate: () => {
            const t = path.t, u = 1 - t;
            const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
            const y = u * u * y0 + 2 * u * t * cy + t * t * y1;
            dot.style.transform = `translate(${x}px, ${y}px) scale(${1 - 0.4 * t})`;
        },
        onComplete: () => {
            dot.remove();
            cartBtn.textContent = `Košík (${cart.length})`;
            gsap.fromTo(cartBtn, { '--bump': 1.15 }, { '--bump': 1, duration: 0.45, ease: 'back.out(3)' });
        }
    });
}

function buildBarsTimeline() {
    const compact = compactQuery.matches;
    const RIDE = 1.6;
    // Tyčinky sit left of Domů in the nav, so the hero rides out to the right
    const far = compact ? 20 : 30, mid = compact ? 45 : 60, near = compact ? 100 : 110;

    const tl = gsap.timeline({
        paused: true,
        defaults: { ease: 'power3.inOut' }
    });

    // Hero rides out, nearer layers faster
    tl.fromTo(document.body,
        { '--ride-far': '0vw', '--ride-mid': '0vw', '--ride-near': '0vw' },
        { '--ride-far': `${far}vw`, '--ride-mid': `${mid}vw`, '--ride-near': `${near}vw`, duration: RIDE }, 0)
        .fromTo(['.hero-left', '.side-title', ingFG, ingBG, tubeStage],
            { autoAlpha: 1 }, { autoAlpha: 0, duration: RIDE * 0.4, ease: 'power1.in' }, RIDE * 0.2)
        .fromTo(tubeView, { ride: 0 }, { ride: 25, duration: RIDE, onUpdate: updateTubeOrbit }, 0)
        .fromTo(carousel, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -20, duration: 0.5, ease: 'power2.in' }, 0);

    // New scene rides in from the left with the same parallax
    tl.fromTo(barsScene, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, 0)
        .fromTo(barsTubesLayer, { x: `${-near}vw` }, { x: 0, duration: RIDE }, 0)
        .fromTo(barsConfigWrap, { x: `${-mid}vw`, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: RIDE }, 0);

    // Settle + configurator rows
    tl.fromTo(barsTubesLayer.querySelectorAll('model-viewer'),
        { y: 24, scale: 0.94 }, { y: 0, scale: 1, duration: 0.7, ease: 'back.out(1.4)', stagger: 0.08 }, RIDE - 0.25)
        .fromTo(barsConfigCard.querySelectorAll('.bc-row'),
            { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out', stagger: 0.04 }, RIDE - 0.2);

    return tl;
}

// Router hook: fresh paused timeline for opening Tyčinky
function prepareBars() {
    if (barsTl) barsTl.kill();
    if (barsConfig.flavor !== 'mix') barsConfig.flavor = currentFlavor;
    updateConfigUI(false);
    applyBarsFlavor(barsConfig.flavor, true);
    barsConfigCard.scrollTop = 0;
    spinBarTubes(true);
    barsTl = buildBarsTimeline();
    return barsTl;
}

// Router hook before Tyčinky closes
function prepareBarsClose() {
    // Hero returns in the last chosen flavor; Mix falls back to the carousel's active one
    const heroFlavor = document.querySelector('.card.active').dataset.flavor;
    const target = barsConfig.flavor === 'mix' ? heroFlavor : barsConfig.flavor;
    if (target !== heroFlavor) syncHeroFlavor(target);
    applyTheme(target);
    gsap.to(mixBg, { autoAlpha: 0, duration: 1.2, ease: 'power2.inOut' });
}

barsTubesLayer.addEventListener('click', e => {
    const el = e.target.closest('.bars-tube');
    if (el && !isAnimating) setConfig('flavor', el.dataset.flavor);
});

barsConfigCard.addEventListener('click', e => {
    if (isAnimating) return;
    const opt = e.target.closest('[data-group]');
    if (opt) setConfig(opt.dataset.group, opt.dataset.value);
    const add = e.target.closest('.bc-add');
    if (add) addToCart(add.querySelector('.plus-icon'));
});

// ---------- View router ----------
// Domů is the hub: bars <-> composition always passes through it in one master timeline
const STATES = {
    composition: { open: prepareComposition, close: () => {}, timeline: () => compositionTl },
    bars: { open: prepareBars, close: prepareBarsClose, timeline: () => barsTl }
};
const CHAIN_SPEED = 1.6;   // closing leg plays faster when chaining
const CHAIN_OVERLAP = 0.2; // opening leg starts when the closing leg is at 80 %
let transitionTarget = null;
let pendingTarget = null;

function pillTween(from, to, duration) {
    const a = pillPos(NAV_ITEMS[from]), b = pillPos(NAV_ITEMS[to]);
    if (from === 'home' || to === 'home') {
        return gsap.fromTo(navPill, a, { ...b, duration: 0.6, ease: 'power3.inOut', onUpdate: syncNavToPill });
    }
    // One continuous move through Domů, eased over the whole master timeline
    return gsap.to(navPill, {
        keyframes: { '0%': a, '50%': pillPos(navHome), '100%': b, easeEach: 'none' },
        ease: 'power2.inOut',
        duration,
        onUpdate: syncNavToPill
    });
}

function goTo(target) {
    if (isAnimating || isSwitching) {
        // Remember the last click; clicking where we're already headed cancels it
        pendingTarget = target === (transitionTarget || view) ? null : target;
        return;
    }
    if (target === view) return;

    const from = view;
    const chained = from !== 'home' && target !== 'home';
    isAnimating = true;
    transitionTarget = target;

    const master = gsap.timeline({ onComplete: () => finishTransition(target) });

    if (from !== 'home') {
        STATES[from].close();
        const tl = STATES[from].timeline();
        master.add(tl.tweenFromTo(tl.duration(), 0, {
            duration: tl.duration() / (chained ? CHAIN_SPEED : 1),
            ease: chained ? 'power2.in' : 'none'
        }), 0);
    }

    if (target !== 'home') {
        const tl = STATES[target].open();
        const position = chained ? `-=${master.duration() * CHAIN_OVERLAP}` : 0;
        master.add(tl.tweenFromTo(0, tl.duration(), { ease: chained ? 'power2.out' : 'none' }), position);
    }

    master.add(pillTween(from, target, master.duration()), 0);
}

function finishTransition(target) {
    view = target;
    transitionTarget = null;
    isAnimating = false;
    setActiveNav(NAV_ITEMS[view]);
    spinBarTubes(view === 'bars');

    if (view === 'composition') compCard.querySelector('.ic-close').focus({ preventScroll: true });
    else if (compCard.contains(document.activeElement) || barsScene.contains(document.activeElement)) {
        NAV_ITEMS[view].focus({ preventScroll: true });
    }
    runPendingTarget();
}

function runPendingTarget() {
    const next = pendingTarget;
    pendingTarget = null;
    if (next && next !== view) goTo(next);
}

// Called by switchFlavor when its animation ends
function finishSwitch() {
    isSwitching = false;
    runPendingTarget();
}

function navTo(target) {
    return e => { e.preventDefault(); goTo(target); };
}

navHome.addEventListener('click', navTo('home'));
navComposition.addEventListener('click', navTo('composition'));
navBars.addEventListener('click', navTo('bars'));
document.querySelector('.logo').addEventListener('click', navTo('home'));
// O nás / Kontakt have no state yet
document.querySelectorAll('.nav-item:not([data-view])').forEach(i => i.addEventListener('click', e => e.preventDefault()));
document.querySelector('.hero-left .primary-btn').addEventListener('click', navTo('bars'));
document.addEventListener('keydown', e => { if (e.key === 'Escape') goTo('home'); });

placeNavPill();
document.fonts.ready.then(placeNavPill);
