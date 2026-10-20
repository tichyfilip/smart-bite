const tube = document.querySelector('#product-tube');
const TUBE_RADIUS = '135%';
const ingFG = document.querySelector('.ingredients-container');
const ingBG = document.querySelector('.ingredients-container-bg');
const flakesBG = document.querySelector('.flakes-container');
const allIngredients = document.querySelectorAll('.ingredient');
const cards = document.querySelectorAll('.card');
let isSwitching = false;
let switchSpin = 0;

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

cards.forEach(card => {
    card.addEventListener('click', () => {
        if (isSwitching || card.classList.contains('active')) return;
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

    // 1. Background Animation
    const t = THEMES[flavor];
    gsap.to(body, {
        '--bg-inner': t.inner,
        '--bg-mid': t.mid,
        '--bg-outer': t.outer,
        '--accent-headline': t.accent,
        duration: 1.5,
        ease: 'power2.inOut'
    });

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
                }
            });
        }
    });

    // 3. Ingredients "Hide & Reveal" with Dynamic Positioning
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
                    if (completed === allIngredients.length) isSwitching = false;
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

function animate() {
    const time = Date.now() * 0.001;
    currentMouse.x += (mouse.x - currentMouse.x) * 0.05;
    currentMouse.y += (mouse.y - currentMouse.y) * 0.05;

    // Tilt the tube toward the cursor + switch spin, via the camera orbit
    const theta = (currentMouse.x * 40) + switchSpin;
    const phi = 90 + currentMouse.y * 20;
    tube.cameraOrbit = `${theta}deg ${phi}deg ${TUBE_RADIUS}`;
    if (tube.jumpCameraToGoal) tube.jumpCameraToGoal();

    // Parallax containers
    ingFG.style.transform = `translate(${currentMouse.x * 60}px, ${currentMouse.y * 60}px)`;
    ingBG.style.transform = `translate(${currentMouse.x * -30}px, ${currentMouse.y * -30}px)`;
    flakesBG.style.transform = `translate(${currentMouse.x * -15}px, ${currentMouse.y * -15}px)`;

    // Each ingredient: pointer repulsion + float (only if not switching)
    if (!isSwitching) {
        allIngredients.forEach((ing, i) => {
            const r = ing.getBoundingClientRect();
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;

            const diffX = mouse.px - cx;
            const diffY = mouse.py - cy;
            const distance = Math.sqrt(diffX * diffX + diffY * diffY) || 1;

            let targetRx = 0, targetRy = 0, speedMult = 1;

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
    document.querySelectorAll('.flake').forEach((flake, i) => {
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
