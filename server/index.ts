import { createApp } from "./app.ts";
import { databaseKind } from "./db.ts";

const parsed = Number(process.env.PORT);
const port = Number.isInteger(parsed) && parsed > 0 ? parsed : 8080;
const host = process.env.HOST || "0.0.0.0";
const app = await createApp();

app.listen(port, host, () => {
  const stripe = Boolean(process.env.STRIPE_SECRET_KEY?.trim());
  console.log(
    `Harborline listening on http://${host}:${port} (${stripe ? "Stripe checkout" : "demo checkout"}, ${databaseKind()})`,
  );
});
