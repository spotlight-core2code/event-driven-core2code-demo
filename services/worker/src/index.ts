import { connect, StringCodec } from "nats";

type BookingRequested = {
  id: string;
  customerId: string;
  productId: string;
  requestedDate: string;
};

const sc = StringCodec();

async function main() {
  const url = process.env.NATS_URL || "nats://127.0.0.1:4222";
  const nc = await connect({ servers: url });

  console.log("Worker connected to NATS:", url);

  const sub = nc.subscribe("booking.requested");

  for await (const m of sub) {
    try {
      const payload = JSON.parse(sc.decode(m.data)) as BookingRequested;

      console.log("Processing booking", payload.id);

      const fail = payload.productId === "fail";
      if (fail) {
        throw new Error("Simulated processing failure");
      }

      console.log("Booking confirmed:", payload.id);

      // Here you could publish booking.confirmed, persist to DB, etc.

    } catch (err) {
      console.error("Failed to process message, sending to dead-letter:", err);

      const dead = nc.jetstream();
      await dead.publish(
        "booking.deadletter",
        sc.encode(sc.decode(m.data))
      );
    }
  }
}

main().catch((err) => {
  console.error("Worker failed:", err);
  process.exit(1);
});

