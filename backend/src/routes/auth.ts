import { Router, Request, Response } from 'express';
import { PublicKey } from '@solana/web3.js';
import nacl from 'tweetnacl';
import bs58 from 'bs58';
import { PrismaClient } from '@prisma/client';
import { generateToken } from '../middleware/auth';

const router = Router();

// Store nonces temporarily (in production, use Redis)
const nonceStore = new Map<string, { nonce: string; timestamp: number }>();

// Clean up old nonces every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [wallet, data] of nonceStore.entries()) {
    if (now - data.timestamp > 5 * 60 * 1000) {
      nonceStore.delete(wallet);
    }
  }
}, 5 * 60 * 1000);

// Get nonce for wallet
router.get('/nonce/:wallet', (req: Request<{ wallet: string }>, res: Response) => {
  const { wallet } = req.params;

  try {
    // Validate wallet address
    new PublicKey(wallet);
  } catch {
    return res.status(400).json({ error: 'Invalid wallet address' });
  }

  const nonce = `Sign this message to login to Degen Diner: ${Date.now()}-${Math.random().toString(36).substring(7)}`;
  nonceStore.set(wallet, { nonce, timestamp: Date.now() });

  res.json({ nonce });
});

// Verify signature and login
router.post('/login', async (req: Request, res: Response) => {
  const prisma: PrismaClient = req.app.locals.prisma;
  const { wallet, signature } = req.body;

  if (!wallet || !signature) {
    return res.status(400).json({ error: 'Wallet and signature required' });
  }

  // Get stored nonce
  const nonceData = nonceStore.get(wallet);
  if (!nonceData) {
    return res.status(400).json({ error: 'No nonce found. Request a new one.' });
  }

  // Check nonce age (max 5 minutes)
  if (Date.now() - nonceData.timestamp > 5 * 60 * 1000) {
    nonceStore.delete(wallet);
    return res.status(400).json({ error: 'Nonce expired. Request a new one.' });
  }

  try {
    // Verify signature
    const publicKey = new PublicKey(wallet);
    const messageBytes = new TextEncoder().encode(nonceData.nonce);
    const signatureBytes = bs58.decode(signature);

    const isValid = nacl.sign.detached.verify(
      messageBytes,
      signatureBytes,
      publicKey.toBytes()
    );

    if (!isValid) {
      return res.status(401).json({ error: 'Invalid signature' });
    }

    // Clear nonce
    nonceStore.delete(wallet);

    // Create or update player
    const player = await prisma.player.upsert({
      where: { wallet },
      update: { lastLogin: new Date() },
      create: { wallet },
      include: { restaurants: true },
    });

    // Generate JWT
    const token = generateToken(wallet);

    res.json({
      token,
      player: {
        wallet: player.wallet,
        totalEarnings: player.totalEarnings,
        stakedAmount: player.stakedAmount,
        restaurants: player.restaurants,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

export default router;
