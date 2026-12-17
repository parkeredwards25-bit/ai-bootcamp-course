import assert from "node:assert/strict";
import { test } from "node:test";
import { publicOrigin } from "./origin.ts";

const local = { protocol: "http", host: "127.0.0.1:8080" };

test("certificate links prefer PUBLIC_URL, then the public host, then Render's external URL", () => {
  assert.equal(
    publicOrigin(local, { PUBLIC_URL: "https://bootcamp.example.com/" }),
    "https://bootcamp.example.com",
  );
  assert.equal(
    publicOrigin(
      { protocol: "http", host: "127.0.0.1:8080", forwardedProto: "https", forwardedHost: "courses.example.com" },
      {},
    ),
    "https://courses.example.com",
  );
  assert.equal(
    publicOrigin(local, { RENDER_EXTERNAL_URL: "https://harborline.onrender.com" }),
    "https://harborline.onrender.com",
  );
  assert.equal(publicOrigin(local, {}), "http://127.0.0.1:8080");
  assert.equal(
    publicOrigin(local, { APP_URL: "https://legacy.example.com", RENDER_EXTERNAL_URL: "https://harborline.onrender.com" }),
    "https://legacy.example.com",
  );
});
