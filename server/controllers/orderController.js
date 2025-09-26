// controllers/orderController.js
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import stripe from "stripe";
import User from "../models/User.js";

// COD rendelés  ( /api/order/cod )

export const placeOrderCOD = async (req, res) => {
  try {
    const { items, address } = req.body;
    const userId = req.userId;

    if (!address || !Array.isArray(items) || items.length === 0) {
      return res.json({ success: false, message: "Hibás adat" });
    }

    // Összegzés: minden tételhez friss árat olvasunk DB-ből
    const subtotal = await items.reduce(async (accP, item) => {
      const acc = await accP;
      const p = await Product.findById(item.product);
      if (!p) throw new Error("Termék nem található");
      const price = p.offerPrice ?? p.price ?? 0;
      return acc + price * (item.quantity || 1);
    }, 0);

    // Ft-ban tároljuk
    const amount = Math.round(subtotal);

    await Order.create({
      userId,
      items,
      amount,            // Ft
      address,
      paymentType: "COD",
      isPaid: false,     // Utánvétnél a kézbesítéskor lesz "fizetve"
    });

    return res.json({ success: true, message: "Rendelés sikeresen leadva" });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

export const placeOrderStripe = async (req, res) => {
  try {
    const { items, address } = req.body;
    const userId = req.userId;
    const origin =
      req.headers.origin || process.env.FRONTEND_URL || "http://localhost:5173";

    if (!address || !Array.isArray(items) || items.length === 0) {
      return res.json({ success: false, message: "Hibás adat" });
    }

    const productData = [];

    // Subtotal Ft-ban (bruttó), a tételeket a DB-ből árazzuk
    const subtotal = await items.reduce(async (accP, it) => {
      const acc = await accP;
      const p = await Product.findById(it.product);
      if (!p) throw new Error("Termék nem található");
      const price = p.offerPrice ?? p.price ?? 0;

      productData.push({
        name: p.name,
        image: Array.isArray(p.image) ? p.image[0] : p.image,
        priceFt: price,
        quantity: it.quantity || 1,
      });

      return acc + price * (it.quantity || 1);
    }, 0);

    const amount = Math.round(subtotal); // Ft

    // Rendelés rögzítése (még nem fizetett)
    const order = await Order.create({
      userId,
      items,
      amount,             // Ft
      address,
      paymentType: "Online",
      isPaid: false,
    });

    // Stripe init + Ft konverzió
    const stripeInstance = new stripe(process.env.STRIPE_SECRET_KEY);
    const toFillér = (ft) => Math.round(Number(ft) * 100);

    // Stripe line_items
    const line_items = productData.map((item) => ({
      price_data: {
        currency: "huf",
        product_data: {
          name: item.name,
          images: item.image ? [item.image] : [],
        },
        unit_amount: toFillér(item.priceFt),
      },
      quantity: item.quantity,
    }));

    // Checkout Session – siker esetén /loader oldalra tér vissza
    const session = await stripeInstance.checkout.sessions.create({
      mode: "payment",
      line_items,
      success_url: `${origin}/loader?next=my-orders&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cart`,
      automatic_tax: { enabled: false },
      metadata: {
        orderId: order._id.toString(),
        userId,
      },
    });

    return res.json({ success: true, url: session.url });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

export const stripeWebhooks = async (request, response) => {
  const stripeInstance = new stripe(process.env.STRIPE_SECRET_KEY);
  const sig = request.headers["stripe-signature"];
  let event;

  try {
    event = stripeInstance.webhooks.constructEvent(
      request.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (error) {
    return response.status(400).send(`Webhook Error: ${error.message}`);
  }

  switch (event.type) {
    case "payment_intent.succeeded": {
      const paymentIntent = event.data.object;
      const paymentIntentId = paymentIntent.id;

      // Checkout Session visszakeresése a meta-hoz
      const session = await stripeInstance.checkout.sessions.list({
        payment_intent: paymentIntentId,
      });

      const { orderId, userId } = session.data[0].metadata;
      await Order.findByIdAndUpdate(orderId, { isPaid: true });
      await User.findByIdAndUpdate(userId, { cartItems: {} });
      break;
    }
    case "payment_intent.payment_failed": {
      const paymentIntent = event.data.object;
      const paymentIntentId = paymentIntent.id;

      const session = await stripeInstance.checkout.sessions.list({
        payment_intent: paymentIntentId,
      });

      const { orderId } = session.data[0].metadata;
      await Order.findByIdAndDelete(orderId);
      break;
    }
    default:
      console.error(`Unhandled event type ${event.type}`);
      break;
  }
  return response.json({ received: true });
};

/* ==========================================
   Rendelések lekérése
   ========================================== */

// Saját rendelései: /api/order/user
// - Csak COD vagy már kifizetett online rendelések
export const getUserOrders = async (req, res) => {
  try {
    const userId = req.userId;
    const orders = await Order.find({
      userId,
      $or: [{ paymentType: "COD" }, { isPaid: true }],
    })
      .populate("items.product address")
      .sort({ createdAt: -1 });

    res.json({ success: true, orders });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// Összes rendelés (seller/admin): /api/order/seller
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      $or: [{ paymentType: "COD" }, { isPaid: true }],
    })
      .populate("items.product address")
      .sort({ createdAt: -1 });

    res.json({ success: true, orders });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const confirmStripePayment = async (req, res) => {
  try {
    const session_id = req.query.session_id;
    if (!session_id)
      return res.json({ success: false, message: "Missing session_id" });

    const stripeInstance = new stripe(process.env.STRIPE_SECRET_KEY);
    const session = await stripeInstance.checkout.sessions.retrieve(
      session_id,
      { expand: ["payment_intent"] }
    );

    const paid =
      session.payment_status === "paid" ||
      (session.payment_intent &&
        session.payment_intent.status === "succeeded");

    if (!paid) {
      return res.json({
        success: false,
        message: `Payment not completed (status: ${session.payment_status})`,
      });
    }

    const { orderId, userId } = session.metadata || {};
    if (!orderId) {
      return res.json({
        success: false,
        message: "Missing orderId in metadata",
      });
    }

    // Idempotencia: ha még nem fizetettként áll, akkor frissítjük
    const order = await Order.findById(orderId);
    if (order && !order.isPaid) {
      await Order.findByIdAndUpdate(orderId, { isPaid: true });
      if (userId) await User.findByIdAndUpdate(userId, { cartItems: {} });
    }

    return res.json({ success: true });
  } catch (err) {
    return res.json({ success: false, message: err.message });
  }
};
