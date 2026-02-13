import { buildApp } from "./app.ts";

const app = await buildApp();

app
  .listen({ port: 3333 })
  .then(() => {
    console.log(`🔥 Auth Fastify running on http://localhost:3333`);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
