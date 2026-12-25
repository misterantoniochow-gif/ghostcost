import { compare, prices } from "./calc.mjs";
const $ = (id) => document.getElementById(id),
  put = (id, text) => ($(id).textContent = text);
const examples = {
  Phone: ["Phone upgrade", 900, 10, 480],
  Bike: ["City bike", 620, 12, 280],
  Shoes: ["Running shoes", 160, 0, 85],
  Laptop: ["Student laptop", 1250, 5, 680],
};
let selected = 0,
  cap = null;
const money = (cents) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: $("currency").value,
    minimumFractionDigits: cents % 100 ? 2 : 0,
  }).format(cents / 100);
const duration = (m) => (m === 0 ? "Today" : m + " mo");
function month(n) {
  if (n === 0) return "today";
  if (n > 1200) return "more than 100 years from now";
  const now = new Date();
  return (
    "in " +
    new Date(now.getFullYear(), now.getMonth() + n, 1).toLocaleDateString(
      "en-US",
      { month: "long", year: "numeric" },
    )
  );
}
function render() {
  let r;
  try {
    r = compare(
      Object.fromEntries(
        [...document.querySelectorAll("input[type=number]")].map((i) => [
          i.id,
          i.value,
        ]),
      ),
    );
  } catch (e) {
    put("error", e.message);
    $("paper").hidden = $("reverse").hidden = true;
    $("print").disabled = true;
    return;
  }
  $("paper").hidden = $("reverse").hidden = false;
  $("print").disabled = false;
  put("error", "");
  const p = selected === 1 ? r.other : r.buy;
  const planMonths = [r.buy.both, r.other.both, r.base];
  const goal = $("goal").value.trim() || "Savings goal";
  const months = planMonths[selected];
  const short = p.shortfall > 0;
  const labels = [
    r.buy.shortfall ? "Full price" : "Buy now",
    "Alternative",
    "Wait",
  ];
  put("name", $("item").value.trim() || "Your purchase");
  put("serial", $("currency").value + " / 12 MONTHS");
  put("mode", labels[selected]);
  put(
    "hours",
    p.hours > 0 && p.hours < 0.05
      ? "<0.1"
      : p.hours.toLocaleString("en-US", { maximumFractionDigits: 1 }),
  );
  put("upfront", money(p.tag));
  put("extras", money(p.fees));
  put("total", money(p.total));
  put("goalTitle", goal);
  put("delta", months === r.base ? "On time" : "+" + (months - r.base) + " mo");
  $("plans").replaceChildren();
  planMonths.forEach((n, i) => {
    const b = document.createElement("button");
    b.setAttribute("aria-pressed", String(i === selected));
    b.innerHTML =
      "<span>" + labels[i] + "</span><i><u></u></i><b>" + duration(n) + "</b>";
    b.querySelector("u").style.width =
      (100 * n) / Math.max(1, ...planMonths) + "%";
    b.onclick = () => {
      selected = i;
      render();
      $("plans").children[i].focus({ preventScroll: true });
    };
    $("plans").append(b);
  });
  let details =
    selected === 2
      ? "Fund your goal " +
        month(r.base) +
        ", then cover the full purchase " +
        month(p.both) +
        "."
      : short
        ? "You need " +
          money(p.shortfall) +
          " more to reserve this cost. Both are funded " +
          month(months) +
          "."
        : "Goal reached " +
          month(months) +
          " after reserving " +
          money(p.total) +
          ".";
  if (selected === 1 && p.total !== r.buy.total)
    details +=
      " That’s " +
      money(Math.abs(p.total - r.buy.total)) +
      (p.total < r.buy.total ? " less." : " more.");
  put("explain", details);
  const wait = Number($("wait").value);
  put("waitText", wait + " month" + (wait === 1 ? "" : "s"));
  cap = r.limit(wait);
  put("limit", cap < 0 ? "No room" : money(cap));
  put(
    "limitDetail",
    cap < 0
      ? "The extras alone exceed this budget by " + money(-cap) + "."
      : money(p.fees) +
          " reserved for extras. Goal funded " +
          month(r.base + wait) +
          " or earlier.",
  );
  $("apply").disabled = cap < 0 || cap > 1e9;
}
function usePreset(name) {
  const data = examples[name];
  ["item", "price", "monthly", "alt"].forEach(
    (id, j) => ($(id).value = data[j]),
  );
  for (const b of $("presets").children)
    b.setAttribute("aria-pressed", String(b.textContent === name));
  selected = 0;
  render();
}
for (const key of Object.keys(examples)) {
  const b = document.createElement("button");
  b.textContent = key;
  b.onclick = () => usePreset(key);
  $("presets").append(b);
}
function custom() {
  for (const b of $("presets").children)
    b.setAttribute("aria-pressed", "false");
  selected = 0;
}
for (const field of document.querySelectorAll(
  "#controls input, #currency, #wait",
)) {
  if (field.type === "number") {
    field.step = "0.01";
    field.min = "0";
    field.max = "10000000";
    field.inputMode = "decimal";
  }
  field.oninput = () => {
    if (["item", "monthly", "price", "alt"].includes(field.id)) custom();
    if (field.id === "alt") selected = 1;
    render();
  };
}
$("apply").onclick = () => {
  custom();
  $("price").value = cap / 100;
  render();
  $("paper").scrollIntoView({ block: "center" });
};
$("reset").onclick = () => {
  for (const el of document.querySelectorAll("main input"))
    el.value = el.defaultValue;
  $("currency").selectedIndex = 0;
  usePreset("Phone");
};
$("how").onclick = () => $("info").showModal();
$("print").onclick = () => window.print();
for (const close of document.querySelectorAll("[data-close]"))
  close.onclick = () => close.closest("dialog").close();
$("scan").onclick = () => $("reader").showModal();
$("file").onchange = () => read($("file").files[0]);
$("demo").onclick = async () => {
  try {
    await read(await (await fetch("./tag.png")).blob());
  } catch {
    put("status", "Cannot open sample. Choose a photo instead.");
  }
};
$("reader").onclose = () => {
  $("choices").replaceChildren();
  $("preview").hidden = true;
  $("preview").removeAttribute("src");
  $("file").value = "";
  put("status", "");
  generation++;
};
let generation = 0;
async function read(file) {
  if (!file) return;
  const id = ++generation;
  $("choices").replaceChildren();
  $("preview").hidden = true;
  if (
    file.size > 12000000 ||
    !["image/jpeg", "image/png", "image/webp"].includes(file.type)
  ) {
    put("status", "Choose a PNG, JPEG or WebP under 12 MB.");
    return;
  }
  let worker, timer;
  $("demo").disabled = $("file").disabled = true;
  try {
    put("status", "Reading on your device…");
    const image = await createImageBitmap(file);
    if (id !== generation) {
      image.close();
      return;
    }
    const c = document.createElement("canvas"),
      k = Math.min(2, 2000 / Math.max(image.width, image.height));
    c.width = image.width * k;
    c.height = image.height * k;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(image, 0, 0, c.width, c.height);
    image.close();
    $("preview").src = c.toDataURL();
    $("preview").hidden = false;
    const run = async () => {
      const root = new URL("vendor/", location.href).href;
      if (!window.Tesseract)
        await new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src = root + "tesseract.min.js";
          script.onload = resolve;
          script.onerror = reject;
          document.head.append(script);
        });
      worker = await window.Tesseract.createWorker("eng", 1, {
        workerPath: root + "worker.min.js",
        corePath: root + "tesseract-core-lstm.wasm.js",
        langPath: root.slice(0, -1),
        gzip: false,
        cacheMethod: "none",
        workerBlobURL: false,
      });
      if (id !== generation) {
        worker.terminate();
        return;
      }
      return worker.recognize(c);
    };
    const result = await Promise.race([
      run(),
      new Promise((_, reject) => (timer = setTimeout(reject, 45000))),
    ]);
    if (id !== generation) return;
    const candidates = prices(result.data.text);
    if (!candidates.length) throw Error();
    put(
      "status",
      "Check the photo, then select the sticker price. Other fields stay the same.",
    );
    for (const n of candidates) {
      const b = document.createElement("button");
      b.textContent = money(Math.round(n * 100));
      b.onclick = () => {
        custom();
        $("price").value = n;
        render();
        $("reader").close();
        $("price").focus();
      };
      $("choices").append(b);
    }
  } catch {
    if (id === generation) {
      generation++;
      put("status", "No price found. Crop closer or enter the price manually.");
    }
  } finally {
    clearTimeout(timer);
    worker?.terminate();
    $("demo").disabled = $("file").disabled = false;
  }
}
usePreset("Phone");
$("jump").onclick = () => $("paper").scrollIntoView({ block: "center" });
new IntersectionObserver(([entry]) => {
  $("jump").hidden = entry.isIntersecting || entry.boundingClientRect.top < 0;
}).observe($("paper"));
