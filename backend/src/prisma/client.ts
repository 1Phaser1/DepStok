import type { PrismaClient as PrismaClientConstructor } from '@prisma/client';
export { Prisma, StockMovementType, UserRole } from '@prisma/client';

type PrismaModule = {
  PrismaClient: typeof PrismaClientConstructor;
};

const loadPrismaModule = (): PrismaModule => {
  if (process.env.DEPOSTOK_DESKTOP === 'true') {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('../../generated/desktop-prisma') as PrismaModule;
  }

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require('@prisma/client') as PrismaModule;
};

const prismaModule = loadPrismaModule();

export const PrismaClient = prismaModule.PrismaClient;
