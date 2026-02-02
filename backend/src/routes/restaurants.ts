import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { calculateEarnings, RESTAURANT_CONFIG, UPGRADE_COST_MULTIPLIER } from '../services/earnings';

const router = Router();

// Get all restaurants for player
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

    // Calculate unclaimed earnings for each restaurant
    const restaurantsWithEarnings = player.restaurants.map((restaurant) => {
      const earnings = calculateEarnings(restaurant, player.stakedAmount);
      return {
        ...restaurant,
        unclaimedEarnings: earnings,
        earningsPerHour: getEarningsPerHour(restaurant, player.stakedAmount),
      };
    });

    res.json(restaurantsWithEarnings);
  } catch (error) {
    console.error('Get restaurants error:', error);
    res.status(500).json({ error: 'Failed to get restaurants' });
  }
});

// Mint new restaurant
router.post('/mint', authMiddleware, async (req: AuthRequest, res: Response) => {
  const prisma: PrismaClient = req.app.locals.prisma;
  const wallet = req.wallet!;
  const { type } = req.body;

  const validTypes = ['food_truck', 'diner', 'chain', 'franchise'];
  if (!validTypes.includes(type)) {
    return res.status(400).json({ error: 'Invalid restaurant type' });
  }

  const config = RESTAURANT_CONFIG[type as keyof typeof RESTAURANT_CONFIG];
  if (!config) {
    return res.status(400).json({ error: 'Invalid restaurant type' });
  }

  try {
    const player = await prisma.player.findUnique({ where: { wallet } });
    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }

    // In production, this would verify on-chain token transfer
    // For now, we just create the restaurant
    const restaurant = await prisma.restaurant.create({
      data: {
        ownerId: player.id,
        type,
        level: 1,
        kitchenSpeed: 1,
        menuItems: 1,
        staffCount: 1,
      },
    });

    res.json({
      restaurant,
      cost: config.cost,
      message: `Minted ${config.name}!`,
    });
  } catch (error) {
    console.error('Mint error:', error);
    res.status(500).json({ error: 'Failed to mint restaurant' });
  }
});

// Claim earnings
router.post('/claim', authMiddleware, async (req: AuthRequest, res: Response) => {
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

    // Calculate total unclaimed earnings
    let totalEarnings = 0;
    const now = new Date();

    for (const restaurant of player.restaurants) {
      totalEarnings += calculateEarnings(restaurant, player.stakedAmount);
    }

    // Update all restaurants' lastClaim and add to totalEarnings
    await prisma.$transaction([
      prisma.restaurant.updateMany({
        where: { ownerId: player.id },
        data: { lastClaim: now },
      }),
      prisma.player.update({
        where: { wallet },
        data: { totalEarnings: player.totalEarnings + totalEarnings },
      }),
    ]);

    res.json({
      claimed: totalEarnings,
      newTotal: player.totalEarnings + totalEarnings,
    });
  } catch (error) {
    console.error('Claim error:', error);
    res.status(500).json({ error: 'Failed to claim earnings' });
  }
});

// Upgrade restaurant
router.post('/:id/upgrade', authMiddleware, async (req: AuthRequest & { params: { id: string } }, res: Response) => {
  const prisma: PrismaClient = req.app.locals.prisma;
  const wallet = req.wallet!;
  const id = req.params.id;
  const { stat } = req.body;

  const validStats = ['level', 'kitchenSpeed', 'menuItems', 'staffCount'];
  if (!validStats.includes(stat)) {
    return res.status(400).json({ error: 'Invalid stat to upgrade' });
  }

  try {
    const player = await prisma.player.findUnique({ where: { wallet } });
    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }

    const restaurant = await prisma.restaurant.findFirst({
      where: { id, ownerId: player.id },
    });

    if (!restaurant) {
      return res.status(404).json({ error: 'Restaurant not found or not owned' });
    }

    const currentValue = restaurant[stat as keyof typeof restaurant] as number;
    if (currentValue >= 10) {
      return res.status(400).json({ error: 'Stat is already at max level' });
    }

    const cost = UPGRADE_COST_MULTIPLIER * (currentValue + 1);

    // In production, verify on-chain token burn
    // For now, just upgrade
    const updated = await prisma.restaurant.update({
      where: { id },
      data: { [stat]: currentValue + 1 },
    });

    res.json({
      restaurant: updated,
      cost,
      stat,
      newValue: currentValue + 1,
    });
  } catch (error) {
    console.error('Upgrade error:', error);
    res.status(500).json({ error: 'Failed to upgrade restaurant' });
  }
});

// Helper function
function getEarningsPerHour(restaurant: { type: string; level: number; kitchenSpeed: number; menuItems: number; staffCount: number }, stakedAmount: number): number {
  const config = RESTAURANT_CONFIG[restaurant.type as keyof typeof RESTAURANT_CONFIG];
  if (!config) return 0;

  const stakingMultiplier = getStakingMultiplier(stakedAmount);
  const levelMultiplier = 1 + (restaurant.level - 1) * 0.1;
  const kitchenMultiplier = 1 + (restaurant.kitchenSpeed - 1) * 0.1;
  const staffMultiplier = 1 + (restaurant.staffCount - 1) * 0.1;

  return config.baseRate * levelMultiplier * kitchenMultiplier * staffMultiplier * stakingMultiplier;
}

function getStakingMultiplier(stakedAmount: number): number {
  if (stakedAmount >= 20000) return 2;
  if (stakedAmount >= 5000) return 1.5;
  if (stakedAmount >= 1000) return 1.25;
  if (stakedAmount >= 100) return 1.1;
  return 1;
}

export default router;
