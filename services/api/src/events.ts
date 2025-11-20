import { connect, NatsConnection, StringCodec } from "nats";

export type BookingRequested = {
  id: string;
  customerId: string;
  productId: string;
  requestedDate: string;
};

let nc: NatsConnection | null = null;
const sc = StringCodec();

export async function getConnection(): Promise<NatsConnection> {
  if (nc) return nc;
  const url = process.env.NATS_URL || "nats://127.0.0.1:4222";
  nc = await connect({ servers: url });
  return nc;
}

export async function publishBookingRequested(event: BookingRequested) {
  const conn = await getConnection();
  const subject = "booking.requested";
  const payload = sc.encode(JSON.stringify(event));
  conn.publish(subject, payload);
}

