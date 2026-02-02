export const RESTAURANT_TYPES = {
  FOOD_TRUCK: 'food_truck',
  DINER: 'diner',
  CHAIN: 'chain',
  FRANCHISE: 'franchise',
} as const;

export type RestaurantType = typeof RESTAURANT_TYPES[keyof typeof RESTAURANT_TYPES];

export const RESTAURANT_CONFIG = {
  [RESTAURANT_TYPES.FOOD_TRUCK]: {
    name: 'Food Truck',
    icon: '🚚',
    cost: 100,
    baseRate: 1, // per hour
    color: 'from-gray-500 to-gray-600',
  },
  [RESTAURANT_TYPES.DINER]: {
    name: 'Diner',
    icon: '🍳',
    cost: 500,
    baseRate: 6,
    color: 'from-green-500 to-emerald-600',
  },
  [RESTAURANT_TYPES.CHAIN]: {
    name: 'Chain',
    icon: '🏬',
    cost: 2000,
    baseRate: 30,
    color: 'from-blue-500 to-cyan-600',
  },
  [RESTAURANT_TYPES.FRANCHISE]: {
    name: 'Franchise',
    icon: '🏢',
    cost: 10000,
    baseRate: 200,
    color: 'from-purple-500 to-pink-600',
  },
};

export const STAKING_TIERS = {
  NONE: { name: 'None', minStake: 0, multiplier: 1, color: 'text-gray-400' },
  BRONZE: { name: 'Bronze', minStake: 100, multiplier: 1.1, color: 'text-amber-600' },
  SILVER: { name: 'Silver', minStake: 1000, multiplier: 1.25, color: 'text-gray-300' },
  GOLD: { name: 'Gold', minStake: 5000, multiplier: 1.5, color: 'text-yellow-400' },
  DIAMOND: { name: 'Diamond', minStake: 20000, multiplier: 2, color: 'text-cyan-400' },
} as const;

export const UPGRADE_COST_MULTIPLIER = 50; // cost = 50 * level

export interface Restaurant {
  id: string;
  type: RestaurantType;
  level: number;
  kitchenSpeed: number;
  menuItems: number;
  staffCount: number;
  lastClaim: Date;
}

export interface Player {
  wallet: string;
  stakedAmount: number;
  totalEarnings: number;
  restaurants: Restaurant[];
}

export function calculateEarningsPerHour(restaurant: Restaurant, stakingMultiplier: number): number {
  const config = RESTAURANT_CONFIG[restaurant.type];
  const baseRate = config.baseRate;
  const levelMultiplier = 1 + (restaurant.level - 1) * 0.1;
  const kitchenMultiplier = 1 + (restaurant.kitchenSpeed - 1) * 0.1;
  const staffMultiplier = 1 + (restaurant.staffCount - 1) * 0.1;

  return baseRate * levelMultiplier * kitchenMultiplier * staffMultiplier * stakingMultiplier;
}

export function getStakingTier(stakedAmount: number) {
  if (stakedAmount >= STAKING_TIERS.DIAMOND.minStake) return STAKING_TIERS.DIAMOND;
  if (stakedAmount >= STAKING_TIERS.GOLD.minStake) return STAKING_TIERS.GOLD;
  if (stakedAmount >= STAKING_TIERS.SILVER.minStake) return STAKING_TIERS.SILVER;
  if (stakedAmount >= STAKING_TIERS.BRONZE.minStake) return STAKING_TIERS.BRONZE;
  return STAKING_TIERS.NONE;
}
