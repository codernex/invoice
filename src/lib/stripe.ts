import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2026-04-22.dahlia", // use the version you have installed or generic
  appInfo: {
    name: "Invoice System",
    version: "0.1.0",
  },
});
