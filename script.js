// ===== Helpers =====
const $ = (q, ctx = document) => ctx.querySelector(q);
const $$ = (q, ctx = document) => [...ctx.querySelectorAll(q)];

// ===== Theme (persisted) =====
(() => {
  const html = document.documentElement;
  const toggle = $("#themeToggle");
  const icon = $("#themeIcon");
  const text = $("#themeText");

  const apply = (theme) => {
    html.setAttribute("data-theme", theme);
    const isDark = theme === "dark";
    if (icon) icon.textContent = isDark ? "🌙" : "☀️";
    if (text) text.textContent = isDark ? "Dark" : "Light";
  };

  const saved = localStorage.getItem("theme");
  if (saved === "light" || saved === "dark") apply(saved);

  toggle?.addEventListener("click", () => {
    const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    localStorage.setItem("theme", next);
    apply(next);
  });
})();

// ===== Mobile Nav Toggle =====
(() => {
  const navToggle = $("#navToggle");
  const navLinks = $("#navLinks");

  navToggle?.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  // Close menu when clicking a link (mobile)
  $$(".nav__link").forEach((link) => {
    link.addEventListener("click", () => {
      if (navLinks.classList.contains("open")) {
        navLinks.classList.remove("open");
        navToggle?.setAttribute("aria-expanded", "false");
      }
    });
  });
})();

// ===== Scroll progress bar =====
(() => {
  const progress = $("#progress");
  if (!progress) return;

  const onScroll = () => {
    const doc = document.documentElement;
    const scrollTop = doc.scrollTop || document.body.scrollTop;
    const height = (doc.scrollHeight || document.body.scrollHeight) - doc.clientHeight;
    const pct = height > 0 ? (scrollTop / height) * 100 : 0;
    progress.style.width = `${pct}%`;
  };

  window.addEventListener("scroll", () => requestAnimationFrame(onScroll), { passive: true });
  onScroll();
})();

// ===== Active nav link highlighting =====
(() => {
  const links = $$(".nav__link");
  const sections = links
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if (!("IntersectionObserver" in window) || sections.length === 0) return;

  const byId = new Map(sections.map((s) => [s.id, s]));
  const linkFor = (id) => links.find((a) => a.getAttribute("href") === `#${id}`);

  const io = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!visible) return;
      links.forEach((a) => a.classList.remove("active"));
      linkFor(visible.target.id)?.classList.add("active");
    },
    { rootMargin: "-35% 0px -55% 0px", threshold: [0.1, 0.25, 0.5] }
  );

  sections.forEach((s) => io.observe(s));
})();

// ===== Skill bars animation =====
(() => {
  const bars = $$(".bar");
  if (bars.length === 0) return;

  const fill = (bar) => {
    const level = bar.getAttribute("data-level") || "0";
    const span = $("span", bar);
    if (span) span.style.width = `${level}%`;
  };

  if (!("IntersectionObserver" in window)) {
    bars.forEach(fill);
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) fill(e.target);
      });
    },
    { threshold: 0.35 }
  );

  bars.forEach((b) => io.observe(b));
})();

// ===== Project filters =====
(() => {
  const tabs = $$(".tab");
  const cards = $$("#projectGrid .pcard");
  const empty = $("#projectsEmpty");

  if (tabs.length === 0 || cards.length === 0) return;

  const setActive = (btn) => {
    tabs.forEach((t) => t.classList.remove("active"));
    btn.classList.add("active");
  };

  const apply = (filter) => {
    let shown = 0;
    cards.forEach((card) => {
      const cat = card.getAttribute("data-cat");
      const show = filter === "all" || filter === cat;
      card.style.display = show ? "" : "none";
      if (show) shown += 1;
    });
    if (empty) empty.hidden = shown !== 0;
  };

  tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      setActive(btn);
      apply(btn.getAttribute("data-filter") || "all");
    });
  });

  apply("all");
})();

// ===== Contact form validation (front-end only) =====
(() => {
  const form = $("#contactForm");
  if (!form) return;

  const statusEl = $("#formStatus");
  const fields = {
    name: $("#name"),
    email: $("#email"),
    message: $("#message"),
  };

  const errorFor = (id) => $(`.error[data-for="${id}"]`);

  const setError = (id, msg) => {
    const el = errorFor(id);
    if (el) el.textContent = msg || "";
  };

  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (statusEl) statusEl.textContent = "";

    const name = fields.name?.value.trim() || "";
    const email = fields.email?.value.trim() || "";
    const message = fields.message?.value.trim() || "";

    let ok = true;

    if (!name) { setError("name", "Please enter your name."); ok = false; } else setError("name", "");
    if (!email) { setError("email", "Please enter your email."); ok = false; }
    else if (!isEmail(email)) { setError("email", "Please enter a valid email address."); ok = false; }
    else setError("email", "");
    if (!message) { setError("message", "Please enter a message."); ok = false; } else setError("message", "");

    if (!ok) return;

    // Demo only (no backend)
    if (statusEl) statusEl.textContent = "✅ Message ready! Connect this form to Formspree / EmailJS / a backend to send.";
    form.reset();
  });
})();

// ===== Footer year =====
(() => {
  const y = $("#year");
  if (y) y.textContent = String(new Date().getFullYear());
})();
