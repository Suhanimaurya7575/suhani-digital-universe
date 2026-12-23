import { useEffect, useMemo, useRef, useState } from "react";
import { BODIES } from "../data/planetConfig";

import { THEMES } from "../data/planetThemes";
import "./PlanetInfoPanel.css";
import "./SunPage.css";
import VenusBook from "./VenusBook";
import "./EarthPage.css";
import EarthPage from "./EarthPage";
import MarsPage from "./MarsPage";
import Jupiter from "./Jupiter";
import Saturn from "./Saturn";
import Uranus from "./Uranus";
import Neptune from "./Neptune";
import {
  PLANET_INFO,
  PROFILE,
  TECH_CATEGORIES,
} from "../data/portfolioData";



import { createPortal } from "react-dom";

const delay = (i, step = 70) => ({
  animationDelay: `${i * step}ms`,
});

/* ---------- SMALL HELPERS ---------- */

/* ---------- TEXT SCRAMBLE / DECODE ---------- */

const SCRAMBLE_SET = "!<>-_\\/[]{}=+*^?#%&0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const randChar = () => SCRAMBLE_SET[(Math.random() * SCRAMBLE_SET.length) | 0];
const maskText = (s) =>
  Array.from(s).map((c) => (c === " " ? c : randChar())).join("");

/* Returns the text as it is at this moment of the decode:
   random symbols first, then each letter locks in left -> right. */
function useScramble(text, { startAt = 0, duration, active = true } = {}) {
  const reduce =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const [out, setOut] = useState(() => (reduce || !active ? text : maskText(text)));

  useEffect(() => {
    if (reduce || !active) {
      setOut(text);
      return undefined;
    }

    const chars = Array.from(text);
    const total = duration ?? Math.min(1800, 500 + chars.length * 40);
    const lockAt = chars.map((_, i) => (i / chars.length) * total + Math.random() * 300);
    let timer = 0;

    setOut(maskText(text));

    const t0 = setTimeout(() => {
      const t = performance.now();
      timer = setInterval(() => {
        const el = performance.now() - t;
        let done = true;
        const next = chars
          .map((c, i) => {
            if (c === " " || el >= lockAt[i]) return c;
            done = false;
            return randChar();
          })
          .join("");
        setOut(done ? text : next);
        if (done) clearInterval(timer);
      }, 40);
    }, startAt);

    return () => {
      clearTimeout(t0);
      clearInterval(timer);
    };
  }, [text, startAt, duration, active, reduce]);

  return out;
}

function ScrambleText({ text, startAt = 0, active = true, duration, className = "" }) {
  const shown = useScramble(text, { startAt, active, duration });
  return (
    <span className={className} aria-label={text}>
      <span aria-hidden="true">{shown}</span>
    </span>
  );
}

function Counter({ to, decimals = 0 }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let raf;
    const start = performance.now();
    const duration = 1400;

    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      setValue(to * (1 - Math.pow(1 - p, 3)));

      if (p < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);

  return <>{value.toFixed(decimals)}</>;
}

function CopyButton({ value }) {
  const [state, setState] = useState("idle");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setState("done");
    } catch {
      setState("fail");
    }

    setTimeout(() => setState("idle"), 1800);
  };

  return (
    <button type="button" className="copy-btn" onClick={copy}>
      {state === "done"
        ? "Copied ✓"
        : state === "fail"
        ? "Press Ctrl+C"
        : "Copy"}
    </button>
  );
}

function Typewriter({ text, startDelay = 900, speed = 42 }) {
  const reduce =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const [count, setCount] = useState(reduce ? text.length : 0);

  useEffect(() => {
    if (reduce) return undefined;
    let timer;
    const t0 = setTimeout(() => {
      timer = setInterval(() => {
        setCount((c) => {
          if (c + 1 >= text.length) clearInterval(timer);
          return Math.min(c + 1, text.length);
        });
      }, speed);
    }, startDelay);

    return () => {
      clearTimeout(t0);
      clearInterval(timer);
    };
  }, [text, startDelay, speed, reduce]);

  return (
    <span aria-label={text}>
      <span aria-hidden="true" className={count < text.length ? "sun-type-caret" : ""}>
        {text.slice(0, count)}
        {count < text.length ? maskText(text.slice(count, count + 4)) : ""}
      </span>
    </span>
  );
}

/* Heading typewriter: letters one by one with a caret.
   The full text stays invisible so the space is reserved (no layout shift). */
function TitleTypewriter({ text, startDelay = 300, speed = 75 }) {
  const reduce =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const [count, setCount] = useState(reduce ? text.length : 0);

  useEffect(() => {
    if (reduce) {
      setCount(text.length);
      return undefined;
    }

    setCount(0);
    let timer;
    const t0 = setTimeout(() => {
      timer = setInterval(() => {
        setCount((c) => {
          if (c + 1 >= text.length) clearInterval(timer);
          return Math.min(c + 1, text.length);
        });
      }, speed);
    }, startDelay);

    return () => {
      clearTimeout(t0);
      clearInterval(timer);
    };
  }, [text, startDelay, speed, reduce]);

  return (
    <span className="tw-title" aria-label={text}>
      <span className="tw-ghost" aria-hidden="true">{text}</span>
      <span className="tw-live" aria-hidden="true">
        {text.slice(0, count)}
        <span className="tw-caret" />
      </span>
    </span>
  );
}

function HoverLetters({ text, className = "" }) {
  return (
    <span className={className}>
      {Array.from(text).map((char, index) => (
        <span
          className="sun-hover-letter"
          key={index}
          style={{ "--letter-index": index }}
          aria-hidden="true"
        >
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
      <span className="sr-only">{text}</span>
    </span>
  );
}

/* name: every letter is its own span so it can stretch on its own */
function StretchText({ text, startAt = 0 }) {
  const shown = useScramble(text, { startAt, duration: 800 });

  return (
    <span className="fx-elastic" aria-label={text}>
      {Array.from(shown).map((char, i) => (
        <span
          className="sun-stretch-letter"
          key={i}
          style={{ "--li": i }}
          aria-hidden="true"
        >
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </span>
  );
}

/* effect: "rot3d" (3D rotation letters) | "domino" (falling domino letters) */
function KineticText({
  text,
  className = "",
  mode = "letters",
  effect = "rot3d",
  startAt = 0,
  active = true,
}) {
  const shown = useScramble(text, { startAt, active });
  const cls = effect === "domino" ? "sun-domino" : "sun-rot3d";
  const charCls = effect === "domino" ? "sun-domino-char" : "sun-rot3d-char";

  if (mode === "words") {
    return (
      <span className={`sun-kinetic-text ${className}`} aria-label={text}>
        {shown.split(" ").map((word, i) => (
          <span className="sun-kinetic-word" key={i}>
            <span style={{ "--char-delay": `${i * 90}ms` }} aria-hidden="true">
              {word}
            </span>{" "}
          </span>
        ))}
      </span>
    );
  }

  return (
    <span className={`${cls} ${className}`} aria-label={text}>
      {Array.from(shown).map((char, i) => (
        <span
          className={charCls}
          key={i}
          style={{ "--char-delay": `${i * (effect === "domino" ? 70 : 45)}ms` }}
          aria-hidden="true"
        >
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </span>
  );
}

/* ---------- SUN: ember particles (burst from the centre, then drift) ---------- */

const EMBER_COLORS = ["255,179,92", "255,224,160", "255,130,50", "255,244,224"];

function SunEmbers() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = performance.now();
    let particles = [];

    const spawn = (burst) => {
      const angle = Math.random() * Math.PI * 2;
      const speed = burst ? 5 + Math.random() * 11 : 0;
      return {
        x: burst ? w * 0.5 : Math.random() * w,
        y: burst ? h * 0.45 : Math.random() * h,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        // gentle ambient drift (mostly upward, like rising embers)
        dx: (Math.random() - 0.5) * 0.25,
        dy: -(0.12 + Math.random() * 0.4),
        r: 0.6 + Math.random() * 2.2,
        c: EMBER_COLORS[(Math.random() * EMBER_COLORS.length) | 0],
        a: 0.35 + Math.random() * 0.6,
        tw: 0.6 + Math.random() * 1.8,
        ph: Math.random() * Math.PI * 2,
      };
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const count = reduce ? 0 : Math.min(130, Math.max(50, Math.round((w * h) / 14000)));
    particles = Array.from({ length: count }, () => spawn(true));

    const frame = (now) => {
      const dt = Math.min((now - last) / 16.67, 2.5);
      last = now;
      const t = now / 1000;

      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        // burst velocity fades into the slow drift
        p.vx += (p.dx - p.vx) * 0.025 * dt;
        p.vy += (p.dy - p.vy) * 0.025 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        if (p.x < -20 || p.x > w + 20 || p.y < -20 || p.y > h + 20) {
          // recycle as a calm ambient ember from the bottom
          particles[i] = { ...spawn(false), y: h + 10 };
          continue;
        }

        const alpha = p.a * (0.55 + 0.45 * Math.sin(t * p.tw + p.ph));
        ctx.fillStyle = `rgba(${p.c}, ${alpha * 0.18})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(${p.c}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(frame);
    };

    if (!reduce) raf = requestAnimationFrame(frame);

    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="sun-embers" aria-hidden="true" />;
}

/* ---------- SUN: CINEMATIC WELCOME ---------- */

const PORTRAIT_SRC = "/images/suhani.webp";

/* where each planet "flies in" from (px offset from its final position) */
const FLY_FROM = [
  ["-140px", "-220px"],
  ["90px", "-260px"],
  ["-60px", "-200px"],
  ["150px", "-240px"],
  ["-110px", "-210px"],
  ["60px", "-270px"],
  ["-150px", "-230px"],
  ["110px", "-250px"],
];

/* ms when line k of card i appears — mirrors --stride 1.5s, --draw 1.1s, --step .16s in the CSS */
const cardAt = (i, k) =>
  (i * 1.5 + (0.85 + (i % 4) * 0.1) + 1.1) * 1000 + k * 160;

const rise = (seconds) => ({ "--d": `${seconds}s` });

function SunView({ info, onWarp }) {
  const gridRef = useRef(null);
  const stageRef = useRef(null);
  const [live, setLive] = useState(false);

  /* cursor on the photo -> whole page turns black & white */
  const setMono = (on) =>
    stageRef.current?.closest(".info-screen")?.classList.toggle("is-mono", on);

  useEffect(() => {
    const screen = stageRef.current?.closest(".info-screen");
    return () => screen?.classList.remove("is-mono");
  }, []);

  /* keyboard shortcuts: 1-8 jump to a planet */
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      const n = Number(e.key);
      if (n >= 1 && n <= info.legend.length) onWarp(info.legend[n - 1].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [info.legend, onWarp]);

  /* card tilt + cursor spotlight (mouse only) */
  const onCardMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--ry", `${((px - 0.5) * 10).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${((0.5 - py) * 10).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
  };

  const onCardLeave = (e) => {
    e.currentTarget.style.removeProperty("--rx");
    e.currentTarget.style.removeProperty("--ry");
  };

  /* One observer: start the planet sequence once, when the grid scrolls into view.
     Remounting SunView (Replay) resets `live` and creates a fresh observer. */
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return undefined;

    if (typeof IntersectionObserver === "undefined") {
      setLive(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLive(true);
          observer.disconnect();
        }
      },
      {
        root: grid.closest(".info-content"),
        rootMargin: "0px 0px -10% 0px",
        threshold: 0.1,
      }
    );

    observer.observe(grid);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="sun-universe">
      {/* LEFT: PORTRAIT (hover = pencil sketch) */}

      <div className="sun-portrait-side">
        <div className="sun-portrait-glow" />

        <div
          className="sun-portrait-stage"
          ref={stageRef}
          onPointerEnter={() => setMono(true)}
          onPointerLeave={() => setMono(false)}
          onFocus={() => setMono(true)}
          onBlur={() => setMono(false)}
          tabIndex={0}
          aria-label={`${PROFILE.name} — hover or focus to see a pencil sketch`}
        >
          <img
            className="sun-photo sun-photo-base"
            src={PORTRAIT_SRC}
            alt={PROFILE.name}
            draggable={false}
          />

          <div className="sun-sketch" aria-hidden="true">
            <img
              className="sun-photo sun-sketch-gray"
              src={PORTRAIT_SRC}
              alt=""
              draggable={false}
            />
            <img
              className="sun-photo sun-sketch-lines"
              src={PORTRAIT_SRC}
              alt=""
              draggable={false}
            />
          </div>
        </div>

        <div className="sun-portrait-overlay" />

        <span className="sun-portrait-label"></span>
      </div>

      {/* RIGHT: PROFILE */}

      <div className="sun-profile-side">
        <div className="sun-profile-content">
          <span className="sun-welcome sun-rise" style={rise(0.3)}>
            <KineticText text="Welcome to Suhani Maurya's Solar Universe" startAt={500} />
          </span>

          <div className="sun-name-reveal sun-rise" style={rise(0.6)}>
            <StretchText text="SUHANI MAURYA" startAt={700} />
          </div>

          <h2 className="sun-role-reveal sun-rise" style={rise(0.8)}>
            <Typewriter text={PROFILE.title} />
          </h2>

          <p className="sun-location sun-rise" style={rise(0.95)}>
            ◉ <ScrambleText text={PROFILE.location} startAt={1000} />
          </p>

          <p className="sun-intro-reveal sun-rise" style={rise(1.1)}>
            <KineticText text={info.intro} mode="words" startAt={1150} />
          </p>

          <div className="sun-stat-grid">
            {info.stats.map((stat, index) => (
              <div
                className="sun-stat-card"
                key={stat.label}
                style={{ "--item-index": index }}
              >
                <strong>
                  <Counter to={stat.value} decimals={stat.decimals || 0} />
                </strong>

                <span>
                  <ScrambleText text={stat.label} startAt={1300 + index * 130} />
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FULL-WIDTH PLANET SHOWCASE */}

      <section className={`sun-explore ${live ? "is-live" : ""}`}>
        <div className="sun-section-heading">
          <span></span>
          <h2>
            <KineticText text="Explore My Universe" active={live} />
          </h2>
          <span></span>
        </div>

        <p className="sun-section-subtitle">
          <ScrambleText text="Eight planets · Eight chapters of my journey" active={live} />
        </p>

        <div className="sun-planet-grid" ref={gridRef}>
          {info.legend.map((planet, index) => {
            const body = BODIES.find((item) => item.id === planet.id);
            const [fx, fy] = FLY_FROM[index % FLY_FROM.length];
            const texture = body?.texture;

            return (
              <button
                type="button"
                key={planet.id}
                className={`sun-planet-card sun-card-${planet.id}`}
                style={{
                  "--i": index,
                  "--move": `${(0.85 + (index % 4) * 0.1).toFixed(2)}s`,
                  "--fx": fx,
                  "--fy": fy,
                  "--planet-color": THEMES[planet.id]?.accent || body?.color,
                  ...(texture ? { "--planet-texture": `url("${texture}")` } : {}),
                }}
                onClick={() => onWarp(planet.id)}
                onPointerMove={onCardMove}
                onPointerLeave={onCardLeave}
                aria-keyshortcuts={String(index + 1)}
              >
                <span className="sun-planet-orb" aria-hidden="true">
                  <span className="sun-planet-body">
                    {planet.id === "saturn" && (
                      <span className="sun-planet-ring sun-ring-back" />
                    )}
                    <span className="sun-planet-core" />
                    {planet.id === "saturn" && (
                      <span className="sun-planet-ring sun-ring-front" />
                    )}
                  </span>
                </span>

                <span className="sun-planet-num">
                  <ScrambleText
                    text={`PLANET ${String(index + 1).padStart(2, "0")}`}
                    startAt={cardAt(index, 0)}
                    active={live}
                  />
                </span>

                <strong className="sun-planet-name">
                  <KineticText
                    text={planet.name}
                    effect="domino"
                    startAt={cardAt(index, 1)}
                    active={live}
                  />
                </strong>

                <span className="sun-planet-cat">
                  <ScrambleText
                    text={String(planet.stores || body?.category || "")}
                    startAt={cardAt(index, 2)}
                    active={live}
                  />
                </span>

                {planet.description && (
                  <span className="sun-planet-desc">
                    <ScrambleText
                      text={planet.description}
                      startAt={cardAt(index, 3)}
                      active={live}
                    />
                  </span>
                )}

                <span className="sun-planet-arrow">
                  <ScrambleText text="EXPLORE ↗" startAt={cardAt(index, 4)} active={live} />
                </span>
              </button>
            );
          })}
        </div>

        <p className="sun-footer-text">
          <ScrambleText
            text="SELECT A PLANET TO DISCOVER MORE · OR PRESS 1–8"
            startAt={14400}
            active={live}
          />
        </p>
      </section>
    </div>
  );
}

/* ---------- MERCURY: skill logos + cursor ripples ---------- */

const DEVICON = (slug) =>
  `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${slug}/${slug}-original.svg`;

/* [match, devicon slug, short label if the icon can't load, dark icon needs inverting] */
const SKILL_ICON_MAP = [
  [/^javascript/i, "javascript", "JS"],
  [/^python/i, "python", "PY"],
  [/^java\b/i, "java", "JV"],
  [/^html/i, "html5", "H5"],
  [/^css/i, "css3", "C3"],
  [/^react/i, "react", "Re"],
  [/^bootstrap/i, "bootstrap", "Bs"],
  [/^tailwind/i, "tailwindcss", "Tw"],
  [/^vite/i, "vitejs", "Vi"],
  [/^node/i, "nodejs", "No"],
  [/^express/i, "express", "Ex", true],
  [/^rest/i, null, "API"],
  [/^mongo/i, "mongodb", "Mo"],
  [/^mysql/i, "mysql", "My"],
  [/^git$/i, "git", "Git"],
  [/^github/i, "github", "GH", true],
  [/^vs ?code/i, "vscode", "VS"],
  [/^postman/i, "postman", "Pm"],
];

function skillIcon(name) {
  const hit = SKILL_ICON_MAP.find(([re]) => re.test(name));
  if (!hit) return { name, src: null, short: name.slice(0, 2), dark: false };
  const [, slug, short, dark] = hit;
  return { name, src: slug ? DEVICON(slug) : null, short, dark: !!dark };
}

/* Logo that sits in front of every skill name in the terminal */
function SkillIcon({ name }) {
  const d = useMemo(() => skillIcon(name), [name]);
  const [failed, setFailed] = useState(false);

  if (!d.src || failed) {
    return (
      <span className="t-ico t-ico-text" aria-hidden="true">
        {d.short}
      </span>
    );
  }

  return (
    <img
      className={`t-ico ${d.dark ? "is-dark" : ""}`}
      src={d.src}
      alt=""
      loading="lazy"
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
}

/* Wherever the cursor moves, soft water ripples spread across the background.
   They sit behind the content, so everything stays readable. */
function RippleTrail() {
  const anchor = useRef(null);

  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const screen = anchor.current?.closest(".info-screen");
    if (!screen || reduce) return undefined;

    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none";

    /* sit right after the background, and lift the content above the ripples */
    const layout = screen.querySelector(".info-layout");
    const liftLayout = layout && getComputedStyle(layout).position === "static";
    if (layout) {
      screen.insertBefore(canvas, layout);
      if (liftLayout) {
        layout.style.position = "relative";
        layout.style.zIndex = "1";
      }
    } else {
      screen.appendChild(canvas);
    }

    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rgb = getComputedStyle(screen).getPropertyValue("--rgb").trim() || "255, 255, 255";

    const DUR = 1600; // ms one ring takes to spread and vanish
    const RINGS = 3; // rings per ripple
    const GAP = 150; // ms between rings
    const MAX_R = 95; // px
    const ripples = [];
    let w = 0;
    let h = 0;
    let raf = 0;

    const resize = () => {
      const r = screen.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const frame = (now) => {
      ctx.clearRect(0, 0, w, h);

      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const rp = ripples[i];
        const age = now - rp.born;

        if (age > DUR + GAP * RINGS) {
          ripples.splice(i, 1);
          continue;
        }

        for (let k = 0; k < RINGS; k += 1) {
          const t = age - k * GAP;
          if (t < 0 || t > DUR) continue;

          const p = t / DUR;
          const ease = 1 - Math.pow(1 - p, 3); // fast start, gentle finish
          const r = 6 + ease * (MAX_R - k * 16);
          const fade = (1 - p) * (1 - p);

          if (k === 0) {
            ctx.beginPath();
            ctx.arc(rp.x, rp.y, r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${rgb}, ${0.06 * fade})`;
            ctx.fill();
          }

          ctx.beginPath();
          ctx.arc(rp.x, rp.y, r, 0, Math.PI * 2);
          ctx.lineWidth = 0.6 + 2 * (1 - p);
          ctx.strokeStyle = `rgba(${rgb}, ${(0.55 - k * 0.14) * fade})`;
          ctx.stroke();

          /* thin bright edge on the leading ring only */
          if (k === 0) {
            ctx.lineWidth = 0.7;
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.3 * fade})`;
            ctx.stroke();
          }
        }
      }

      if (ripples.length) {
        raf = requestAnimationFrame(frame);
      } else {
        raf = 0;
        ctx.clearRect(0, 0, w, h);
      }
    };

    let lastX = -999;
    let lastY = -999;
    let lastT = 0;

    const onMove = (e) => {
      const now = performance.now();
      const r = screen.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (Math.hypot(x - lastX, y - lastY) < 45 || now - lastT < 30) return;
      lastX = x;
      lastY = y;
      lastT = now;

      ripples.push({ x, y, born: now });
      if (ripples.length > 14) ripples.shift();
      if (!raf) raf = requestAnimationFrame(frame);
    };

    screen.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(raf);
      screen.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", resize);
      canvas.remove();
      if (layout && liftLayout) {
        layout.style.position = "";
        layout.style.zIndex = "";
      }
    };
  }, []);

  return <span ref={anchor} hidden />;
}

/* ---------- MERCURY: TERMINAL ---------- */

/* stagger index -> CSS variable (the CSS turns it into a delay) */
const k = (n) => ({ "--k": n });

function MercuryView({ info }) {
  const stageRef = useRef(null);
  const termRef = useRef(null);

 const groups = TECH_CATEGORIES.filter(
  (c) => c.name !== "Core Concepts"
);

  /* measure the real box so the arrows match its width / height exactly */
  useEffect(() => {
    const stage = stageRef.current;
    const term = termRef.current;
    if (!stage || !term) return undefined;

    const measure = () => {
      stage.style.setProperty("--bl", `${term.offsetLeft}px`);
      stage.style.setProperty("--bt", `${term.offsetTop}px`);
      stage.style.setProperty("--bw", `${term.offsetWidth}px`);
      stage.style.setProperty("--bh", `${term.offsetHeight}px`);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(term);
    return () => ro.disconnect();
  }, []);

  return (
    <>
      <RippleTrail />

      <div className="mx-stage" ref={stageRef}>
        {/* two arrows overlap on the bottom border; one sweeps like a clock hand */}
        <div className="mx-arrows" aria-hidden="true">
          <span className="mx-arm mx-arm-a" />
          <span className="mx-arm mx-arm-b" />
          <span className="mx-pivot" />
          {/* live angle readout: 0° -> 90°, then hides */}
          <span className="mx-deg" />
        </div>

        <div className="term" ref={termRef}>
          <div className="term-bar">
            <i />
            <i />
            <i />
            <span></span>
          </div>

          <div className="term-body">
            <p className="t-cmd" style={k(0)}>$ load --all-skills</p>

            <p className="t-out" style={k(1)}>
              &gt; {info.skills.length} modules loaded successfully
            </p>

            {groups.map((g, gi) => (
              <div className="t-group" key={g.name}>
                <p className="t-cmd" style={k(2 + gi * 6)}>
                  $ ls {g.name.toLowerCase()}/
                </p>

                <div>
                  {g.items.map((s, i) => (
                    <span className="t-chip" key={s} style={k(3 + gi * 6 + i)}>
                      <SkillIcon name={s} />
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ))}

            <p className="t-cmd t-end" style={k(40)}>
              $ <span className="t-cursor" />
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

/* ---------- VENUS: EDUCATION ---------- */

function VenusView(props) {
  return <VenusBook {...props} />;
}
/* ---------- EARTH: PROJECTS ---------- */


/* ---------- EARTH: PROJECTS ---------- */

function EarthView(props) {
  return <EarthPage {...props} />;
}
/* ---------- JUPITER: ACHIEVEMENTS ---------- */

/* ---------- JUPITER: ACHIEVEMENT COMMAND CENTER ---------- */

function JupiterView({ onClose, onWarp, prevId, nextId }) {
  const nameOf = (id) => BODIES.find((b) => b.id === id)?.name;

  return (
    <Jupiter
      onBack={onClose}
      onPrevious={() => onWarp(prevId)}
      onNext={() => onWarp(nextId)}
      prevName={nameOf(prevId)}
      nextName={nameOf(nextId)}
    />
  );
}
/* ---------- SATURN: EXTRA CURRICULAR ACTIVITIES ---------- */

function SaturnView({ onClose, onWarp, prevId, nextId }) {
  const nameOf = (id) => BODIES.find((b) => b.id === id)?.name;

  return (
    <Saturn
      onBack={onClose}
      onPrevious={() => onWarp(prevId)}
      onNext={() => onWarp(nextId)}
      prevName={nameOf(prevId)}
      nextName={nameOf(nextId)}
    />
  );
}

/* ---------- URANUS: FROZEN ICE PROFILE ---------- */

function UranusView({ info, onClose, onWarp, onReplay, prevId, nextId }) {
  const nameOf = (id) => BODIES.find((b) => b.id === id)?.name;

  return (
    <Uranus
      info={info}
      onClose={onClose}
      onWarp={onWarp}
      onReplay={onReplay}
      prevName={nameOf(prevId)}
      nextName={nameOf(nextId)}
    />
  );
}



/* ---------- VIEW MAPPING ---------- */

const VIEWS = {
  sun: SunView,
  mercury: MercuryView,
  venus: VenusView,
  earth: EarthView,
  mars: MarsPage,
  jupiter: JupiterView,
  saturn: SaturnView,
  uranus: UranusView,
  neptune: Neptune,
};
/* ---------- MAIN PANEL ---------- */

export default function PlanetInfoPanel({
  planetId,
  onClose,
  onReplay,
  onWarp,
  tour,
  onStopTour,
  standalone = false,
}) {
  /* hooks first (before any early return) */
  const contentRef = useRef(null);
  const [sunReplay, setSunReplay] = useState(0);

  const info = PLANET_INFO[planetId];
  const theme = THEMES[planetId];
  const View = VIEWS[planetId];

  if (!info || !theme || !View) return null;

  const idx = BODIES.findIndex((b) => b.id === planetId);
  const body = BODIES[idx];

  const prev = BODIES[(idx - 1 + BODIES.length) % BODIES.length];
  const next = BODIES[(idx + 1) % BODIES.length];

  /* Sun: restart the page's own entrance + planet sequence (by remounting
     the view), then run the app-level replay exactly as before. */
  const handleReplay = () => {
      if (planetId === "sun" || planetId === "venus" || planetId === "earth" || planetId === "mars") {
      contentRef.current?.scrollTo({ top: 0 });
      setSunReplay((n) => n + 1);
    }
    onReplay?.();
  };

  return (
    <section
      className={`info-screen theme-${planetId} ${
        standalone ? "is-standalone" : ""
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={info.title}
      style={{
        "--accent": theme.accent,
        "--accent2": theme.accent2,
        "--rgb": theme.rgb,
        "--font": theme.font,
        "--panel-bg": theme.bg,
      }}
    >
      {/* BACKGROUND */}

      <div className="info-bg" aria-hidden="true">
        <span className="info-watermark">{body.name.toUpperCase()}</span>
        {planetId === "sun" && <SunEmbers key={sunReplay} />}
      </div>

      {/* CLOSE BUTTON */}

      <button className="info-close" onClick={onClose} aria-label="Close">
        ×
      </button>

      {/* SUN CONTROLS */}

      {planetId === "sun" && (
        <div className="sun-top-controls">
          <button className="btn" onClick={handleReplay}>
            ↻ Replay Animation
          </button>

          <button className="btn" onClick={onClose}>
            ← Back to Solar System
          </button>

          <button className="btn" onClick={() => onWarp(prev.id)}>
            ◀ Previous
          </button>

          <button className="btn" onClick={() => onWarp(next.id)}>
            Next ▶
          </button>
        </div>
      )}

      {/* MAIN LAYOUT */}

      <div
  className={`info-layout ${
    planetId === "jupiter" ? "is-jupiter-layout" : ""
  }`}
>
                {planetId !== "sun" && planetId !== "venus" &&   planetId !== "earth" && planetId !== "jupiter" &&  planetId !== "uranus" && planetId !== "mars" && (
          <aside className="info-hero">
            <span className="info-eyebrow">{theme.tag}</span>

            <h2>
              {planetId === "mercury" ? (
                <TitleTypewriter key={`${planetId}-${info.title}`} text={info.title} />
              ) : (
                info.title
              )}
            </h2>

            <p className="info-sub">{info.subtitle}</p>

            {tour?.active && (
              <div className="tour-banner">
                <span>
                  Guided tour · {tour.index + 1} / {tour.total}
                </span>
                <button onClick={onStopTour}>Stop tour</button>
              </div>
            )}

            <div className="info-actions">
              {onReplay && (
                <button className="btn" onClick={handleReplay}>
                  ↻ Replay animation
                </button>
              )}

              <button className="btn" onClick={onClose}>
                ← Back to Solar System
              </button>
            </div>

            <div className="warp">
              <button className="warp-btn" onClick={() => onWarp(prev.id)}>
                <b>◀</b>
                <span>
                  <small>Previous</small>
                  {prev.name}
                </span>
              </button>

              <button className="warp-btn warp-next" onClick={() => onWarp(next.id)}>
                <span>
                  <small>Next</small>
                  {next.name}
                </span>
                <b>▶</b>
              </button>
            </div>
          </aside>
        )}

        <div className="info-content" ref={contentRef}>
          <div
            className="info-content-inner"
                       key={planetId === "sun" || planetId === "venus" || planetId === "earth" || planetId === "mars" ? `${planetId}-${sunReplay}` : planetId}
          >
            <View
              info={info}
              onWarp={onWarp}
              onClose={onClose}
              onReplay={handleReplay}
              prevId={prev.id}
              nextId={next.id}
              tour={tour}
              onStopTour={onStopTour}
            />
          </div>
        </div>
      </div>
    </section>
  );
}