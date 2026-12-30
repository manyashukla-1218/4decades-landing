import { useState, useRef, useEffect } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useInView,
  useTransform,
  useSpring,
  animate,
  MotionConfig,
} from "framer-motion";
import { S, advice, steps, careers, advisors, reviews, faqs } from "./data";
const rise = {
  initial: { opacity: 0, y: 50 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { type: "spring", bounce: 0.3 },
};
// Magnetic button: follows the cursor, springs back.
function Btn({ to, children, alt }) {
  const x = useSpring(0, { stiffness: 200, damping: 12 }),
    y = useSpring(0, { stiffness: 200, damping: 12 });
  return (
    <motion.a
      className={alt ? "btn alt" : "btn"}
      href={to.startsWith("#") ? to : S + to}
      style={{ x, y }}
      whileTap={{ scale: 0.94 }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * 0.3);
        y.set((e.clientY - r.top - r.height / 2) * 0.4);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      <span>{children}</span>
      <i>↗</i>
    </motion.a>
  );
}
// Drifting dots that link up with each other and with the pointer.
function Stars() {
  const ref = useRef();
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = ref.current,
      g = c.getContext("2d");
    let id,
      m = { x: -999, y: -999 };
    const size = () => {
      c.width = innerWidth;
      c.height = innerHeight;
    };
    size();
    const dots = Array.from({ length: innerWidth < 600 ? 35 : 80 }, () => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      a: Math.random() - 0.5,
      b: Math.random() - 0.5,
    }));
    const move = (e) => (m = { x: e.clientX, y: e.clientY });
    const link = (p, q, max) => {
      const d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < max) {
        g.strokeStyle = `rgba(167,139,250,${1 - d / max})`;
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(q.x, q.y);
        g.stroke();
      }
    };
    const draw = () => {
      g.clearRect(0, 0, c.width, c.height);
      g.fillStyle = "#8be9ff";
      dots.forEach((p, i) => {
        p.x = (p.x + p.a * 0.6 + c.width) % c.width;
        p.y = (p.y + p.b * 0.6 + c.height) % c.height;
        g.fillRect(p.x, p.y, 2, 2);
        link(p, m, 180);
        for (let k = i + 1; k < dots.length; k++) link(p, dots[k], 90);
      });
      id = requestAnimationFrame(draw);
    };
    draw();
    addEventListener("resize", size);
    addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(id);
      removeEventListener("resize", size);
      removeEventListener("pointermove", move);
    };
  }, []);
  return <canvas className="stars" ref={ref} />;
}
// Cards light up where the pointer is.
const spot = (e) => {
  const el = e.target.closest("article,blockquote,.card,.stop>div,.demo,.door");
  if (!el) return;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--mx", e.clientX - r.left + "px");
  el.style.setProperty("--my", e.clientY - r.top + "px");
};
const Words = ({ text }) =>
  text.split(" ").map((w, i) => (
    <span className="clip" key={i}>
      <motion.span
        initial={{ y: "110%" }}
        animate={{ y: 0 }}
        transition={{ delay: i * 0.07, type: "spring", bounce: 0.35 }}
      >
        {w}&nbsp;
      </motion.span>
    </span>
  ));

// 40 bars = 40 years. Height changes per career and near the pointer.
function Years() {
  const [c, setC] = useState(0),
    [hover, setHover] = useState(null);
  const height = (i) => {
    const base = 30 + 35 * Math.abs(Math.sin(i * (c + 2) * 0.17)) + i * 0.7;
    return hover === null
      ? base
      : base + Math.max(0, 40 - Math.abs(i - hover) * 9);
  };
  return (
    <div className="years">
      <div className="chips">
        {careers.map((x, i) => (
          <button
            key={x[0]}
            className={i === c ? "on" : ""}
            onClick={() => setC(i)}
          >
            {x[0]}
          </button>
        ))}
      </div>
      <div className="bars" onPointerLeave={() => setHover(null)}>
        {Array.from({ length: 40 }, (_, i) => (
          <motion.i
            key={i}
            onPointerEnter={() => setHover(i)}
            animate={{ height: height(i) + "%" }}
            transition={{
              type: "spring",
              stiffness: 180,
              damping: 14,
              delay: hover === null ? i * 0.012 : 0,
            }}
          />
        ))}
      </div>
      <p>
        {hover === null
          ? "40 bars, 40 years. Move across them."
          : `Year ${hover + 1} of ${careers[c][0]}`}
      </p>
    </div>
  );
}
function Price() {
  const ref = useRef(),
    seen = useInView(ref, { once: true }),
    [n, setN] = useState(0);
  useEffect(() => {
    if (seen) {
      const a = animate(0, 6999, {
        duration: 1.6,
        onUpdate: (v) => setN(Math.round(v)),
      });
      return () => a.stop();
    }
  }, [seen]);
  return (
    <b ref={ref} className="price">
      ₹{n.toLocaleString("en-IN")}
    </b>
  );
}
// Small interactive preview inside each step card.
function Choices({ items, start = 0 }) {
  const [on, setOn] = useState(start);
  return items.map((t, i) => (
    <motion.button
      key={t}
      className={"opt" + (i === on ? " on" : "")}
      onClick={() => setOn(i)}
      whileHover={{ x: 6 }}
      whileTap={{ scale: 0.97 }}
    >
      {t}
    </motion.button>
  ));
}
function Sample({ i }) {
  const [play, setPlay] = useState(false);
  if (i === 0)
    return (
      <>
        <small>Question 12 of 48</small>
        <div className="meter">
          <motion.i initial={{ width: 0 }} whileInView={{ width: "25%" }} />
        </div>
        <b>When something is unfamiliar, your first instinct is to…</b>
        <Choices
          items={[
            "Look for the pattern",
            "Talk it through",
            "Try something out",
          ]}
        />
      </>
    );
  if (i === 1)
    return (
      <button
        className={"video" + (play ? " play" : "")}
        onClick={() => setPlay(!play)}
        aria-label="Play demo preview"
      >
        <span>{play ? "❚❚" : "▶"}</span>
        <em>Private Wealth, module 02: most clients choose through…</em>
        <u />
      </button>
    );
  if (i === 2)
    return (
      <>
        <small>Rohan, your VP</small>
        <b>The client call starts in ten minutes. Where do you begin?</b>
        <Choices items={["Open the numbers", "Understand the client"]} />
      </>
    );
  if (i === 3)
    return (
      <>
        <b>Across the four simulations, which felt most like you?</b>
        <Choices
          items={[
            "Working through the numbers",
            "Making the call under pressure",
            "Talking a client through it",
          ]}
        />
      </>
    );
  return (
    <>
      <small>Your strongest fit</small>
      <b>Equity Research</b>
      {careers.map(([t], k) => (
        <div className="fit" key={t}>
          {t}
          <div className="meter">
            <motion.i
              initial={{ width: 0 }}
              whileInView={{ width: [56, 10, 3, 3][k] + "%" }}
              transition={{ duration: 1.2, delay: k * 0.15 }}
            />
          </div>
        </div>
      ))}
    </>
  );
}
// Winding road: one S-bend per step, filled as you scroll.
const X = (t) => 50 + 30 * Math.sin(t * 5 * Math.PI);
const D =
  "M" + Array.from({ length: 101 }, (_, i) => `${X(i / 100)} ${i}`).join(" L");
function Road() {
  const ref = useRef();
  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ["start center", "end center"],
  });
  const clip = useTransform(p, (v) => `inset(0 0 ${100 - v * 100}% 0)`);
  const top = useTransform(p, (v) => v * 100 + "%"),
    left = useTransform(p, (v) => X(v) + "%");
  const line = (c) => (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs>
        <linearGradient
          id="glow"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="100"
          y2="100"
        >
          <stop stopColor="#22d3ee" />
          <stop offset=".5" stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#f472b6" />
        </linearGradient>
      </defs>
      <path d={D} stroke={c} vectorEffect="non-scaling-stroke" />
    </svg>
  );
  return (
    <div className="road" ref={ref}>
      <div className="way">
        {line("#2a2466")}
        <motion.div style={{ clipPath: clip }}>{line("url(#glow)")}</motion.div>
        <motion.span className="walker" style={{ top, left }} />
      </div>
      {steps.map(([t, h, d, points], i) => (
        <div className={"stop " + (i % 2 ? "r" : "l")} key={t}>
          <motion.div
            initial={{ opacity: 0, scale: 0.6, rotate: i % 2 ? 8 : -8 }}
            whileInView={{ opacity: 1, scale: 1, rotate: i % 2 ? 2 : -2 }}
            viewport={{ once: true, margin: "-10%" }}
            transition={{ type: "spring" }}
          >
            <small>
              Step {i + 1} of 5 · {t}
            </small>
            <h3>{h}</h3>
            <p>{d}</p>
            <ul>
              {points.map((x, k) => (
                <motion.li
                  key={x}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + k * 0.15 }}
                >
                  {x}
                </motion.li>
              ))}
            </ul>
            <div className="sample">
              <span className="tag">Sample</span>
              <Sample i={i} />
            </div>
          </motion.div>
        </div>
      ))}
    </div>
  );
}
// Pinned gallery: vertical scroll moves the panels sideways.
function Inside() {
  const wrap = useRef(),
    track = useRef();
  const [dist, setDist] = useState(0),
    [q, setQ] = useState(0);
  const { scrollYProgress: p } = useScroll({
    target: wrap,
    offset: ["start start", "end end"],
  });
  const x = useTransform(p, (v) => -v * dist);
  useEffect(() => {
    const m = () =>
      setDist(
        Math.max(
          0,
          track.current.scrollWidth - document.documentElement.clientWidth,
        ),
      );
    m();
    addEventListener("resize", m);
    const t = setInterval(() => setQ((v) => (v + 1) % 3), 1800);
    return () => {
      removeEventListener("resize", m);
      clearInterval(t);
    };
  }, []);
  const panel = (n, tag, title, text, visual) => (
    <article className={"tile c" + (n % 4)} key={n}>
      <em>0{n + 1}</em>
      <small>{tag}</small>
      <h3>{title}</h3>
      <p>{text}</p>
      <div className="vis">{visual}</div>
    </article>
  );
  return (
    <div className="pin" ref={wrap}>
      <div className="hold">
        <h2>Inside the programme.</h2>
        <p>A little self-discovery. A lot of trying things for yourself.</p>
        <motion.div className="slide" ref={track} style={{ x }}>
          {panel(
            0,
            "A day at Marlowe Partners · Try the role",
            "Career Simulations",
            "Be the analyst. Make the call. Story-style experiences that put you in the room.",
            <div className="sample">
              <div className="who">
                <i>R</i>
                <b>Rohan, your VP</b>
                <span className="dots">
                  <u />
                  <u />
                  <u />
                </span>
              </div>
              <b>The client call starts in ten minutes. Where do you begin?</b>
              <Choices items={["Open the numbers", "Understand the client"]} />
              <small>
                A spreadsheet, a coffee, and a question worth investigating.
              </small>
            </div>,
          )}
          {panel(
            1,
            "Meet yourself",
            "Mind Compass",
            "48 questions to get to know how you think and approach decisions.",
            <div className="duo">
              <div className="compass">
                <motion.i
                  animate={{ rotate: [20, 140, 260][q] }}
                  transition={{ type: "spring", stiffness: 60, damping: 7 }}
                />
              </div>
              <div className="sample">
                {[
                  "Look for the pattern",
                  "Talk it through",
                  "Try something out",
                ].map((t, i) => (
                  <div key={t} className={"opt" + (i === q ? " on" : "")}>
                    {t}
                  </div>
                ))}
                <small>Different minds. Different ways in.</small>
              </div>
            </div>,
          )}
          {panel(
            2,
            "Get the picture",
            "Go beyond the job title.",
            "Core videos that bring each career into focus.",
            <div className="sample shorts">
              <svg viewBox="0 0 300 130">
                {[40, 70, 105].map((h, i) => (
                  <motion.rect
                    key={h}
                    x={180 + i * 38}
                    width="26"
                    rx="4"
                    initial={{ height: 0, y: 130 }}
                    whileInView={{ height: h, y: 130 - h }}
                    transition={{
                      delay: i * 0.2,
                      repeat: Infinity,
                      repeatType: "reverse",
                      duration: 1.4,
                    }}
                  />
                ))}
                <motion.path
                  d="M5 115 L55 95 L90 105 L150 60 L195 72 L290 8"
                  animate={{ pathLength: [0, 1, 1] }}
                  transition={{ duration: 3, repeat: Infinity }}
                />
              </svg>
              <span className="playdot">▶</span>
              <b>What does an analyst actually do?</b>
            </div>,
          )}
          {panel(
            3,
            "Connect the dots",
            "Fitment report",
            "One report across all four careers. Make sense of what clicked and what to explore next.",
            <>
              <motion.div
                className="paper"
                animate={{ rotate: [-4, 3, -4], y: [0, -10, 0] }}
                transition={{ repeat: Infinity, duration: 5 }}
              >
                <b>Your career, taking shape.</b>
                <div>
                  {[45, 90, 65, 75].map((h, i) => (
                    <motion.i
                      key={i}
                      animate={{
                        height: [h * 0.3 + "%", h + "%", h * 0.3 + "%"],
                      }}
                      transition={{
                        repeat: Infinity,
                        duration: 3,
                        delay: i * 0.3,
                      }}
                    />
                  ))}
                </div>
              </motion.div>
              <Btn to="/">View the sample report</Btn>
            </>,
          )}
          {panel(
            4,
            "Mark the milestone",
            "Take something with you.",
            "Badges and a certificate to mark your exploration.",
            <div className="stage">
              <motion.div
                className="cert"
                animate={{ rotateY: [-22, 22, -22], rotateX: [6, -6, 6] }}
                transition={{
                  repeat: Infinity,
                  duration: 6,
                  ease: "easeInOut",
                }}
              >
                <small>4Decades by FinTree</small>
                <b>Certificate of Completion</b>
                <span>Student Name</span>
                <i>★</i>
              </motion.div>
            </div>,
          )}
        </motion.div>
      </div>
    </div>
  );
}
// 3D wheel of careers: auto turns, or swipe / click.
const ICONS = [
  "M8 52 L22 36 L32 44 L52 16 M40 16 H52 V28",
  "M6 24 L32 8 L58 24 Z M14 28 V48 M32 28 V48 M50 28 V48 M6 54 H58",
  "M32 6 C46 18 46 36 40 46 H24 C18 36 18 18 32 6 M24 36 L14 52 L24 48 M40 36 L50 52 L40 48 M32 50 V60",
  "M32 6 A26 26 0 1 1 31.9 6 M22 22 H42 M22 30 H42 M24 22 C40 22 40 40 24 38 L40 52",
];
function Wheel() {
  const [turn, setTurn] = useState(0),
    [hold, setHold] = useState(false);
  const active = ((turn % 4) + 4) % 4;
  const go = (i) => {
    let d = (i - active + 4) % 4;
    if (d === 3) d = -1;
    setTurn(turn + d);
  };
  useEffect(() => {
    if (hold) return;
    const t = setTimeout(() => setTurn((v) => v + 1), 4200);
    return () => clearTimeout(t);
  }, [turn, hold]);
  return (
    <div
      onPointerEnter={() => setHold(true)}
      onPointerLeave={() => setHold(false)}
    >
      <motion.div
        className="orbit"
        onPanEnd={(e, { offset }) => {
          if (Math.abs(offset.x) > 40) setTurn(turn + (offset.x < 0 ? 1 : -1));
        }}
      >
        <div className="floor" />
        <div className="ring">
          {careers.map(([t, d, fit, path], i) => {
            const on = i === active,
              o = [0, 1, 2, -1][(i - active + 4) % 4],
              back = o === 2;
            return (
              <div
                key={t}
                className={"face c" + i + (on ? " on" : "")}
                style={{
                  transform: `translateX(calc(var(--gap) * ${back ? 0 : o})) translateZ(${back ? -420 : -Math.abs(o) * 190}px) rotateY(${back ? 0 : o * -38}deg)`,
                  zIndex: back ? 0 : 3 - Math.abs(o),
                }}
                onClick={() => go(i)}
              >
                <svg viewBox="0 0 64 64">
                  <motion.path
                    d={ICONS[i]}
                    animate={{ pathLength: on ? [0, 1] : 1 }}
                    transition={{ duration: 1.6 }}
                  />
                </svg>
                <h3>{t}</h3>
                <p>{d}</p>
                <p>
                  <b>Good fit if</b> {fit}
                </p>
                <div className="ladder">
                  {path.map((s, k) => (
                    <motion.span
                      key={s + on}
                      initial={{ opacity: 0.25, x: -30 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: on ? 0.5 + k * 0.35 : 0 }}
                      style={{ marginLeft: k * 28 }}
                    >
                      {s}
                    </motion.span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
      <div className="chips center">
        {careers.map(([t], i) => (
          <button
            key={t}
            className={i === active ? "on" : ""}
            onClick={() => go(i)}
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}
export default function App() {
  const { scrollYProgress } = useScroll();
  const track = useRef();
  return (
    <MotionConfig reducedMotion="user">
      <div onPointerMove={spot}>
        <div className="aurora">
          <i />
          <i />
          <i />
        </div>
        <Stars />
        <motion.div className="progress" style={{ scaleX: scrollYProgress }} />
        <nav>
          <a className="logo" href="#top">
            4Decades <small>by FinTree</small>
          </a>
          <div>
            <a href={S + "/about"}>About us</a>
            <a href={S + "/login"}>Log in</a>
            <a href={S + "/contact"}>Contact</a>
            <a href={S + "/partners"}>Partner with us</a>
            <Btn to="/signup">Sign up</Btn>
          </div>
        </nav>

        <header id="top">
          <h1>
            <Words text="Find the career that fits you. Not the one you fall into." />
          </h1>
          <p>
            A career lasts 40 years. Try the work for 3 weeks first. Starting
            with finance.
          </p>
          <div className="row">
            <Btn to="/signup">Start exploring careers</Btn>
            <Btn to="#steps" alt>
              See how it works
            </Btn>
          </div>
          <Years />
        </header>

        <div className="marquee">
          <motion.div
            animate={{ x: ["0%", "-50%"] }}
            transition={{ repeat: Infinity, duration: 22, ease: "linear" }}
          >
            {[0, 1].map((k) => (
              <span key={k}>
                {careers.map((x) => x[0] + "  ✦  ").join("")}Now open in finance
                ✦{" "}
              </span>
            ))}
          </motion.div>
        </div>

        <motion.section {...rise} className="demo">
          <small>Free demo, no account needed</small>
          <h2>Try a year on an equity research desk.</h2>
          <Btn to="/demo">Play the free demo</Btn>
        </motion.section>

        <section>
          <h2>Everyone has advice. Nobody lets you try.</h2>
          <p>There’s a better way to choose.</p>
          <div className="stack">
            {advice.map(([old, t, d], i) => (
              <div
                className={"card c" + i}
                style={{ top: 90 + i * 24 }}
                key={t}
              >
                <motion.s {...rise}>{old}</motion.s>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="steps">
          <h2>Your next 5 steps</h2>
          <p>Five steps over three weeks. Scroll to walk the road.</p>
          <Road />
          <div className="row" style={{ justifyContent: "center" }}>
            <Btn to="/signup">Start exploring careers</Btn>
          </div>
        </section>

        <section className="careers">
          <h2>A career is more than a title. Do the work and see.</h2>
          <Wheel />
          <p>
            More fields coming.{" "}
            <a href={S + "/contact"}>
              Tell us which career you want to try next.
            </a>
          </p>
        </section>

        <section>
          <h2>Meet our advisors.</h2>
          <p>
            The simulations come from the desk, not a textbook. Drag or swipe.
          </p>
          <div className="drag" ref={track}>
            <motion.div className="track" drag="x" dragConstraints={track}>
              {advisors.map(([n, f, d, img, li]) => (
                <motion.article whileHover={{ y: -12, rotate: -1 }} key={n}>
                  <img
                    draggable="false"
                    src={`${S}/images/advisors/${img}`}
                    alt={n}
                  />
                  <small>{f}</small>
                  <h3>{n}</h3>
                  <p>{d}</p>
                  <a href={"https://www.linkedin.com/in/" + li}>LinkedIn</a>
                </motion.article>
              ))}
            </motion.div>
          </div>
          <p>
            Run a counselling agency or a college?{" "}
            <a href={S + "/partners"}>See our partner programme</a>
          </p>
        </section>

        <section>
          <h2>What learners say.</h2>
          <div className="chat">
            {reviews.map(([n, q], i) => (
              <motion.blockquote
                key={n}
                className={i % 2 ? "me" : ""}
                initial={{ opacity: 0, x: i % 2 ? 120 : -120, scale: 0.8 }}
                whileInView={{ opacity: 1, x: 0, scale: 1 }}
                viewport={{ once: true, margin: "-10%" }}
                transition={{ type: "spring", bounce: 0.4 }}
              >
                <p>{q}</p>
                <b>{n}</b>
              </motion.blockquote>
            ))}
          </div>
        </section>

        <motion.section {...rise} className="demo">
          <h2>Try 4 careers for less than one wrong choice costs you.</h2>
          <Price />
          <ul>
            <li>All 4 careers: simulations and videos</li>
            <li>Mind Compass and Mind Echo</li>
            <li>One Career Fit Report</li>
            <li>Badges and a certificate</li>
          </ul>
          <p>
            Discounts available. <a href={S + "/contact"}>Contact our team</a>
          </p>
          <Btn to="/signup">Reserve my seat</Btn>
        </motion.section>

        <Inside />

        <section>
          <h2>Questions before you start?</h2>
          <p>Fees, timing, devices, certificates and more.</p>
          <div className="chips">
            {faqs.map(([q, id]) => (
              <a key={id} href={`${S}/faqs#${id}`}>
                {q}
              </a>
            ))}
          </div>
          <Btn to="/faqs" alt>
            Read all FAQs
          </Btn>
        </section>

        <motion.section {...rise} className="dark">
          <h2>Your 40 years. Your call.</h2>
          <p>
            Spend 3 weeks trying the work, so you don’t spend 3 years wondering
            if you picked right.
          </p>
          <div className="row">
            <Btn to="/signup">Sign up</Btn>
            <Btn to="/login">Log in</Btn>
            <Btn to="/contact">Contact us</Btn>
          </div>
        </motion.section>

        <footer>
          <p>© 2026 FinTree Education Private Limited</p>
          <div className="row">
            {[
              "about",
              "contact",
              "partners",
              "privacy",
              "terms",
              "refund-policy",
              "shipping-policy",
            ].map((p) => (
              <a key={p} href={S + "/" + p}>
                {p.replace("-", " ")}
              </a>
            ))}
          </div>
          <p>
            <a href="https://wa.me/918888733330">+91 88887 33330</a> |{" "}
            <a href="mailto:support@4decades.careers">
              support@4decades.careers
            </a>
          </p>
          <div className="row">
            <a href="https://www.youtube.com/@4DecadesCareers">YouTube</a>
            <a href="https://www.instagram.com/4decades.careers/">Instagram</a>
            <a href="https://www.linkedin.com/company/4decadescareers/">
              LinkedIn
            </a>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
