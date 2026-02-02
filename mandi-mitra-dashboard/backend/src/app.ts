import express from 'express';
import morgan from 'morgan';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { logger, stream } from './utils/logger.js';
import { errorHandler, notFoundHandler } from './middleware/error-handler.js';
import healthRouter from './routes/health.routes.js';
import authRouter from './routes/auth.routes.js';
import profileRouter from './routes/profile.routes.js';
import inventoryRouter from './routes/inventory.routes.js';
import adminRouter from './routes/admin.routes.js';

const app = express();

app.set('trust proxy', true);

app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev', { stream }));

app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/profile', profileRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/admin', adminRouter);

app.use(notFoundHandler);

app.use(errorHandler);

export default app;
