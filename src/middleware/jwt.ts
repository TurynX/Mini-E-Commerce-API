import { FastifyRequest, FastifyReply } from "fastify";

export async function authenticate(req: FastifyRequest, reply: FastifyReply) {
  try {
    await req.jwtVerify();
  } catch (err) {
    reply.status(401).send({ message: "Unauthorized" });
  }
}

export function isAdmin(req: FastifyRequest, reply: FastifyReply) {
  if (!req.user || req.user.role !== "admin") {
    return reply.status(403).send({ message: "Acess denied: only Admin" });
  }
}
