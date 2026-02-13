import fastify from "fastify";
import cors from "@fastify/cors";
import { appRoutes } from "./Routes/routes.ts";
import { PrismaClient } from "@prisma/client";
import swagger from "@fastify/swagger";
import swaggerUI from "@fastify/swagger-ui";
import yaml from "yaml";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import fastifyJwt from "@fastify/jwt";

export async function buildApp() {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);

  const openapiPath = path.join(__dirname, "../docs/openapi.yaml");
  const openapiSpec = yaml.parse(fs.readFileSync(openapiPath, "utf8"));

  const isTest = process.env.NODE_ENV === "test";

  if (!isTest && !process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not defined in production environment.");
  }
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: isTest
          ? "mysql://root:123456@localhost:3306/shop_db_test"
          : process.env.DATABASE_URL!,
      },
    },
  });

  const app = fastify();

  await app.register(fastifyJwt, { secret: process.env.JWT_SECRET! });

  app.register(swagger as any, {
    mode: "static",
    specification: {
      document: openapiSpec,
    },
    exposeRoute: true,
  });
  app.register(swaggerUI, {
    routePrefix: "/docs",
  });

  app.decorate("prisma", prisma);
  app.register(cors, {
    origin: true,
  });

  app.addContentTypeParser(
    "application/json",
    { parseAs: "buffer" },
    (req, body, done) => {
      if (req.url === "/webhooks/stripe") {
        done(null, body);
      } else {
        try {
          const json = JSON.parse(body.toString());
          done(null, json);
        } catch (err: any) {
          err.statusCode = 400;
          done(err, undefined);
        }
      }
    },
  );

  app.register(appRoutes);

  return app;
}
