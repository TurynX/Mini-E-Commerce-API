import type { FastifyInstance } from "fastify";
import { login, register } from "../controllers/auth.controllers.ts";
import { getAllProduct } from "../services/products.service.ts";
import {
  handleCreateProducts,
  handleDeleteProducts,
  handleUpdateProducts,
} from "../controllers/products.controller.ts";
import {
  handleCreateCart,
  handleGetCartFromUser,
  handleRemoveProductsCart,
} from "../controllers/cart.controller.ts";
import { handleAdminManage } from "../controllers/admin.controller.ts";
import {
  handlePayment,
  stripeWebhook,
} from "../controllers/payment.controller.ts";
import { authenticate, isAdmin } from "../middleware/jwt.ts";

import { buffer } from "node:stream/consumers";

export async function appRoutes(app: FastifyInstance) {
  app.post("/users/register", register);

  app.post("/users/login", login);

  app.get("/products", getAllProduct);

  app.post("/products/create", handleCreateProducts);

  app.put(
    "/products/:id",
    {
      preHandler: [authenticate, isAdmin],
    },
    handleUpdateProducts,
  );

  app.delete(
    "/products/:id",
    {
      preHandler: [authenticate, isAdmin],
    },
    handleDeleteProducts,
  );

  app.post(
    "/cart/add",
    {
      preHandler: [authenticate],
    },
    handleCreateCart,
  );

  app.delete(
    "/cart/remove/product/:id",
    {
      preHandler: [authenticate],
    },
    handleRemoveProductsCart,
  );

  app.get(
    "/cart",
    {
      preHandler: [authenticate],
    },
    handleGetCartFromUser,
  );

  app.delete("/admin", {
    preHandler: [authenticate, isAdmin],

    handler: handleAdminManage,
  });

  app.post(
    "/create-payment",
    {
      preHandler: [authenticate],
    },
    handlePayment,
  );

  app.post(
    "/webhooks/stripe",
    {
      config: {
        rawBody: true,
      },
      bodyLimit: 1048576,
    },
    stripeWebhook,
  );
}
