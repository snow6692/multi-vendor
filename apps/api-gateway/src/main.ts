/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * This is not a production server yet!
 * This is only a minimal backend to get started.
 */

import express from 'express';
import * as path from 'path';
import cors from 'cors';
import proxy from 'express-http-proxy';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import axios from 'axios';
import cookieParser from 'cookie-parser';
const app = express();

app.use(
  cors({
    origin: ['http://localhost:3000'],
    allowedHeaders: ['Authorization', 'Content-Type'],
    credentials: true,
  })
);
app.use(morgan('dev'));
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ limit: '100mb', extended: true }));
app.use(cookieParser());
app.set('trust proxy', 1);

//Apply rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // each 15minutes
  // if he's a user he have 1000 request for 15 minutes and if he's not a user only 100 req for 15m
  max: (req: any) => (req.user ? 1000 : 100),
  message: { error: 'Too many requests, please try again later' },

  /*
  RateLimit-Limit: 100
RateLimit-Remaining: 30
RateLimit-Reset: 1693052545
  */
  standardHeaders: true,
  legacyHeaders: true,
  //  know the client by his ip
  keyGenerator: (req: any) => req.ip,
});
app.use(limiter);
app.use('/', proxy('http://localhost:6001'));
app.use('/assets', express.static(path.join(__dirname, 'assets')));

app.get('/gateway-health', (req, res) => {
  res.send({ message: 'Welcome to api-gateway!' });
});

const port = process.env.PORT || 8080;
const server = app.listen(port, () => {
  console.log(`Listening at http://localhost:${port}/api`);
});
server.on('error', console.error);
