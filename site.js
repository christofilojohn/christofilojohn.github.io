// Shared by index.html, projects.html and gallery.html

// ---------- Mobile menu ----------
const menuBtn = document.getElementById('menuBtn');
const navLinks = document.getElementById('navLinks');
menuBtn.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    menuBtn.querySelector('i').className = navLinks.classList.contains('open') ? 'fas fa-times' : 'fas fa-bars';
});
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuBtn.querySelector('i').className = 'fas fa-bars';
}));

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Reveal on scroll ----------
const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (e.isIntersecting) {
            e.target.classList.add('visible');
            observer.unobserve(e.target);
        }
    });
}, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// ---------- Lightbox ----------
if (document.getElementById('lightbox')) {
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    document.querySelectorAll('.gallery-item').forEach(item => {
        item.addEventListener('click', () => {
            lightboxImg.src = item.querySelector('img').src;
            lightboxImg.alt = item.dataset.title || '';
            lightbox.classList.add('show');
            document.body.style.overflow = 'hidden';
        });
    });
    function closeLightbox() {
        lightbox.classList.remove('show');
        document.body.style.overflow = '';
    }
    lightbox.addEventListener('click', closeLightbox);
    document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });
}

// ---------- Contact background: a drifting federated network ----------
// Nodes drift and link up when close; "model updates" travel along the links.
(function () {
    const canvas = document.getElementById('contactNet');
    if (!canvas) return;
    const card = canvas.parentElement;
    const ctx = canvas.getContext('2d');
    let w, h, dpr, nodes = [], packets = [], running = false, mouse = null;

    function colors() {
        const cs = getComputedStyle(document.documentElement);
        return { a: cs.getPropertyValue('--accent').trim(), b: cs.getPropertyValue('--accent-2').trim() };
    }
    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = card.clientWidth; h = card.clientHeight;
        canvas.width = w * dpr; canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const count = Math.round(Math.min(46, Math.max(18, w * h / 9000)));
        nodes = Array.from({ length: count }, () => ({
            x: Math.random() * w, y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
            r: 1.6 + Math.random() * 2.2, alt: Math.random() < 0.35
        }));
        packets = [];
    }
    const linkDist = () => Math.min(170, w / 5);

    function frame() {
        if (!running) return;
        const c = colors(), L = linkDist();
        ctx.clearRect(0, 0, w, h);
        for (const n of nodes) {
            n.x += n.vx; n.y += n.vy;
            if (n.x < 0 || n.x > w) n.vx *= -1;
            if (n.y < 0 || n.y > h) n.vy *= -1;
        }
        ctx.lineWidth = 1;
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const p = nodes[i], q = nodes[j];
                const d = Math.hypot(p.x - q.x, p.y - q.y);
                if (d < L) {
                    ctx.globalAlpha = (1 - d / L) * 0.45;
                    ctx.strokeStyle = p.alt ? c.b : c.a;
                    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
                    if (Math.random() < 0.0016 && packets.length < 14) packets.push({ p, q, t: 0 });
                }
            }
            if (mouse) {
                const p = nodes[i], d = Math.hypot(p.x - mouse.x, p.y - mouse.y);
                if (d < L * 1.3) {
                    ctx.globalAlpha = (1 - d / (L * 1.3)) * 0.7;
                    ctx.strokeStyle = c.a;
                    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
                }
            }
        }
        for (const n of nodes) {
            ctx.globalAlpha = 0.85;
            ctx.fillStyle = n.alt ? c.b : c.a;
            ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
        }
        packets = packets.filter(k => k.t <= 1);
        for (const k of packets) {
            k.t += 0.012;
            const x = k.p.x + (k.q.x - k.p.x) * k.t, y = k.p.y + (k.q.y - k.p.y) * k.t;
            ctx.globalAlpha = 1;
            ctx.fillStyle = c.a;
            ctx.shadowColor = c.a; ctx.shadowBlur = 10;
            ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2); ctx.fill();
            ctx.shadowBlur = 0;
        }
        ctx.globalAlpha = 1;
        requestAnimationFrame(frame);
    }

    resize();
    new ResizeObserver(resize).observe(card);
    card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
    });
    card.addEventListener('pointerleave', () => { mouse = null; });

    if (reduceMotion) { running = true; frame(); running = false; return; }
    new IntersectionObserver(([e]) => {
        const was = running; running = e.isIntersecting;
        if (running && !was) requestAnimationFrame(frame);
    }).observe(card);
})();

// ---------- Scroll to top ----------
const toTop = document.getElementById('toTop');
window.addEventListener('scroll', () => {
    toTop.classList.toggle('show', window.scrollY > 600);
}, { passive: true });
toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
