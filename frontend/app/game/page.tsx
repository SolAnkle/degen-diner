'use client';

import { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { EarningsDisplay } from '@/components/game/EarningsDisplay';
import { RestaurantCard } from '@/components/game/RestaurantCard';
import { MintButton } from '@/components/game/MintButton';
import { StakingPanel } from '@/components/staking/StakingPanel';
import {
  Restaurant,
  RestaurantType,
  RESTAURANT_TYPES,
  calculateEarningsPerHour,
  getStakingTier,
  RESTAURANT_CONFIG,
  UPGRADE_COST_MULTIPLIER,
} from '@/lib/constants';

// Mock initial state - will be replaced with backend/blockchain data
const INITIAL_MOCK_RESTAURANTS: Restaurant[] = [
  {
    id: '1',
    type: RESTAURANT_TYPES.FOOD_TRUCK,
    level: 2,
    kitchenSpeed: 1,
    menuItems: 1,
    staffCount: 1,
    lastClaim: new Date(),
  },
];

export default function GamePage() {
  const { connected, publicKey } = useWallet();
  const router = useRouter();

  // Game state - will be replaced with backend data
  const [tokenBalance, setTokenBalance] = useState(1000);
  const [stakedAmount, setStakedAmount] = useState(0);
  const [restaurants, setRestaurants] = useState<Restaurant[]>(INITIAL_MOCK_RESTAURANTS);
  const [unclaimedEarnings, setUnclaimedEarnings] = useState(0);

  // Redirect if not connected
  useEffect(() => {
    if (!connected) {
      router.push('/');
    }
  }, [connected, router]);

  // Calculate totals
  const stakingTier = getStakingTier(stakedAmount);
  const totalEarningsPerHour = restaurants.reduce(
    (sum, r) => sum + calculateEarningsPerHour(r, stakingTier.multiplier),
    0
  );

  // Simulate earnings accumulation
  useEffect(() => {
    const perSecond = totalEarningsPerHour / 3600;
    const interval = setInterval(() => {
      setUnclaimedEarnings((prev) => prev + perSecond);
    }, 1000);

    return () => clearInterval(interval);
  }, [totalEarningsPerHour]);

  // Handlers
  const handleClaim = () => {
    setTokenBalance((prev) => prev + unclaimedEarnings);
    setUnclaimedEarnings(0);
    // TODO: Call backend/blockchain to claim
  };

  const handleMint = (type: RestaurantType) => {
    const config = RESTAURANT_CONFIG[type];
    if (tokenBalance < config.cost) return;

    setTokenBalance((prev) => prev - config.cost);
    const newRestaurant: Restaurant = {
      id: Date.now().toString(),
      type,
      level: 1,
      kitchenSpeed: 1,
      menuItems: 1,
      staffCount: 1,
      lastClaim: new Date(),
    };
    setRestaurants((prev) => [...prev, newRestaurant]);
    // TODO: Call backend/blockchain to mint NFT
  };

  const handleUpgrade = (restaurantId: string, stat: 'level' | 'kitchenSpeed' | 'menuItems' | 'staffCount') => {
    const restaurant = restaurants.find((r) => r.id === restaurantId);
    if (!restaurant) return;

    const currentValue = restaurant[stat];
    const cost = UPGRADE_COST_MULTIPLIER * (currentValue + 1);

    if (tokenBalance < cost || currentValue >= 10) return;

    setTokenBalance((prev) => prev - cost);
    setRestaurants((prev) =>
      prev.map((r) =>
        r.id === restaurantId ? { ...r, [stat]: r[stat] + 1 } : r
      )
    );
    // TODO: Call backend/blockchain to upgrade
  };

  const handleStake = (amount: number) => {
    if (amount > tokenBalance) return;
    setTokenBalance((prev) => prev - amount);
    setStakedAmount((prev) => prev + amount);
    // TODO: Call staking contract
  };

  const handleUnstake = (amount: number) => {
    if (amount > stakedAmount) return;
    setStakedAmount((prev) => prev - amount);
    setTokenBalance((prev) => prev + amount);
    // TODO: Call staking contract
  };

  if (!connected) {
    return null;
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Your Empire</h1>
          <p className="text-gray-400">
            Wallet: {publicKey?.toBase58().slice(0, 8)}...{publicKey?.toBase58().slice(-4)}
          </p>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gray-900/50 rounded-xl p-4 border border-gray-800">
            <p className="text-gray-400 text-sm">Balance</p>
            <p className="text-xl font-bold text-orange-400">{tokenBalance.toLocaleString()} $DEGEN</p>
          </div>
          <div className="bg-gray-900/50 rounded-xl p-4 border border-gray-800">
            <p className="text-gray-400 text-sm">Staked</p>
            <p className="text-xl font-bold text-purple-400">{stakedAmount.toLocaleString()} $DEGEN</p>
          </div>
          <div className="bg-gray-900/50 rounded-xl p-4 border border-gray-800">
            <p className="text-gray-400 text-sm">Restaurants</p>
            <p className="text-xl font-bold text-green-400">{restaurants.length}</p>
          </div>
          <div className="bg-gray-900/50 rounded-xl p-4 border border-gray-800">
            <p className="text-gray-400 text-sm">Tier</p>
            <p className={`text-xl font-bold ${stakingTier.color}`}>{stakingTier.name}</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Earnings & Staking */}
          <div className="space-y-6">
            <EarningsDisplay
              totalPerHour={totalEarningsPerHour}
              unclaimedEarnings={unclaimedEarnings}
              onClaim={handleClaim}
            />
            <StakingPanel
              stakedAmount={stakedAmount}
              tokenBalance={tokenBalance}
              onStake={handleStake}
              onUnstake={handleUnstake}
            />
          </div>

          {/* Right Column - Restaurants */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Your Restaurants</h2>
              <div className="w-48">
                <MintButton tokenBalance={tokenBalance} onMint={handleMint} />
              </div>
            </div>

            {restaurants.length === 0 ? (
              <div className="text-center py-16 bg-gray-900/30 rounded-2xl border border-dashed border-gray-700">
                <span className="text-6xl mb-4 block">🏪</span>
                <p className="text-gray-400 mb-4">No restaurants yet!</p>
                <p className="text-sm text-gray-500">Buy your first restaurant to start earning $DEGEN</p>
              </div>
            ) : (
              <motion.div
                layout
                className="grid md:grid-cols-2 gap-4"
              >
                {restaurants.map((restaurant) => (
                  <RestaurantCard
                    key={restaurant.id}
                    restaurant={restaurant}
                    stakingMultiplier={stakingTier.multiplier}
                    tokenBalance={tokenBalance}
                    onUpgrade={handleUpgrade}
                  />
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
