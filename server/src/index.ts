import { createApp } from './app';
import { config } from './config';
import { prisma } from './lib/prisma';

const server = createApp().listen(config.port, () => {
  console.log(`API listening on port ${config.port}`);
});

function shutdown() {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
