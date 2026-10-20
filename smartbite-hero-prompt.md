# Recreate this site as a single HTML file: SmartBite

You are an expert creative front-end developer. Produce a **single self-contained `index.html`**
that reproduces the project below **exactly** — same layout, visuals, motion, and interaction.
Pure HTML/CSS/JS in one file: no build step, no framework, no bundler. Use a CDN `<script>` tag for
GSAP only. Hardcode every value given here as a fixed constant. The CSS below can live in one
`<style>` block in `<head>`; the script in one `<script>` block before `</body>`.

## What it is

A full-viewport (no-scroll) hero landing page for **SmartBite**, a Czech brand of premium healthy
snack bars ("less is more. keep it simple."). A dark radial gradient background (deep burgundy/red
for the default "Malina & brusinka" flavor, dark chocolate brown for the "Datle & fíky" flavor)
fills the screen. A large bar wrapper (transparent PNG) floats in the center and **tilts toward the
cursor in real time** using CSS 3D transforms (perspective + rotateX/rotateY). Around it, dozens of
ingredient cutouts (raspberries, cranberries, coconut pieces / dates, figs, almonds) float and drift
with parallax, and are **repelled by the pointer** like a force field. Small oat flakes rise
endlessly from the bottom. A glassmorphism header sits on top; a left column has a giant headline +
CTA + badge; a right column has a two-card flavor carousel and a second headline. Clicking a flavor
card triggers a choreographed transition: the background color morphs, the bar spins 720° on its Y
axis with a motion blur and swaps its wrapper image at the peak, and all the ingredients implode
toward center, swap their image (raspberry/cranberry/coconut ↔ date/fig/almond), then explode back
out to new random positions. Palette: SmartBite brand — dark plum `#3B0F2F`, red `#E63956`, cream
`#F3EDE2`, sand `#D8C9B3`. Signature accent is cream `#F3EDE2` with plum text `#3B0F2F`.

All visible copy is in **Czech**.

## Page shell & libraries

In `<head>`:

```html
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>SmartBite | less is more. keep it simple.</title>
<meta name="description" content="Prémiové tyčinky z jednoduchých a funkčních ingrediencí. Stabilní energie bez zbytečné chemie.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js"></script>
```

Fonts: body and nav use `'Inter'`, headings use `'Poppins'` SemiBold (600). The page does **not**
scroll — `body { overflow: hidden; height: 100vh; }`.

### Global CSS (`:root` variables + reset + body)

```css
:root {
    --text-color: #F3EDE2;
    --accent-color: #F3EDE2;
    --accent-text: #3B0F2F;
    --brand-red: #E63956;
    --muted-color: rgba(243, 237, 226, 0.7);
    --glass-bg: rgba(255, 255, 255, 0.05);
    --glass-border: rgba(255, 255, 255, 0.1);
    --font-main: 'Inter', sans-serif;
    --font-heading: 'Poppins', sans-serif;

    /* Dynamic Background Variables (Malina default) */
    --bg-inner: #8a1f3d;
    --bg-mid: #4a1233;
    --bg-outer: #14040e;
}

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    background: radial-gradient(circle at center, var(--bg-inner) 0%, var(--bg-mid) 50%, var(--bg-outer) 100%);
    color: var(--text-color);
    font-family: var(--font-main);
    overflow: hidden;
    height: 100vh;
    transition: background 1.2s cubic-bezier(0.4, 0, 0.2, 1);
}

body.datle-theme {
    --bg-inner: #6b3a1f;
    --bg-mid: #3a1d12;
    --bg-outer: #120805;
}
```

## Layout & sections (in order)

The body, in order: `#particles-container`, `.header`, `main.hero` (containing all the floating
ingredients and text), and a hidden image preload block.

### 1. Particles container (rising oat flakes)

```html
<div id="particles-container"></div>
```

```css
#particles-container {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 0;
    overflow: hidden;
}

.particle-img {
    position: absolute;
    pointer-events: none;
}

@keyframes floatUpImg {
    0% {
        transform: translateY(0) translateX(0) rotate(0deg);
        opacity: 0;
    }
    10% { opacity: 0.4; }
    90% { opacity: 0.4; }
    100% {
        transform: translateY(-110vh) translateX(30px) rotate(360deg);
        opacity: 0;
    }
}
```

### 2. Header (glass nav)

```html
<header class="header">
    <div class="logo">
        <img src="LOGO_PNG" alt="SmartBite" height="32">
    </div>
    <nav class="nav glass">
        <a href="#" class="nav-item active">Domů</a>
        <a href="#" class="nav-item">Tyčinky</a>
        <a href="#" class="nav-item">Složení</a>
        <a href="#" class="nav-item">O nás</a>
        <a href="#" class="nav-item">Kontakt</a>
    </nav>
    <button class="contact-btn">Košík (0)</button>
</header>
```

```css
.header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 2rem 4%;
    position: fixed;
    top: 0;
    width: 100%;
    z-index: 100;
}

.logo {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.logo img { display: block; height: 32px; width: auto; }

.nav {
    display: flex;
    gap: 0.5rem;
    background: var(--glass-bg);
    padding: 0.4rem;
    border-radius: 100px;
    border: 1px solid var(--glass-border);
}

.nav.glass {
    position: relative;
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.2);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1), inset 0 0 0 1px rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
}

.nav-item {
    font-family: var(--font-main);
    color: var(--muted-color);
    text-decoration: none;
    font-size: 0.85rem;
    font-weight: 500;
    padding: 0.5rem 1.2rem;
    border-radius: 100px;
    transition: all 0.3s ease;
}

.nav-item:hover,
.nav-item.active {
    background: var(--accent-color);
    color: var(--accent-text);
}

.contact-btn {
    background: rgba(0, 0, 0, 0.5);
    color: var(--text-color);
    border: none;
    padding: 0.9rem 2rem;
    border-radius: 100px;
    font-weight: 600;
    font-size: 0.85rem;
    cursor: pointer;
    transition: all 0.3s ease;
}

.contact-btn:hover {
    background: rgba(0, 0, 0, 0.7);
    transform: translateY(-2px);
}
```

### 3. Hero (`main.hero` → `.hero-content`)

Inside `.hero-content` (which is `position: relative`, full height) live, in this DOM order: the
background flakes container, the left column, the background-ingredients container, the center
product, the foreground-ingredients container, and the right column.

```css
.hero {
    height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 4%;
    padding-top: 5rem;
}

.hero-content {
    display: flex;
    justify-content: space-between;
    align-items: stretch;
    width: 100%;
    max-width: 100%;
    padding: 0;
    height: 100%;
    position: relative;
}

.main-title,
.side-title {
    font-family: var(--font-heading);
    font-size: clamp(4rem, 8vw, 10rem);
    line-height: 0.9;
    font-weight: 600;
    letter-spacing: -0.03em;
    white-space: nowrap;
    color: var(--text-color);
}

.accent { color: var(--brand-red); }
```

#### 3a. Floating flakes (far background)

```html
<div class="flakes-container">
    <img class="flake l1" src="OAT_FLAKE_PNG" alt="">
    <img class="flake l2" src="OAT_FLAKE_PNG" alt="">
    <img class="flake l3" src="CHIA_PNG" alt="">
    <img class="flake l4" src="OAT_FLAKE_PNG" alt="">
</div>
```

```css
.flakes-container {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: -1;
    transition: transform 0.1s ease-out;
}

.flake {
    position: absolute;
    width: 60px;
    height: auto;
    pointer-events: none;
    z-index: -1;
    filter: drop-shadow(0 5px 15px rgba(0, 0, 0, 0.2));
}

.l1 { top: 10%; left: 15%; }
.l2 { top: 40%; left: 80%; width: 140px; opacity: 0.4; }
.l3 { top: 70%; left: 75%; width: 80px; }
.l4 { top: 85%; left: 20%; width: 120px; opacity: 0.3; }
```

#### 3b. Left column

```html
<div class="hero-left">
    <h1 class="main-title">
        less is<br>
        <span class="accent">more.</span>
    </h1>
    <p class="description">
        Prémiové tyčinky z jednoduchých a funkčních ingrediencí. <br>
        Stabilní energie a soustředění na celý den — <br>
        bez zbytečné chemie.
    </p>
    <div class="cta-group">
        <button class="primary-btn">
            Koupit teď
            <span class="plus-icon">+</span>
        </button>
    </div>
    <div class="award-badge">
        <div class="award-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M6 18C6 10 11 5 19 5C19 13 14 18 6 18Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
                <path d="M6 18L13 11" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
        </div>
        <div class="award-text">
            <span class="award-title">100% PŘÍRODNÍ</span>
            <span class="award-subtitle">BEZ UMĚLÝCH PŘÍSAD</span>
        </div>
    </div>
</div>
```

```css
.hero-left {
    display: flex;
    flex-direction: column;
    height: 100%;
    padding: 6rem 0;
    gap: 2rem;
    z-index: 100;
}

.description {
    color: var(--muted-color);
    font-size: 1.1rem;
    line-height: 1.6;
    max-width: 420px;
}

.primary-btn {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    background: rgba(0, 0, 0, 0.5);
    color: var(--text-color);
    border: none;
    padding: 0.4rem 0.4rem 0.4rem 1.5rem;
    border-radius: 100px;
    font-weight: 700;
    cursor: pointer;
    width: fit-content;
    transition: all 0.3s ease;
}

.primary-btn:hover {
    background: rgba(0, 0, 0, 0.7);
    transform: translateY(-3px);
}

.plus-icon {
    background: var(--accent-color);
    color: var(--accent-text);
    width: 38px;
    height: 38px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    font-size: 1.4rem;
    font-weight: 900;
    line-height: 1;
    padding-bottom: 2px;
}

.award-badge {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-top: auto;
}

.award-icon {
    width: 48px;
    height: 48px;
    background: var(--glass-bg);
    border: 1px solid var(--glass-border);
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.award-text { display: flex; flex-direction: column; }
.award-title { font-size: 0.7rem; letter-spacing: 0.1em; color: var(--muted-color); }
.award-subtitle { font-size: 0.85rem; font-weight: 600; }
```

#### 3c. Background ingredients (behind the bar)

```html
<div class="ingredients-container-bg">
    <img class="ingredient b7" src="RASPBERRY_PNG" alt="">
    <img class="ingredient b8" src="CRANBERRY_PNG" alt="">
    <img class="ingredient b9" src="COCONUT_PNG" alt="">
</div>
```

#### 3d. Center product (the bar)

```html
<div class="hero-center">
    <div class="bar-stage">
        <img id="product-bar" src="BAR_MALINA_PNG" alt="SmartBite tyčinka" class="main-product">
    </div>
</div>
```

```css
.hero-center {
    display: flex;
    justify-content: center;
    align-items: center;
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 1;
    opacity: 0;
    animation: fadeIn 1.5s ease-out 0.3s forwards, float 6s ease-in-out infinite;
    pointer-events: none;
    background: radial-gradient(circle at center, rgba(230, 57, 86, 0.12) 0%, transparent 70%);
}

@keyframes fadeIn { to { opacity: 1; } }

@keyframes float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-20px); }
}

.bar-stage {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    perspective: 1200px;
    pointer-events: none;
}

.main-product {
    display: block;
    width: min(52vw, 760px);
    height: auto;
    transform-style: preserve-3d;
    will-change: transform, filter;
    filter: drop-shadow(0 40px 60px rgba(0, 0, 0, 0.45));
}
```

#### 3e. Foreground ingredients (above text and bar)

```html
<div class="ingredients-container">
    <img class="ingredient b1" src="RASPBERRY_PNG" alt="">
    <img class="ingredient b2" src="CRANBERRY_PNG" alt="">
    <img class="ingredient b3" src="COCONUT_PNG" alt="">
    <img class="ingredient b4" src="RASPBERRY_PNG" alt="">
    <img class="ingredient b5" src="CRANBERRY_PNG" alt="">
    <img class="ingredient b6" src="COCONUT_PNG" alt="">
</div>
```

```css
.ingredients-container {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 110;
    transition: transform 0.1s ease-out;
}

.ingredients-container-bg {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 0;
    transition: transform 0.1s ease-out;
}

.ingredient {
    position: absolute;
    width: 120px;
    height: auto;
    filter: drop-shadow(0 10px 20px rgba(0, 0, 0, 0.3));
    transition: transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.b1 { top: 25%; left: 30%; width: 160px; }
.b2 { top: 60%; left: 42%; width: 80px; }
.b3 { top: 30%; left: 62%; width: 180px; }
.b4 { top: 15%; left: 48%; width: 110px; }
.b5 { top: 75%; left: 20%; width: 90px; }
.b6 { top: 45%; left: 75%; width: 140px; }
.b7 { top: 15%; left: 40%; width: 70px; opacity: 0.7; }
.b8 { top: 50%; left: 55%; width: 60px; opacity: 0.6; }
.b9 { top: 80%; left: 35%; width: 65px; opacity: 0.7; }
```

#### 3f. Right column (flavor carousel + side title)

```html
<div class="hero-right">
    <div class="product-carousel">
        <div class="carousel-cards">
            <div class="card active" data-flavor="malina">
                <img src="BAR_MALINA_PNG" alt="Malina & brusinka">
                <div class="card-info">
                    <span>Malina & brusinka</span>
                    <span>49 Kč</span>
                </div>
            </div>
            <div class="card" data-flavor="datle">
                <img src="BAR_DATLE_PNG" alt="Datle & fíky" style="filter: brightness(0.8);">
                <div class="card-info">
                    <span>Datle & fíky</span>
                    <span>49 Kč</span>
                </div>
            </div>
        </div>
        <div class="carousel-nav">
            <button class="nav-arrow">←</button>
            <button class="nav-arrow">→</button>
        </div>
    </div>
    <h2 class="side-title">
        keep it<br>
        <span class="accent">simple.</span>
    </h2>
</div>
```

```css
.hero-right {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: flex-end;
    text-align: right;
    height: 100%;
    padding: 6rem 0;
    z-index: 100;
    width: 450px;
    pointer-events: none;
}

.product-carousel {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    align-items: flex-end;
    pointer-events: auto;
}

.carousel-cards { display: flex; gap: 1rem; }

.card {
    background: var(--glass-bg);
    border: 1px solid var(--glass-border);
    padding: 1rem;
    padding-top: 4rem;
    border-radius: 28px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.5rem;
    cursor: pointer;
    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    width: 150px;
    position: relative;
    backdrop-filter: blur(10px);
    text-align: center;
}

.card:hover {
    background: rgba(255, 255, 255, 0.12);
    border-color: rgba(255, 255, 255, 0.4);
}

.card.active {
    border-color: var(--accent-color);
    background: var(--glass-bg);
}

.card img {
    width: 170px;
    height: auto;
    margin-top: -5rem;
    transform: rotate(-12deg);
    filter: drop-shadow(0 20px 35px rgba(0, 0, 0, 0.5));
    transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) !important;
    display: block;
    will-change: transform;
    pointer-events: none;
}

.card:hover img {
    transform: translateY(-20px) rotate(-20deg) scale(1.1) !important;
}

.card-info {
    display: flex;
    flex-direction: column;
    font-size: 0.75rem;
    width: 100%;
    word-wrap: break-word;
}

.card-info span:first-child { font-weight: 600; }
.card-info span:last-child { color: var(--muted-color); }

.carousel-nav { display: flex; gap: 1rem; }

.nav-arrow {
    background: var(--glass-bg);
    border: 1px solid var(--glass-border);
    color: var(--text-color);
    width: 36px;
    height: 36px;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.3s;
}

.nav-arrow:hover { background: rgba(255, 255, 255, 0.1); }

.side-title { align-self: flex-end; text-align: right; }
```

### 4. Hidden image preload

After `</main>`, preload all flavor images so the swap is instant:

```html
<div style="display: none;">
    <img src="BAR_DATLE_PNG"><img src="DATE_PNG"><img src="FIG_PNG"><img src="ALMOND_PNG">
</div>
```

### Responsive

```css
@media (max-width: 1200px) {
    .main-product { width: 90vw; }
    .bar-stage { top: 40%; }
    .hero-content { padding-top: 8rem; }
    .main-title, .side-title { font-size: 4rem; }
    .hero-right { align-items: center; text-align: center; }
    .side-title { align-self: center; text-align: center; }
}
```

## The interactions / animation logic

This is the entire `<script>` block, placed before `</body>`. Reproduce it exactly.

```js
const bar = document.querySelector('#product-bar');
const ingFG = document.querySelector('.ingredients-container');
const ingBG = document.querySelector('.ingredients-container-bg');
const flakesBG = document.querySelector('.flakes-container');
const allIngredients = document.querySelectorAll('.ingredient');
const cards = document.querySelectorAll('.card');
let isSwitching = false;
let switchSpin = 0;

const BARS = {
    malina: 'BAR_MALINA_PNG',
    datle: 'BAR_DATLE_PNG'
};

const INGREDIENTS = {
    malina: ['RASPBERRY_PNG', 'CRANBERRY_PNG', 'COCONUT_PNG'],
    datle: ['DATE_PNG', 'FIG_PNG', 'ALMOND_PNG']
};

const THEMES = {
    malina: { inner: '#8a1f3d', mid: '#4a1233', outer: '#14040e' },
    datle: { inner: '#6b3a1f', mid: '#3a1d12', outer: '#120805' }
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

    // 1. Background Animation
    const t = THEMES[flavor];
    gsap.to(body, {
        '--bg-inner': t.inner,
        '--bg-mid': t.mid,
        '--bg-outer': t.outer,
        duration: 1.5,
        ease: 'power2.inOut'
    });

    // 2. Bar Spin Animation (360 spin + blur, swap at peak, settle to 720)
    const spinObj = { val: 0, blur: 0 };
    gsap.to(spinObj, {
        val: 360,
        blur: 15,
        duration: 0.6,
        ease: 'power2.in',
        onUpdate: () => {
            switchSpin = spinObj.val;
            bar.style.filter = `blur(${spinObj.blur}px) drop-shadow(0 40px 60px rgba(0,0,0,0.45))`;
        },
        onComplete: () => {
            body.classList.toggle('datle-theme', flavor === 'datle');
            bar.src = BARS[flavor];

            gsap.to(spinObj, {
                val: 720,
                blur: 0,
                duration: 1.5,
                ease: 'back.out(0.7)',
                onUpdate: () => {
                    switchSpin = spinObj.val;
                    bar.style.filter = `blur(${spinObj.blur}px) drop-shadow(0 40px 60px rgba(0,0,0,0.45))`;
                },
                onComplete: () => {
                    switchSpin = 0;
                    bar.style.filter = '';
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

    // Tilt the bar toward the cursor + switch spin (Y axis)
    const rotY = (currentMouse.x * 40) + switchSpin;
    const rotX = -(currentMouse.y * 20);
    bar.style.transform = `rotateY(${rotY}deg) rotateX(${rotX}deg) rotateZ(-12deg)`;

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

// Rising oat flakes generator
const particlesContainer = document.getElementById('particles-container');
function createParticle() {
    if (!particlesContainer) return;
    const p = document.createElement('img');
    p.src = Math.random() > 0.3 ? 'OAT_FLAKE_PNG' : 'CHIA_PNG';
    p.className = 'particle-img';
    p.style.width = Math.random() * 20 + 10 + 'px';
    p.style.height = 'auto';
    p.style.left = Math.random() * 100 + '%';
    p.style.bottom = '-50px';
    p.style.opacity = Math.random() * 0.4 + 0.2;

    const duration = Math.random() * 6 + 4;
    p.style.animation = `floatUpImg ${duration}s linear forwards`;

    particlesContainer.appendChild(p);
    setTimeout(() => p.remove(), duration * 1000);
}
setInterval(createParticle, 400);
```

## The loader / reveal

No separate loader screen. `.hero-center` starts at `opacity: 0` and runs `animation: fadeIn 1.5s
ease-out 0.3s forwards, float 6s ease-in-out infinite` — the bar fades in over 1.5s (0.3s delay)
while bobbing ±20px forever. Particles start spawning at once (every 400ms) and the mouse-driven
`animate()` loop starts immediately.

## Fixed parameters (bake these in)

- Default theme (Malina & brusinka): `--bg-inner #8a1f3d`, `--bg-mid #4a1233`, `--bg-outer #14040e`.
- Datle theme (Datle & fíky): `--bg-inner #6b3a1f`, `--bg-mid #3a1d12`, `--bg-outer #120805`.
- Brand colors: plum `#3B0F2F`, red `#E63956`, cream `#F3EDE2`, sand `#D8C9B3`.
- Accent: cream `#F3EDE2` (nav active, plus icon bg, active card border); text on accent `#3B0F2F`.
  Red `#E63956` for the second line of both headlines ("more." / "simple.").
- Headlines: `Poppins 600`, `font-size clamp(4rem, 8vw, 10rem)`, `line-height 0.9`, `letter-spacing -0.03em`.
- Bar tilt: `rotateY(mouse.x*40 + switchSpin) rotateX(-mouse.y*20) rotateZ(-12deg)`, perspective `1200px`, lerp `0.05`.
- Spin transition: phase 1 → `360°`, `blur 15px`, `0.6s power2.in`; phase 2 → `720°`, `blur 0`, `1.5s back.out(0.7)`.
- Parallax: foreground ×60, background ×-30, flakes ×-15.
- Repulsion: radius `400px`, strength `-80`, lerp `0.1`, spin `0.2 * (1 + force*5)`.
- Ingredient float: `15px` / `6deg`, durations `[5,7,6,8,5.5,6.5,9,11,10]`.
- Implode `0.5s power2.in`, hold `0.3s`, explode to random ±100px `0.9s back.out(1.5)`.
- Particles: every `400ms`, `10–30px`, opacity `0.2–0.6`, `4–10s`, 70 % oat flakes / 30 % chia.
- Both prices `49 Kč`. Breakpoint `max-width: 1200px`.

## Assets

All images are **transparent PNG cutouts** (no background). Replace the tokens with real URLs or
relative paths:

- `LOGO_PNG` → SmartBite logo (cream/light version for dark background)
- `BAR_MALINA_PNG` → wrapper "less is more" — Malina & brusinka, front view
- `BAR_DATLE_PNG` → wrapper "keep it simple" — Datle & fíky, front view
- `RASPBERRY_PNG` → single raspberry
- `CRANBERRY_PNG` → single cranberry
- `COCONUT_PNG` → coconut piece
- `DATE_PNG` → single date
- `FIG_PNG` → half fig
- `ALMOND_PNG` → single almond
- `OAT_FLAKE_PNG` → single oat flake
- `CHIA_PNG` → small chia seed cluster
