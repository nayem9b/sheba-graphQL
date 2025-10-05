import { IResolvers } from 'graphql-tools';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const userResolvers: IResolvers = {
  Query: {
    me: async (_, __, { user }) => {
      if (!user) throw new Error('Not authenticated');
      return await prisma.user.findUnique({ where: { id: user.userId } });
    },
    users: async () => {
      return await prisma.user.findMany();
    },
    user: async (_, { id }) => {
      return await prisma.user.findUnique({ where: { id } });
    },
  },
  User: {
    // Add any user field resolvers here if needed
  }
};
