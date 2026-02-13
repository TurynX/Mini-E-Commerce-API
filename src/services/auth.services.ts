import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

export async function registerUser(
  name: string,
  email: string,
  password: string,
) {
  const exists = await prisma.user.findUnique({ where: { email } });

  if (exists) {
    throw new Error("E-mail already exists");
  }

  const hashed = await bcrypt.hash(password, 6);

  return prisma.user.create({
    data: { name, email, password: hashed },
  });
}

export async function validateUser(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) throw new Error("Invalid credentials");

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) throw new Error("Invalid credentials");

  return user;
}
