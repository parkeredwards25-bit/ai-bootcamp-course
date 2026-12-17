import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { mkdtempSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import https from "node:https";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";

process.env.NODE_ENV = "test";
process.env.DATABASE_PATH = path.join(mkdtempSync(path.join(tmpdir(), "harborline-stripe-")), "test.sqlite");
delete process.env.DATABASE_URL;
process.env.STRIPE_SECRET_KEY = "sk_test_holiday_special";
delete process.env.STRIPE_PRICE_ID;
delete process.env.STRIPE_WEBHOOK_SECRET;

const originalRequest = https.request;
const stripeBodies: string[] = [];

https.request = function mockedStripeRequest(..._args: unknown[]) {
  const req = new EventEmitter() as EventEmitter & {
    setTimeout: (ms: number, cb: () => void) => unknown;
    destroy: (error?: Error) => void;
    write: (data: string | Buffer) => boolean;
    end: () => void;
  };
  const chunks: string[] = [];
  req.setTimeout = () => req;
  req.destroy = () => undefined;
  req.write = (data) => {
    chunks.push(typeof data === "string" ? data : data.toString());
    return true;
  };
  req.end = () => {
    stripeBodies.push(chunks.join(""));
  };
  process.nextTick(() => {
    const socket = new EventEmitter() as EventEmitter & { connecting: boolean };
    socket.connecting = false;
    req.emit("socket", socket);
    const res = new EventEmitter() as EventEmitter & {
      statusCode: number;
      headers: Record<string, string>;
      setEncoding: (enc: string) => void;
    };
    res.statusCode = 200;
    res.headers = { "content-type": "application/json", "request-id": "req_holiday" };
    res.setEncoding = () => undefined;
    req.emit("response", res);
    // nextTick runs before the SDK's promise attaches body listeners.
    setImmediate(() => {
      res.emit(
        "data",
        JSON.stringify({
          id: "cs_test_holiday",
          object: "checkout.session",
          url: "https://checkout.stripe.com/c/pay/cs_test_holiday",
        }),
      );
      res.emit("end");
    });
  });
  return req as unknown as ReturnType<typeof https.request>;
} as typeof https.request;

let server: Server;
let base = "";

before(async () => {
  const { createApp } = await import("./app.ts");
  const app = await createApp();
  server = createServer(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(async () => {
  https.request = originalRequest;
  await new Promise<void>((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
});

test("Stripe Checkout session charges the holiday price of 9700 cents", async () => {
  let cookie = "";
  async function call(pathname: string, init: RequestInit = {}) {
    const headers = new Headers(init.headers);
    if (cookie) headers.set("cookie", cookie);
    if ((init.method ?? "GET") !== "GET") headers.set("X-Harborline-Request", "1");
    if (init.body && !headers.has("content-type")) headers.set("content-type", "application/json");
    const response = await fetch(base + pathname, { ...init, headers });
    for (const item of response.headers.getSetCookie()) {
      const [pair] = item.split(";");
      if (pair.startsWith("hl_session=")) cookie = pair;
    }
    return { status: response.status, json: (await response.json()) as { mode?: string; url?: string; priceUsd?: number } };
  }

  const config = await call("/api/config");
  assert.equal(config.json.priceUsd, 97);
  const signup = await call("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify({ fullName: "Denise Alvarez", email: "holiday@maple.test", password: "harbor-line" }),
  });
  assert.equal(signup.status, 201);
  const checkout = await call("/api/checkout", { method: "POST", body: "{}" });
  assert.equal(checkout.status, 200);
  assert.equal(checkout.json.mode, "stripe");
  assert.equal(checkout.json.url, "https://checkout.stripe.com/c/pay/cs_test_holiday");
  const body = decodeURIComponent(stripeBodies.join("\n").replace(/\+/g, " "));
  assert.match(body, /\[unit_amount\]=9700/);
  assert.equal(body.includes("29700"), false);
  assert.match(body, /Holiday Special/);
});
