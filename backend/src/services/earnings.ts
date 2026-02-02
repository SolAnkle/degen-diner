import { PrismaClient } from '@prisma/client';

export const RESTAURANT_CONFIG = {
  food_truck: { name: 'Food Truck', cost: 100, baseRate: 1 },
  diner: { name: 'Diner', cost: 500, baseRate: 6 },
  chain: { name: 'Chain', cost: 2000, baseRate: 30 },
  franchise: { name: 'Franchise', cost: 10000, baseRate: 200 },
};

export const UPGRADE_COST_MULTIPLIER = 50;

export const STAKING_TIERS = {
  NONE: { minStake: 0, multiplier: 1 },
  BRONZE: { minStake: 100, multiplier: 1.1 },
  SILVER: { minStake: 1000, multiplier: 1.25 },
  GOLD: { minStake: 5000, multiplier: 1.5 },
  DIAMOND: { minStake: 20000, multiplier: 2 },
};

export function getStakingMultiplier(stakedAmount: number): number {
  if (stakedAmount >= STAKING_TIERS.DIAMOND.minStake) return STAKING_TIERS.DIAMOND.multiplier;
  if (stakedAmount >= STAKING_TIERS.GOLD.minStake) return STAKING_TIERS.GOLD.multiplier;
  if (stakedAmount >= STAKING_TIERS.SILVER.minStake) return STAKING_TIERS.SILVER.multiplier;
  if (stakedAmount >= STAKING_TIERS.BRONZE.minStake) return STAKING_TIERS.BRONZE.multiplier;
  return STAKING_TIERS.NONE.multiplier;
}

export function calculateEarningsPerHour(
  restaurant: {
    type: string;
    level: number;
    kitchenSpeed: number;
    menuItems: number;
    staffCount: number;
  },
  stakedAmount: number
): number {
  const config = RESTAURANT_CONFIG[restaurant.type as keyof typeof RESTAURANT_CONFIG];
  if (!config) return 0;

  const stakingMultiplier = getStakingMultiplier(stakedAmount);
  const levelMultiplier = 1 + (restaurant.level - 1) * 0.1;
  const kitchenMultiplier = 1 + (restaurant.kitchenSpeed - 1) * 0.1;
  const staffMultiplier = 1 + (restaurant.staffCount - 1) * 0.1;

  return config.baseRate * levelMultiplier * kitchenMultiplier * staffMultiplier * stakingMultiplier;
}

export function calculateEarnings(
  restaurant: {
    type: string;
    level: number;
    kitchenSpeed: number;
    menuItems: number;
    staffCount: number;
    lastClaim: Date;
  },
  stakedAmount: number
): number {
  const earningsPerHour = calculateEarningsPerHour(restaurant, stakedAmount);
  const now = new Date();
  const lastClaim = new Date(restaurant.lastClaim);
  const hoursSinceLastClaim = (now.getTime() - lastClaim.getTime()) / (1000 * 60 * 60);

  return earningsPerHour * hoursSinceLastClaim;
}

// Background job to update leaderboard
export function startEarningsEngine(prisma: PrismaClient) {
  // Update leaderboard every hour
  setInterval(async () => {
    try {
      await updateLeaderboard(prisma);
      console.log('Leaderboard updated');
    } catch (error) {
      console.error('Failed to update leaderboard:', error);
    }
  }, 60 * 60 * 1000); // Every hour

  // Initial update
  updateLeaderboard(prisma).catch(console.error);
}

async function updateLeaderboard(prisma: PrismaClient) {
  const now = new Date();
  const weekStart = getWeekStart(now);
  const period = `weekly-${weekStart.toISOString().split('T')[0]}`;

  // Get all players with their restaurants
  const players = await prisma.player.findMany({
    include: { restaurants: true },
  });

  // Calculate total earnings potential for each player
  const playerEarnings = players.map((player) => {
    const totalEarningsPerHour = player.restaurants.reduce((sum, restaurant) => {
      return sum + calculateEarningsPerHour(restaurant, player.stakedAmount);
    }, 0);

    // Weekly earnings = hourly rate * 168 hours
    const weeklyEarnings = totalEarningsPerHour * 168;

    return {
      wallet: player.wallet,
      earnings: weeklyEarnings,
    };
  });

  // Sort by earnings
  playerEarnings.sort((a, b) => b.earnings - a.earnings);

  // Update leaderboard entries
  for (let i = 0; i < playerEarnings.length; i++) {
    const entry = playerEarnings[i];
    await prisma.leaderboardEntry.upsert({
      where: {
        wallet_period: {
          wallet: entry.wallet,
          period,
        },
      },
      update: {
        earnings: entry.earnings,
        rank: i + 1,
      },
      create: {
        wallet: entry.wallet,
        period,
        earnings: entry.earnings,
        rank: i + 1,
      },
    });
  }
}

function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}
