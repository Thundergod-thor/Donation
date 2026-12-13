/* ==========================================================================
   SUPPORT @ALMIGHTYGODTHOR
   Smooth Scroll, Reveal Observer & Subtle Ambient Light Motes
   ========================================================================== */

(() => {
    "use strict";

    const SPONSOR_URL = "https://github.com/sponsors/almightygodthor";
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ----------------------------------------------------------------------
       1. Scroll Progress
       ---------------------------------------------------------------------- */
    const progressBar = document.getElementById("scrollProgress");
    const updateProgress = () => {
        if (!progressBar) return;
        const top = window.scrollY || document.documentElement.scrollTop;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const pct = max > 0 ? Math.min(100, Math.max(0, (top / max) * 100)) : 0;
        progressBar.style.width = `${pct.toFixed(2)}%`;
    };

    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();

    /* ----------------------------------------------------------------------
       2. Smooth Anchor Navigation
       ---------------------------------------------------------------------- */
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener("click", (event) => {
            const id = link.getAttribute("href");
            if (!id || id === "#") return;
            const target = document.querySelector(id);
            if (!target) return;
            event.preventDefault();
            target.scrollIntoView({
                behavior: prefersReducedMotion ? "auto" : "smooth",
                block: "start"
            });
        });
    });

    /* ----------------------------------------------------------------------
       3. Scroll-Reveal Engine (with fast-scroll fallback)
       ---------------------------------------------------------------------- */
    const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));
    const reveal = (el) => {
        if (el.classList.contains("revealed")) return;
        const delay = el.dataset.delay || "0";
        el.style.transitionDelay = `${delay}ms`;
        el.classList.add("revealed");
    };

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
        revealEls.forEach(reveal);
    } else {
        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    reveal(entry.target);
                    obs.unobserve(entry.target);
                });
            },
            { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
        );

        revealEls.forEach((el) => observer.observe(el));

        const checkPassed = () => {
            const limit = window.innerHeight * 0.96;
            revealEls.forEach((el) => {
                if (el.classList.contains("revealed")) return;
                if (el.getBoundingClientRect().top <= limit) {
                    reveal(el);
                    observer.unobserve(el);
                }
            });
        };

        window.addEventListener("scroll", checkPassed, { passive: true });
        checkPassed();
    }

    /* ----------------------------------------------------------------------
       4. Copy Sponsor Link + Toast
       ---------------------------------------------------------------------- */
    const copyBtn = document.getElementById("copySponsorUrl");
    const toast = document.getElementById("toast");
    let toastTimer = null;

    const showToast = (msg) => {
        if (!toast) return;
        toast.textContent = msg;
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
    };

    if (copyBtn) {
        copyBtn.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(SPONSOR_URL);
                showToast("Sponsor link copied");
            } catch {
                showToast(SPONSOR_URL);
            }
        });
    }

    /* ----------------------------------------------------------------------
       5. Subtle Ambient Light Motes (Doomsday Green, Odin Gold, Thor Blue)
       ---------------------------------------------------------------------- */
    const canvas = document.getElementById("ambientCanvas");
    if (!canvas || prefersReducedMotion) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;

    const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    const palette = [
        "rgba(52, 211, 153,",   // Doomsday green
        "rgba(250, 204, 21,",   // Odinforce gold
        "rgba(56, 189, 248,"    // Thor blue
    ];

    const count = width < 640 ? 18 : 34;
    const motes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.8 + 0.6,
        vy: -(Math.random() * 0.28 + 0.1),
        vx: (Math.random() - 0.5) * 0.16,
        alpha: Math.random() * 0.36 + 0.12,
        color: palette[Math.floor(Math.random() * palette.length)]
    }));

    const draw = () => {
        ctx.clearRect(0, 0, width, height);

        for (const m of motes) {
            m.x += m.vx;
            m.y += m.vy;

            if (m.y < -10) {
                m.y = height + 10;
                m.x = Math.random() * width;
            }
            if (m.x < -10) m.x = width + 10;
            if (m.x > width + 10) m.x = -10;

            ctx.beginPath();
            ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
            ctx.fillStyle = `${m.color} ${m.alpha})`;
            ctx.fill();
        }

        requestAnimationFrame(draw);
    };

    requestAnimationFrame(draw);
})();
