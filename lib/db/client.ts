// Runtime import for Prisma Client (works with Prisma 7 custom output)
let PrismaClientConstructor: any

try {
  // Try to import from the generated location using require (works at runtime)
  const prismaModule = require('../../node_modules/.prisma/client')
  PrismaClientConstructor = prismaModule.PrismaClient
} catch (error) {
  // Fallback: try using path resolution
  try {
    const path = require('path')
    const prismaPath = path.resolve(__dirname, '../../node_modules/.prisma/client')
    const prismaModule = require(prismaPath)
    PrismaClientConstructor = prismaModule.PrismaClient
  } catch {
    throw new Error('Prisma Client not found. Please run: npx prisma generate')
  }
}

const globalForPrisma = globalThis as unknown as {
  prisma: InstanceType<typeof PrismaClientConstructor> | undefined
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClientConstructor({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
