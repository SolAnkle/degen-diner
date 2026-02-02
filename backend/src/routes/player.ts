import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();

// Get player data
router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  const prisma: PrismaClient = req.app.locals.prisma;
  const wallet = req.wallet!;

  try {
    const player = await prisma.player.findUnique({
      where: { wallet },
      include: { restaurants: true },
    });

    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }

    res.json({
      wallet: player.wallet,
      totalEarnings: player.totalEarnings,
      stakedAmount: player.stakedAmount,
      restaurants: player.restaurants,
      createdAt: player.createdAt,
    });
  } catch (error) {
    console.error('Get player error:', error);
    res.status(500).json({ error: 'Failed to get player data' });
  }
});

// Update staked amount (will be replaced with on-chain data sync)
router.post('/stake', authMiddleware, async (req: AuthRequest, res: Response) => {
  const prisma: PrismaClient = req.app.locals.prisma;
  const wallet = req.wallet!;
  const { amount, action } = req.body;

  if (typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({ error: 'Invalid amount' });
  }

  if (action !== 'stake' && action !== 'unstake') {
    return res.status(400).json({ error: 'Action must be stake or unstake' });
  }

  try {
    const player = await prisma.player.findUnique({ where: { wallet } });
    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }

    let newStakedAmount: number;
    if (action === 'stake') {
      newStakedAmount = player.stakedAmount + amount;
    } else {
      if (amount > player.stakedAmount) {
        return res.status(400).json({ error: 'Cannot unstake more than staked amount' });
      }
      newStakedAmount = player.stakedAmount - amount;
    }

    const updated = await prisma.player.update({
      where: { wallet },
      data: { stakedAmount: newStakedAmount },
    });

    res.json({
      stakedAmount: updated.stakedAmount,
      action,
      amount,
    });
  } catch (error) {
    console.error('Stake error:', error);
    res.status(500).json({ error: 'Stake operation failed' });
  }
});

export default router;
