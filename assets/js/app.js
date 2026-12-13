/* ==========================================================================
   THE ODIN FORCE — DOOMSDAY SANCTUM
   Smooth Scrolling, Scroll-Reveal Engine & Odin-Force Canvas
   ========================================================================== */

(() => {
    "use strict";

    const SPONSOR_URL = "https://github.com/sponsors/almightygodthor";
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ----------------------------------------------------------------------
       1. Scroll Progress Indicator
       ---------------------------------------------------------------------- */
    const progressBar = document.getElementById("scrollProgress");
    const updateScrollProgress = () => {
        if (!progressBar) return;
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
        progressBar.style.width = `${pct.toFixed(2)}%`;
    };

    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    updateScrollProgress();

    /* ----------------------------------------------------------------------
       2. Smooth Anchor Scrolling
       ---------------------------------------------------------------------- */
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener("click", (event) => {
            const targetId = anchor.getAttribute("href");
            if (!targetId || targetId === "#") return;
            const target = document.querySelector(targetId);
            if (!target) return;
            event.preventDefault();
            target.scrollIntoView({
                behavior: prefersReducedMotion ? "auto" : "smooth",
                block: "start"
            });
        });
    });

    /* ----------------------------------------------------------------------
       3. IntersectionObserver Scroll-Reveal Engine (with fast-scroll fallback)
       ---------------------------------------------------------------------- */
    const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));
    const revealElement = (el) => {
        if (el.classList.contains("revealed")) return;
        const delay = el.dataset.delay || "0";
        el.style.transitionDelay = `${delay}ms`;
        el.classList.add("revealed");
    };

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
        revealEls.forEach(revealElement);
    } else {
        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    revealElement(entry.target);
                    obs.unobserve(entry.target);
                });
            },
            { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
        );

        revealEls.forEach((el) => observer.observe(el));

        const revealPassedElements = () => {
            const threshold = window.innerHeight * 0.96;
            revealEls.forEach((el) => {
                if (el.classList.contains("revealed")) return;
                if (el.getBoundingClientRect().top <= threshold) {
                    revealElement(el);
                    observer.unobserve(el);
                }
            });
        };

        window.addEventListener("scroll", revealPassedElements, { passive: true });
        revealPassedElements();
    }

    /* ----------------------------------------------------------------------
       4. Copy GitHub Sponsors Link + Toast Feedback
       ---------------------------------------------------------------------- */
    const copyBtn = document.getElementById("copySponsorUrl");
    const toast = document.getElementById("toast");
    let toastTimer = null;

    const showToast = (message) => {
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove("show");
        }, 2600);
    };

    if (copyBtn) {
        copyBtn.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(SPONSOR_URL);
                showToast("GitHub Sponsors link copied to clipboard");
            } catch {
                showToast("Sponsor URL: github.com/sponsors/almightygodthor");
            }
        });
    }

    /* ----------------------------------------------------------------------
       5. Odin Force Ambient Canvas (Embers + Distant Doomsday Lightning)
       ---------------------------------------------------------------------- */
    const canvas = document.getElementById("odinCanvas");
    if (!canvas || prefersReducedMotion) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    const particleCount = width < 640 ? 24 : 46;
    const embers = Array.from({ length: particleCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2 + 0.8,
        vy: -(Math.random() * 0.45 + 0.18),
        vx: (Math.random() - 0.5) * 0.25,
        alpha: Math.random() * 0.55 + 0.2,
        gold: Math.random() > 0.48
    }));

    let lightningBolt = null;
    let nextBoltIn = 140;

    const spawnLightning = () => {
        const startX = Math.random() * width * 0.8 + width * 0.1;
        let x = startX;
        let y = 0;
        const segments = [{ x, y }];
        const steps = 8 + Math.floor(Math.random() * 6);
        for (let i = 0; i < steps; i++) {
            x += (Math.random() - 0.5) * 90;
            y += height / (steps + 2);
            segments.push({ x, y });
        }
        lightningBolt = {
            segments,
            life: 1
        };
    };

    const tick = () => {
        ctx.clearRect(0, 0, width, height);

        // Draw floating Odin Force embers
        for (const p of embers) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.y < -12) {
                p.y = height + 12;
                p.x = Math.random() * width;
            }
            if (p.x < -12) p.x = width + 12;
            if (p.x > width + 12) p.x = -12;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = p.gold
                ? `rgba(245, 196, 81, ${p.alpha})`
                : `rgba(92, 225, 255, ${p.alpha})`;
            ctx.shadowBlur = 10;
            ctx.shadowColor = p.gold ? "rgba(245, 196, 81, 0.7)" : "rgba(92, 225, 255, 0.7)";
            ctx.fill();
        }
        ctx.shadowBlur = 0;

        // Occasional distant lightning arc
        nextBoltIn -= 1;
        if (nextBoltIn <= 0 && !lightningBolt) {
            spawnLightning();
            nextBoltIn = 220 + Math.floor(Math.random() * 260);
        }

        if (lightningBolt) {
            ctx.beginPath();
            lightningBolt.segments.forEach((pt, idx) => {
                if (idx === 0) ctx.moveTo(pt.x, pt.y);
                else ctx.lineTo(pt.x, pt.y);
            });
            ctx.strokeStyle = `rgba(145, 232, 255, ${lightningBolt.life * 0.42})`;
            ctx.lineWidth = 1.6;
            ctx.shadowBlur = 18;
            ctx.shadowColor = "rgba(92, 225, 255, 0.85)";
            ctx.stroke();
            ctx.shadowBlur = 0;

            lightningBolt.life -= 0.06;
            if (lightningBolt.life <= 0) {
                lightningBolt = null;
            }
        }

        requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
})();
