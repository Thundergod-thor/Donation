/* ==========================================================================
   SUPPORT @ALMIGHTYGODTHOR
   GPU-Composited Scroll Dock, Reveal Observer & Lightweight Ambient Canvas
   ========================================================================== */

(() => {
    "use strict";

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ----------------------------------------------------------------------
       1. GPU-Composited Scroll Progress (scaleX) & Smooth Bottom Dock
       ---------------------------------------------------------------------- */
    const progressBar = document.getElementById("scrollProgress");
    const dock = document.getElementById("floatingDock");
    let scrollIdleTimer = null;
    let rafPending = false;
    let isScrollingState = false;

    const applyScrollFrame = () => {
        rafPending = false;

        if (progressBar) {
            const top = window.scrollY || document.documentElement.scrollTop;
            const max = document.documentElement.scrollHeight - window.innerHeight;
            const ratio = max > 0 ? Math.min(1, Math.max(0, top / max)) : 0;
            progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
        }

        if (dock && !isScrollingState) {
            isScrollingState = true;
            dock.classList.add("is-scrolling");
        }
    };

    const onScroll = () => {
        if (!rafPending) {
            rafPending = true;
            requestAnimationFrame(applyScrollFrame);
        }

        if (dock) {
            clearTimeout(scrollIdleTimer);
            scrollIdleTimer = setTimeout(() => {
                isScrollingState = false;
                dock.classList.remove("is-scrolling");
            }, 220);
        }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    applyScrollFrame();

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
        const delay = Number(el.dataset.delay || "0");
        el.style.transitionDelay = `${delay}ms`;
        el.classList.add("revealed");
        setTimeout(() => {
            el.style.transitionDelay = "0ms";
        }, delay + 680);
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
            { threshold: 0.08, rootMargin: "0px 0px -16px 0px" }
        );

        revealEls.forEach((el) => observer.observe(el));

        let revealCheckScheduled = false;
        const checkPassed = () => {
            revealCheckScheduled = false;
            const limit = window.innerHeight * 0.96;
            revealEls.forEach((el) => {
                if (el.classList.contains("revealed")) return;
                if (el.getBoundingClientRect().top <= limit) {
                    reveal(el);
                    observer.unobserve(el);
                }
            });
        };

        window.addEventListener(
            "scroll",
            () => {
                if (revealCheckScheduled) return;
                revealCheckScheduled = true;
                requestAnimationFrame(checkPassed);
            },
            { passive: true }
        );
        checkPassed();
    }

    /* ----------------------------------------------------------------------
       4. UPI Frosted Modal Controls
       ---------------------------------------------------------------------- */
    const upiModal = document.getElementById("upiModal");
    const openUpiBtn = document.getElementById("openUpiModal");
    const openUpiStepsBtn = document.getElementById("openUpiFromSteps");
    const closeUpiBtn = document.getElementById("closeUpiModal");
    const upiAppBtn = document.querySelector(".upi-app-btn");

    if (upiAppBtn && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
        upiAppBtn.classList.add("mobile-ready");
    }

    const openUpiModal = () => {
        if (!upiModal) return;
        upiModal.hidden = false;
        requestAnimationFrame(() => upiModal.classList.add("open"));
        document.body.style.overflow = "hidden";
    };

    const closeUpiModal = () => {
        if (!upiModal) return;
        upiModal.classList.remove("open");
        document.body.style.overflow = "";
        setTimeout(() => {
            if (!upiModal.classList.contains("open")) {
                upiModal.hidden = true;
            }
        }, 250);
    };

    if (openUpiBtn) openUpiBtn.addEventListener("click", openUpiModal);
    if (openUpiStepsBtn) openUpiStepsBtn.addEventListener("click", openUpiModal);
    if (closeUpiBtn) closeUpiBtn.addEventListener("click", closeUpiModal);

    if (upiModal) {
        upiModal.addEventListener("click", (event) => {
            if (event.target === upiModal) closeUpiModal();
        });
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && upiModal.classList.contains("open")) {
                closeUpiModal();
            }
        });
    }

    /* ----------------------------------------------------------------------
       5. Lightweight Ambient Motes (delta-time, pauses when tab hidden)
       ---------------------------------------------------------------------- */
    const canvas = document.getElementById("ambientCanvas");
    if (!canvas || prefersReducedMotion) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;

    const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    const palette = [
        "rgba(52, 211, 153,",
        "rgba(250, 204, 21,",
        "rgba(56, 189, 248,"
    ];

    const count = width < 640 ? 14 : 24;
    const motes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.6 + 0.6,
        vy: -(Math.random() * 16 + 7),
        vx: (Math.random() - 0.5) * 9,
        alpha: Math.random() * 0.34 + 0.12,
        color: palette[Math.floor(Math.random() * palette.length)]
    }));

    let lastTime = performance.now();
    let animId = null;

    const draw = (now) => {
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        ctx.clearRect(0, 0, width, height);

        for (const m of motes) {
            m.x += m.vx * dt;
            m.y += m.vy * dt;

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

        animId = requestAnimationFrame(draw);
    };

    const handleVisibility = () => {
        if (document.hidden) {
            if (animId) {
                cancelAnimationFrame(animId);
                animId = null;
            }
        } else if (!animId) {
            lastTime = performance.now();
            animId = requestAnimationFrame(draw);
        }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    animId = requestAnimationFrame(draw);
})();
