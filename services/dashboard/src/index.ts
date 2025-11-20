import express from "express";
import { connect, StringCodec } from "nats";

const sc = StringCodec();
const recentEvents: { subject: string; data: unknown; receivedAt: string }[] =
  [];

async function start() {
  const url = process.env.NATS_URL || "nats://127.0.0.1:4222";
  const nc = await connect({ servers: url });

  console.log("Dashboard connected to NATS:", url);

  const sub = nc.subscribe("booking.*");

  (async () => {
    for await (const m of sub) {
      const data = safeParse(sc.decode(m.data));
      recentEvents.unshift({
        subject: m.subject,
        data,
        receivedAt: new Date().toISOString()
      });
      if (recentEvents.length > 50) {
        recentEvents.pop();
      }
    }
  })();

  const app = express();

  app.get("/events", (_req, res) => {
    res.json(recentEvents);
  });

  const port = process.env.PORT || 5100;
  app.listen(port, () => {
    console.log(`Dashboard listening on http://localhost:${port}`);
  });
}

function safeParse(json: string): unknown {
  try {
    return JSON.parse(json);
  } catch {
    return json;
  }
}

start().catch((err) => {
  console.error("Dashboard failed:", err);
  process.exit(1);
});

