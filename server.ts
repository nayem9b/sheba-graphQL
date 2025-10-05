import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { PrismaClient } from "@prisma/client";
import typeDefs from "./src/typeDefs";
import { resolvers } from "./src/resolvers";
import express from "express";
import cors from "cors";
import { json } from "body-parser";
import { startServiceCreatedConsumer, stopServiceCreatedConsumer } from "./src/consumer";
import jwt from 'jsonwebtoken';
import 'dotenv/config';

const prisma = new PrismaClient();

interface Context {
  prisma: PrismaClient;
  req: any;
  res: any;
  user?: {
    userId: string;
  } | null;
}

async function getUserFromToken(authHeader: string) {
  try {
    const token = authHeader.replace('Bearer ', '');
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key') as { userId: string };
    return { userId: decoded.userId };
  } catch (error) {
    console.error('Error verifying token:', error);
    return null;
  }
}

async function startServer() {
  // Initialize Kafka consumer
  try {
    await startServiceCreatedConsumer();
  } catch (error) {
    console.error('❌ Failed to initialize Kafka consumer:', error);
    console.log('⚠️  Continuing without Kafka consumer - events will not be consumed');
  }

  const app = express();
  
  // Setup CORS and JSON parsing
  app.use(cors());
  app.use(json());

  // Create Apollo Server
  const server = new ApolloServer<Context>({
    typeDefs,
    resolvers,
  });

  // Start the server
  const { url } = await startStandaloneServer(server, {
    listen: { port: 4000 },
    context: async ({ req, res }) => ({
      prisma,
      req,
      res,
      user: req.headers.authorization ? await getUserFromToken(req.headers.authorization) : null,
    }),
  });

  // Test route
  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  console.log(`🚀 Server ready at ${url}`);
  console.log(`🛠️  Health check available at http://localhost:4000/health`);
  
  return { server, url };
}

// Handle graceful shutdown
async function shutdown() {
  console.log('Shutting down GraphQL server...');
  await stopServiceCreatedConsumer();
  await prisma.$disconnect();
  process.exit(0);
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

startServer().catch((error) => {
  console.error('Failed to start GraphQL server:', error);
  process.exit(1);
});


// Graceful shutdown handlers
process.on('SIGINT', async () => {
  console.log('\n🛑 Received SIGINT, shutting down GraphQL server gracefully...');
  await stopServiceCreatedConsumer();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Received SIGTERM, shutting down GraphQL server gracefully...');
  await stopServiceCreatedConsumer();
  process.exit(0);
});
