import { PrismaClient } from "@prisma/client";
import Stripe from "stripe";
import dotenv from "dotenv";
import type { FastifyReply } from "fastify";

dotenv.config();

const prisma = new PrismaClient();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function payment(userId: number) {
  const user = await prisma.cartItem.findFirst({
    where: { userId },
  });

  if (!user) {
    return null;
  }
  const amount = Math.round(user.total * 100);
  if (amount <= 50) {
    return { error: "Amount must be greater than 50 cents" };
  }
  console.log(amount);

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: "usd",
      metadata: { userId: userId.toString() },
    });

    await prisma.order.create({
      data: {
        userId,
        total: amount / 100,
        status: "pending",
        stripePaymentId: paymentIntent.id,
      },
    });
    return { clientSecret: paymentIntent.client_secret };
  } catch (err: any) {
    return { error: err.message };
  }
}

export async function stripeWebhookService(paymentIntent: any, userId: number) {
  console.log(userId);
  console.log(paymentIntent);
  try {
    const result = await prisma.order.update({
      where: {
        stripePaymentId: paymentIntent.id,
      },
      data: {
        status: "paid",
      },
    });

    console.log(result);

    await prisma.cartItem.deleteMany({
      where: { userId },
    });

    return { received: true };
  } catch (err: any) {
    console.error("-> ERRO AO ATUALIZAR STATUS:", err.message);
    return { error: err.message };
  }
}
