// Convert to integer cents before doing any arithmetic.
export function cents(value) {
  if (!/^\d+(?:\.\d{0,2})?$/.test(String(value)) || Number(value) > 10000000)
    throw RangeError(
      "Use amounts from 0 to 10,000,000 with at most two decimal places.",
    );
  return Math.round(Number(value) * 100);
}
export function compare(inputs) {
  const { price, alt, monthly, wage, target, saved, deposit } =
    Object.fromEntries(
      ["price", "alt", "monthly", "wage", "target", "saved", "deposit"].map(
        (k) => [k, cents(inputs[k])],
      ),
    );
  if (!wage || !target || !deposit)
    throw RangeError(
      "Hourly pay, goal amount and monthly savings must be greater than zero.",
    );
  const months = (cost) =>
    Math.max(0, Math.ceil((target + cost - saved) / deposit));
  const base = months(0),
    fees = monthly * 12;
  function plan(tag) {
    const total = tag + fees,
      both = months(total);
    return {
      tag,
      fees,
      total,
      hours: total / wage,
      both,
      delay: both - base,
      shortfall: Math.max(0, total - saved),
    };
  }
  return {
    base,
    buy: plan(price),
    other: plan(alt),
    limit: (delay) => saved + (base + delay) * deposit - target - fees,
  };
}
export function prices(text) {
  const tags = Array.from(
    text.matchAll(
      /(?:[$€£¥]\s*|(?:USD|EUR|GBP|CAD)\s*)?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?/gi,
    ),
    (m) => m[0],
  );
  return [
    ...new Set(
      tags
        .sort((a, b) => Number(/^\d/.test(a)) - Number(/^\d/.test(b)))
        .map((t) => Number(t.replace(/[^\d.]/g, "")))
        .filter((x) => x > 0 && x <= 1e7),
    ),
  ].slice(0, 12);
}
