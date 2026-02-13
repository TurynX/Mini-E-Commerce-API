import type { FastifyReply, FastifyRequest } from "fastify";
import { payment, stripeWebhookService } from "../services/payment.services.ts";
import { Stripe } from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function handlePayment(req: FastifyRequest, reply: FastifyReply) {
  const id = Number(req.user.id);

  const result = await payment(id);

  if (!result) {
    return reply.status(404).send({ message: "Payment not found" });
  }

  return result;
}

export async function stripeWebhook(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const sig = request.headers["stripe-signature"] as string;
  let event;

  try {
    const rawBody = request.body as Buffer;

    event = stripe.webhooks.constructEvent(
      rawBody,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!,
    );
  } catch (err: any) {
    console.error(`❌ Webhook Signature Error: ${err.message}`);
    return reply.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    if (
      event.type === "payment_intent.succeeded" //||
      //event.type === "payment_intent.created"
    ) {
      const paymentIntent = event.data.object as any;
      const userId = parseInt(paymentIntent.metadata.userId);

      console.log(`🚀 Forcing update for event type: ${event.type}`);
      await stripeWebhookService(paymentIntent, userId);
    }

    return reply.status(200).send({ received: true });
  } catch (err: any) {
    console.error(`❌ Webhook Processing Error: ${err.message}`);
    return reply.status(500).send(`Internal Server Error: ${err.message}`);
  }
}
