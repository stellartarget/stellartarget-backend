import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { capsuleRouter } from './routes/capsules';
import { errorHandler } from './middleware/errorHandler';

dotenv.config();

const network = process.env.NETWORK;
if (network !== 'testnet' && network !== 'mainnet') {
  console.error('NETWORK env var must be "testnet" or "mainnet"');
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json());
app.use('/capsules', capsuleRouter);
app.use(errorHandler);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`stellarlock-backend running on port ${PORT} [${network}]`));

export default app;
