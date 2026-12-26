import { test } from "node:test";
import assert from "node:assert/strict";
import {
  catalog,
  checkedOn,
  money,
  needsReview,
  emptyFilters,
  type Question,
} from "../src/catalog.ts";
import { plan } from "../src/engine.ts";
const hosts: Record<string, string> = {
  ASUS: "in.store.asus.com",
  JBL: "in.jbl.com",
  boAt: "www.boat-lifestyle.com",
  PUMA: "in.puma.com",
  adidas: "www.adidas.co.in",
  Amazfit: "in.amazfit.com",
};
const ask = (query: string) =>
  plan({
    query,
    filters: emptyFilters,
    history: [],
    language: "Auto",
    cloud: true,
    style: "Friendly",
  } satisfies Question);

test("a source on the correct brand domain and a dated price for every model", () => {
  assert.equal(new Set(catalog.map((p) => p.id)).size, catalog.length);
  assert.equal(new Set(catalog.map((p) => p.source)).size, catalog.length);
  for (const p of catalog) {
    const u = new URL(p.source);
    assert.equal(u.protocol, "https:");
    assert.equal(u.host, hosts[p.brand]);
    assert.equal(u.username + u.password + u.search + u.hash, "");
    assert.notEqual(u.pathname, "/");
    assert.ok(
      Number.isSafeInteger(p.price) && p.price > 0 && p.variant && p.spec,
    );
    assert.ok(["MRP", "Listed"].includes(p.priceType));
    assert.equal(new Date(p.checked).toISOString().slice(0, 10), p.checked);
    assert.ok(p.pro.every(Boolean) && p.con.every(Boolean));
    assert.ok(!needsReview(p, Date.parse(p.checked)));
    assert.ok(needsReview(p, Date.parse(p.checked) + 31 * 86400000));
  }
});
test("model lookup, price basis, check date and variant codes agree with their own records", () => {
  for (const p of catalog) {
    const a = ask(p.brand + " " + p.name).answer;
    assert.deepEqual(a.ids, [p.id], p.name);
    assert.ok(
      a.text.includes(money(p.price)) &&
        a.text.includes(checkedOn(p)) &&
        a.text.includes(p.priceType),
      a.text,
    );
    const sku = p.variant.split(" · ")[0];
    if (/\d/.test(sku)) assert.deepEqual(ask(sku).answer.ids, [p.id], sku);
  }
});
test("no third-party authenticity promises or invented offers", () => {
  for (const q of [
    "Is this seller genuine?",
    "Is this a fake JBL speaker?",
    "JBL Tune 990BT",
    "What is in stock?",
    "boAt discount today",
    "iPhone 17",
  ]) {
    const result = ask(q);
    assert.deepEqual(result.answer.ids, [], q);
    assert.deepEqual(result.options, []);
    assert.doesNotMatch(result.answer.text, /₹[0-9]/);
  }
  const answer = ask("Show genuine JBL headphones under 5000").answer;
  assert.deepEqual(answer.ids, ["tune-520bt"]);
  assert.match(answer.text, /Check the seller/);
});
test("separate model specifications from price caps", () => {
  assert.deepEqual(
    ask("Compare JBL Tune 520BT vs boAt Rockerz Plus 450 ANC").answer.ids,
    ["rockerz-plus-450-anc", "tune-520bt"],
  );
  assert.deepEqual(ask("JBL headphones under ₹425").answer.ids, []);
  assert.deepEqual(ask("ASUS laptop 8GB RAM under ₹50,000").answer.ids, [
    "vivobook-go-15",
  ]);
  assert.deepEqual(ask("PUMA Fade Pro under ₹3,000").answer.ids, []);
  assert.deepEqual(ask("Amazfit GPS watches").answer.ids, [
    "bip-6",
    "active-2-square",
  ]);
});

test("conflicting brands, unsupported variants and combined constraints never silently substitute another model", () => {
  for (const text of [
    "JBL speaker",
    "boAt Tune 520BT",
    "Compare JBL Tune 520BT vs JBL Tune 990BT",
    "smartwatch with GPS and IP68",
    "ASUS RTX 3050A laptop with 8GB RAM",
  ])
    assert.deepEqual(ask(text).answer.ids, [], text);
  assert.deepEqual(ask("ANC over-ear headphones").answer.ids, ["tune-770nc"]);
  assert.deepEqual(ask("AMOLED IP68 watch").answer.ids, ["lunar-oasis"]);
});
