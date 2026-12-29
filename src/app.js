import express from 'express';
import cors from 'cors';
import healthRouter from './routes/health.router.js';
import sessionRouter from './routes/sessions.router.js';
import eventRouter from './routes/event.router.js';
import usersRouter from './routes/users.router.js';
import { errorHandler } from './middlewares/error.middleware.js';
import { notFoundHandler } from './middlewares/notFound.middleware.js';
import cookieParser from 'cookie-parser';
import passport from './config/passport.config.js';

const app = express();

app.use(express.json());
app.use(cors());
app.use(cookieParser());    

app.use(passport.initialize());

app.use('/api/health', healthRouter);
app.use('/api/sessions', sessionRouter);
app.use('/api/events', eventRouter);
app.use('/api/users', usersRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;