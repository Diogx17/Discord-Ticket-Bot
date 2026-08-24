import { PrismaClient } from "@prisma/client";

// Reutilizamos una única instancia de PrismaClient en toda la app
export const prisma = new PrismaClient();
