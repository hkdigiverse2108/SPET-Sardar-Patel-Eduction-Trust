import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { ENV } from './config/env';
import { connectDatabase } from './config/db';
import { redisClient } from './config/redis';
import { ALLOWED_UPLOAD_FOLDERS, ensureFolderExists } from './common/upload.helper';
import apiRoutes from './routes';
import { seedDatabase } from './seed';

const app = express();

app.use(
  cors({
    origin: ENV.CORS_ORIGIN === '*' ? '*' : [ENV.CORS_ORIGIN, 'http://localhost:3000'],
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// Ensure all structured upload folders exist and serve static files
ALLOWED_UPLOAD_FOLDERS.forEach((folder) => ensureFolderExists(folder));
app.use('/uploads', express.static(ENV.UPLOAD_BASE_DIR));

// Swagger documentation
const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'SPET Education & Assessment API',
    version: '1.0.0',
    description: 'Sardar Patel Education Trust (HK Digiverse LLP) — BEF-Parity Backend',
  },
  servers: [{ url: `http://localhost:${ENV.PORT}${ENV.API_PREFIX}` }],
};
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Health check
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'spet-backend',
    redis: redisClient.status,
    timestamp: new Date().toISOString(),
  });
});

app.use(ENV.API_PREFIX, apiRoutes);

async function bootstrap() {
  await connectDatabase();
  await seedDatabase();
  app.listen(ENV.PORT, '0.0.0.0', () => {
    console.log(`[Server] SPET Backend running at http://localhost:${ENV.PORT}${ENV.API_PREFIX}`);
    console.log(`[Swagger] Docs available at http://localhost:${ENV.PORT}/api-docs`);
  });
}

bootstrap().catch((err) => {
  console.error('[Bootstrap Error]', err);
  process.exit(1);
});
