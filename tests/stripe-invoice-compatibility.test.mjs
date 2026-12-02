import assert from "node:assert/strict";
import test, { beforeEach, afterEach } from "node:test";

const originalFetch = globalThis.fetch;
const originalEnv = { ...process.env };
const a = "11111111-1111-4111-8111-111111111111";
const b = "22222222-2222-4222-8222-222222222222";
const invoice = (fields = {}) => ({ id: "in_fixture", object: "invoice", customer: "cus_a", billing_reason: "subscription_cycle", amount_paid: 3499, ...fields });
const parent = subscription => ({ type: "subscription_details", subscription_details: { subscription } });
const event = (type, object) => ({ id: "evt_fixture", type, created: 1796000000, data: { object } });
const response = (body, status = 200) => ({ ok: status >= 200 && status < 300, status, text: async () => JSON.stringify(body), json: async () => body });
let accounts, events, syncs, addons, qualified, redeemed, scheduled, unexpected;

beforeEach(() => {
  Object.assign(process.env, {
    SUPABASE_URL: "https://example.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "fixture-only-key",
    STRIPE_SECRET_KEY: "sk_test_fixture",
    STRIPE_WEBHOOK_SECRET: "whsec_fixture"
  });
  accounts = [
    { business_id: a, stripe_customer_id: "cus_a", stripe_subscription_id: "sub_a", plan: "starter", status: "active" },
    { business_id: b, stripe_customer_id: "cus_b", stripe_subscription_id: "sub_b", plan: "starter", status: "active" }
  ];
  events = new Set(); syncs = []; addons = []; qualified = []; redeemed = []; unexpected = [];
  scheduled = { id: "reward_fixture", stripe_subscription_id: "sub_a", status: "scheduled" };
  // Only the external HTTP boundary is simulated. Exercise the real handler,
  // billing storage wrapper, referral wrapper, and add-on wrapper.
  globalThis.fetch = async (rawUrl, options = {}) => {
    const url = new URL(rawUrl);
    const path = url.pathname.split("/rest/v1/")[1];
    const method = options.method || "GET";
    const payload = options.body ? JSON.parse(options.body) : null;
    if (url.hostname !== "example.supabase.co") { unexpected.push(url.hostname); throw new Error("Unexpected network request"); }
    if (path === "business_billing_accounts" && method === "GET") {
      return response(accounts.filter(row => ["stripe_subscription_id","stripe_customer_id","business_id"].every(key => !url.searchParams.has(key) || url.searchParams.get(key) === "eq." + row[key])));
    }
    if (path === "stripe_webhook_events" && method === "POST") {
      if (events.has(payload.stripe_event_id)) return response({}, 409);
      events.add(payload.stripe_event_id); return response({}, 201);
    }
    if (path === "stripe_webhook_events" && method === "PATCH") return response([]);
    if (path === "rpc/sync_business_billing_from_stripe") {
      syncs.push(payload);
      const row = accounts.find(account => account.business_id === payload.p_business_id);
      if (!row) throw new Error("Unexpected account");
      row.status = payload.p_status;
      return response(true);
    }
    if (path === "rpc/sync_marketing_entitlement_from_stripe") { addons.push(payload); return response(true); }
    if (path === "rpc/qualify_business_referral") { qualified.push(payload); return response([]); }
    if (path === "business_referral_rewards" && method === "GET") {
      return response(scheduled && url.searchParams.get("status") === "eq.scheduled" ? [scheduled] : []);
    }
    if (path === "business_referral_rewards" && method === "PATCH") {
      redeemed.push(payload); const row = { ...scheduled, ...payload }; scheduled = null; return response([row]);
    }
    if (path === "business_audit_events" && method === "POST") return response({}, 201);
    unexpected.push(path || url.pathname); throw new Error("Unexpected fixture request");
  };
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  for (const key of Object.keys(process.env)) if (!(key in originalEnv)) delete process.env[key];
  Object.assign(process.env, originalEnv);
  assert.deepEqual(unexpected, []);
});

async function processEvent(type, object) {
  const { processVerifiedStripeEvent } = await import("../lib/stripe-webhook-handler.js");
  return processVerifiedStripeEvent(event(type, object));
}

test("modern subscription invoice qualifies and redeems once", async () => {
  const object = invoice({ parent: parent("sub_a") });
  assert.equal((await processEvent("invoice.paid", object)).status, 200);
  assert.equal(qualified.length, 1);
  assert.equal(qualified[0].p_referred_business_id, a);
  assert.equal(redeemed.length, 1);
  assert.equal(redeemed[0].stripe_invoice_id, "in_fixture");
  assert.equal((await processEvent("invoice.paid", object)).body.duplicate, true);
  assert.equal(redeemed.length, 1);
});
test("modern expanded failed invoice changes only its matching account", async () => {
  const result = await processEvent("invoice.payment_failed", invoice({ customer: { id: "cus_a" }, parent: parent({ id: "sub_a" }) }));
  assert.equal(result.status, 200);
  assert.equal(accounts[0].status, "past_due");
  assert.equal(accounts[1].status, "active");
  assert.equal(syncs.length, 1);
  assert.equal(addons.length, 1);
  assert.equal(addons[0].p_business_id, a);
  assert.equal(addons[0].p_enabled, false);
});
test("modern invoice rejects conflicting persisted customer and subscription", async () => {
  assert.equal((await processEvent("invoice.payment_failed", invoice({ parent: parent("sub_b") }))).status, 400);
  assert.equal(events.size, 0); assert.equal(syncs.length, 0); assert.equal(addons.length, 0);
});
test("legacy top-level invoice subscription remains supported", async () => {
  assert.equal((await processEvent("invoice.payment_failed", invoice({ subscription: "sub_a" }))).status, 200);
  assert.equal(accounts[0].status, "past_due");
});
test("standalone failed invoice does not suspend an unrelated subscription", async () => {
  assert.equal((await processEvent("invoice.payment_failed", invoice({ parent: null, billing_reason: "manual" }))).status, 200);
  assert.equal(accounts[0].status, "active"); assert.equal(syncs.length, 0); assert.equal(addons.length, 0);
});
test("conflicting legacy and modern subscription references fail closed", async () => {
  assert.equal((await processEvent("invoice.paid", invoice({ subscription: "sub_a", parent: parent("sub_b") }))).status, 400);
  assert.equal(events.size, 0); assert.equal(qualified.length, 0); assert.equal(redeemed.length, 0);
});
