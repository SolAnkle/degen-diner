import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();

// Get current week's leaderboard
router.get('/', async (req: Request, res: Response) => {
  const prisma: PrismaClient = req.app.locals.prisma;
  const limit = Math.min(parseInt(req.query.limit as string) || 100, 100);

  try {
    const now = new Date();
    const weekStart = getWeekStart(now);
    const period = `weekly-${weekStart.toISOString().split('T')[0]}`;

    const entries = await prisma.leaderboardEntry.findMany({
      where: { period },
      orderBy: { rank: 'asc' },
      take: limit,
    });

    // Calculate time until week ends
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);
    const timeLeftMs = weekEnd.getTime() - now.getTime();

    res.json({
      period,
      entries,
      weekEndsAt: weekEnd.toISOString(),
      timeLeftMs,
      prizePool: 10000, // Configurable
    });
  } catch (error) {
    console.error('Leaderboard error:', error);
    res.status(500).json({ error: 'Failed to get leaderboard' });
  }
});

// Get player's rank
router.get('/rank/:wallet', async (req: Request<{ wallet: string }>, res: Response) => {
  const prisma: PrismaClient = req.app.locals.prisma;
  const { wallet } = req.params;

  try {
    const now = new Date();
    const weekStart = getWeekStart(now);
    const period = `weekly-${weekStart.toISOString().split('T')[0]}`;

    const entry = await prisma.leaderboardEntry.findUnique({
      where: {
        wallet_period: { wallet, period },
      },
    });

    if (!entry) {
      return res.json({ rank: null, earnings: 0, message: 'Not ranked yet' });
    }

    res.json({
      rank: entry.rank,
      earnings: entry.earnings,
      period,
    });
  } catch (error) {
    console.error('Get rank error:', error);
    res.status(500).json({ error: 'Failed to get rank' });
  }
});

// Get historical leaderboards
router.get('/history', async (req: Request, res: Response) => {
  const prisma: PrismaClient = req.app.locals.prisma;

  try {
    // Get distinct periods
    const periods = await prisma.leaderboardEntry.findMany({
      distinct: ['period'],
      select: { period: true },
      orderBy: { period: 'desc' },
      take: 10,
    });

    res.json({
      periods: periods.map((p) => p.period),
    });
  } catch (error) {
    console.error('History error:', error);
    res.status(500).json({ error: 'Failed to get history' });
  }
});

// Get specific period's leaderboard
router.get('/period/:period', async (req: Request<{ period: string }>, res: Response) => {
  const prisma: PrismaClient = req.app.locals.prisma;
  const { period } = req.params;

  try {
    const entries = await prisma.leaderboardEntry.findMany({
      where: { period },
      orderBy: { rank: 'asc' },
      take: 100,
    });

    res.json({
      period,
      entries,
    });
  } catch (error) {
    console.error('Period leaderboard error:', error);
    res.status(500).json({ error: 'Failed to get period leaderboard' });
  }
});

function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export default router;
