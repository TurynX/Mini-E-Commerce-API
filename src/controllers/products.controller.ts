import type { FastifyReply, FastifyRequest } from "fastify";
import {
  addProductBodySchema,
  updateProductBodySchema,
} from "../utils/schema.ts";

import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "../services/products.service.ts";

export async function handleCreateProducts(
  req: FastifyRequest,
  reply: FastifyReply,
) {
  const result = addProductBodySchema.safeParse(req.body);

  if (!result.success) {
    return reply.status(400).send({
      error: "ValidationError",
      details: result.error.issues[0].message,
    });
  }

  const { name, quantity, price } = result.data;

  const product = await createProduct(name, quantity, price);

  return reply.status(201).send({
    message: "Product created successfully",
    product,
  });
}

export async function handleUpdateProducts(
  req: FastifyRequest,
  reply: FastifyReply,
) {
  const { id } = req.params as { id: string };
  const productId = Number(id);

  const result = updateProductBodySchema.safeParse(req.body);

  if (!result.success) {
    return reply.status(400).send({
      error: "ValidationError",
      details: result.error.issues[0].message,
    });
  }

  const productData = result.data;

  const updatedProduct = await updateProduct(productId, productData);

  if (!updatedProduct) {
    return reply.status(404).send({
      message: "Product does not exist",
    });
  }

  return reply.send({
    message: "Product updated successfully",
    updatedProduct,
  });
}

export async function handleDeleteProducts(
  req: FastifyRequest,
  reply: FastifyReply,
) {
  const { id } = req.params as { id: string };
  const productId = Number(id);

  const product = await deleteProduct(productId);

  if (!product) {
    return reply.status(404).send({
      message: "Product does not exist",
    });
  }

  return reply.send({ message: "Product deleted successfully", product });
}
