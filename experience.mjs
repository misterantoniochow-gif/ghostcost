import { burst, scene, animate, reveal, still } from "./motion.mjs";
const $ = (id) => document.getElementById(id);
const all = (selector) => document.querySelectorAll(selector);
all(".copy>*").forEach((el, i) => reveal(el, i * 65));
$("start").onclick = () => {
  $("price").focus({ preventScroll: true });
  $("price").select();
  $("layout").scrollIntoView({ block: "start" });
};
let clock = 0,
  spin = -10;
$("stage").addEventListener("click", () => {
  if (!still) spin = clock;
});
const chips = Array.from({ length: 12 }, () =>
  $("months").appendChild(document.createElement("i")),
);
const previous = {};
function update() {
  const price = $("paper").hidden ? "—" : $("upfront").textContent;
  if (price !== $("sticker").textContent) {
    $("sticker").textContent = price;
    $("sticker").style.fontSize = Math.min(1, 6 / price.length) + "em";
    animate(
      $("tag"),
      [
        { scale: ".8", rotate: "-18deg" },
        { scale: "1.07", rotate: "5deg", offset: 0.6 },
        { scale: "1", rotate: "0deg" },
      ],
      550,
    );
  }
  chips.forEach((chip, i) =>
    chip.classList.toggle("on", i < Number($("wait").value)),
  );
  for (const key of ["hours", "delta", "limit"]) {
    const el = $(key);
    if (previous[key] !== el.textContent) {
      previous[key] = el.textContent;
      animate(
        el,
        [
          { translate: "0 7px", opacity: 0.6 },
          { translate: "0 0", opacity: 1 },
        ],
        280,
      );
    }
  }
  all("#plans u").forEach((bar, i) => {
    animate(
      bar,
      [{ width: previous[i] || "0%" }, { width: bar.style.width }],
      520,
    );
    previous[i] = bar.style.width;
  });
}
new MutationObserver(update).observe($("plans"), { childList: true });
new MutationObserver(update).observe($("paper"), {
  attributes: true,
  attributeFilter: ["hidden"],
});
update();
function printReceipt() {
  animate(
    $("paper"),
    [
      { translate: "0 -80%", clipPath: "inset(80% -20px -30px -20px)" },
      { translate: "0 0", clipPath: "inset(0 -20px -30px -20px)" },
    ],
    700,
  );
  animate(
    document.querySelector(".seal"),
    [
      { scale: "1.7", rotate: "-35deg", opacity: 0 },
      { scale: ".89", rotate: "6deg", opacity: 1, offset: 0.65 },
      { scale: "1", rotate: "0deg" },
    ],
    435,
    310,
  );
}
const receipt = new IntersectionObserver(([e]) => {
  if (e.isIntersecting) {
    printReceipt();
    receipt.disconnect();
  }
});
receipt.observe($("paper"));
document.addEventListener("click", (e) => {
  const trigger = e.target.closest(
    "#presets button,#reset,#choices button,#apply",
  );
  if (trigger) {
    burst(trigger, ["#6542de", "#fbbb22", "#ae80f4"]);
    spin = still ? -10 : clock;
    printReceipt();
  }
});
new MutationObserver(() =>
  all("#choices button").forEach((el, i) => reveal(el, i * 35)),
).observe($("choices"), { childList: true });
let draw;
const canvas = $("dots"),
  ctx = canvas.getContext("2d");
const dots = Array.from({ length: 98 }, (_, i) => ({
  angle: i * 2.4,
  r: 0.66 + 0.36 * Math.random(),
  size: i % 14 === 0 ? 8 : 1 + 2 * Math.random(),
  speed: 0.04 + 0.12 * Math.random(),
}));
const refresh = scene(
  $("stage"),
  (frame) => {
    const { width, height, x, y, time: t, scroll, still } = frame;
    clock = t;
    const boost = still ? 0 : Math.max(0, 1 - (t - spin) / 1.05) ** 2;
    const d = Math.min(devicePixelRatio, 2);
    if (
      canvas.width !== Math.round(width * d) ||
      canvas.height !== Math.round(height * d)
    ) {
      canvas.width = Math.round(width * d);
      canvas.height = Math.round(height * d);
    }
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, width, height);
    for (const [i, p] of dots.entries()) {
      const a = p.angle + t * p.speed,
        r = p.r + boost * 0.14;
      const px = width * (0.5 + 0.46 * r * Math.cos(a)) - 0.38 * x * p.size;
      const py =
        height * (0.5 + 0.445 * r * Math.sin(a)) + scroll * 20 - y * p.size;
      ctx.fillStyle = ["#6d53eb", "#f1933e", "#281f4b", "#ab93f9"][i % 4];
      ctx.beginPath();
      if (p.size === 8) {
        const size = p.size * (1 + 0.21 * Math.sin(t * 3 + i));
        ctx.moveTo(px, py - size * 1.55);
        for (const [dx, dy] of [
          [1, 0],
          [0, 1],
          [-1, 0],
          [0, -1],
        ])
          ctx.quadraticCurveTo(px, py, px + dx * size, py + dy * size * 1.55);
      } else ctx.arc(px, py, p.size * 0.68, 0, Math.PI * 2);
      ctx.fill();
    }
    $("tag").style.transform =
      "perspective(480px) translate(" +
      -x * 13 +
      "px," +
      (Math.sin(t * 2) * 6 + scroll * 30 - y * 9) +
      "px) rotateY(" +
      x * 24 +
      "deg) rotateZ(" +
      (11 + 3 * Math.cos(t * 1.4)) +
      "deg)";
    draw?.(frame, boost);
  },
  36,
);
async function init() {
  try {
    const { mascot } = await import("./mascot.mjs");
    draw = mascot($("model"));
    refresh();
    $("fallback").hidden = true;
    $("model").addEventListener("webglcontextlost", () => {
      $("fallback").hidden = false;
    });
    $("model").addEventListener("webglcontextrestored", () => {
      refresh();
      $("fallback").hidden = true;
    });
  } catch {
    // Devices without WebGL keep the illustrated mascot and live price tag.
    draw = null;
    $("model").hidden = true;
  }
}
init();
