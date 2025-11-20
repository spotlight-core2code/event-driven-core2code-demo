import express from "express";
import { json } from "body-parser";
import { publishBookingRequested } from "./events";

const app = express();
app.use(json());

app.post("/bookings", async (req, res) => {
  const { customerId, productId, requestedDate } = req.body;

  if (!customerId || !productId || !requestedDate) {
    return res.status(400).json({
      error: "customerId, productId and requestedDate are required"
    });
  }

  const id = `bk_${Date.now()}`;

  await publishBookingRequested({
    id,
    customerId,
    productId,
    requestedDate
  });

  res.status(202).json({
    status: "accepted",
    bookingId: id
  });
});

const port = process.env.PORT || 5000;

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});

