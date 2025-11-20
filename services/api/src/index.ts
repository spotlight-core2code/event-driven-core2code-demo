
### Beispiel: API Service `services/api/src/index.ts`

```ts
import express from "express";
import { json } from "body-parser";
import { connectToBroker, publishBookingRequested } from "./events";

const app = express();
app.use(json());

app.post("/bookings", async (req, res) => {
  const { customerId, productId, requestedDate } = req.body;

  if (!customerId || !productId || !requestedDate) {
    return res.status(400).json({ error: "customerId, productId, requestedDate are required" });
  }

  await publishBookingRequested({
    id: `bk_${Date.now()}`,
    customerId,
    productId,
    requestedDate
  });

  res.status(202).json({ status: "accepted" });
});

const port = process.env.PORT || 5000;

(async () => {
  await connectToBroker();
  app.listen(port, () => {
    console.log(`API listening on port ${port}`);
  });
})();

