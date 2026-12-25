import { compare, cents, prices } from "./calc.mjs";
import assert from "node:assert/strict";
import test from "node:test";
const values = {
  price: 900,
  alt: 480,
  monthly: 10,
  wage: 20,
  target: 2300,
  saved: 1200,
  deposit: 300,
};
const scenario = (overrides) => compare({ ...values, ...overrides });
test("Sample first year and hours", () => {
  const r = scenario();
  assert.equal(r.buy.total, 102000);
  assert.equal(r.buy.hours, 51);
  assert.equal(r.other.hours, 30);
});
test("Options use the same savings plan", () => {
  const r = scenario();
  assert.deepEqual([r.base, r.buy.both, r.other.both], [4, 8, 6]);
  assert.equal(r.buy.delay, 4);
});
test("Max price at two months of delay", () => {
  assert.equal(scenario().limit(2), 58000);
  assert.equal(scenario({ price: 580 }).buy.delay, 2);
  assert.equal(scenario({ price: 580.01 }).buy.delay, 3);
});
test("Goal already reached with surplus", () => {
  const r = scenario({ saved: 3400 });
  assert.equal(r.base, 0);
  assert.equal(r.buy.both, 0);
  assert.equal(r.limit(0), 98000);
});
test("Extras alone may exceed the budget", () =>
  assert.equal(scenario().limit(0), -2000));
test("Shortfall excludes borrowing", () =>
  assert.equal(scenario({ saved: 100 }).buy.shortfall, 92000));
test("Cents are exact", () =>
  assert.equal(scenario({ price: 0.1, monthly: 0.2 }).buy.total, 250));
test("Invalid input is rejected", () => {
  for (const v of ["", -2, Infinity, 0.123, "ABC"])
    assert.throws(() => cents(v));
  for (const k of ["deposit", "wage", "target"])
    assert.throws(() => scenario({ [k]: 0 }));
});
test("Price candidates are deduplicated", () =>
  assert.deepEqual(prices("Now $1,290.95 or $749.00, $749"), [1290.95, 749]));
test("Reverse calculation holds at each boundary", () => {
  for (let i = 0; i <= 12; i++)
    for (const deposit of [120, 520.05, 2500])
      for (const saved of [0, 600, 4000]) {
        const r = scenario({ saved, deposit }),
          max = r.limit(i);
        if (max < 0) {
          assert.ok(scenario({ saved, deposit, price: 0 }).buy.delay > i);
          continue;
        }
        assert.ok(
          scenario({ saved, deposit, price: max / 100 }).buy.delay <= i,
        );
        assert.ok(
          scenario({ saved, deposit, price: (max + 1) / 100 }).buy.delay > i,
        );
      }
});
