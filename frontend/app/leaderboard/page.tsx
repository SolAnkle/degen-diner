'use client';

import { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

interface LeaderboardEntry {
  rank: number;
  wallet: string;
  earnings: number;
  restaurants: number;
  tier: string;
}

// Mock leaderboard data
const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, wallet: '7nYB...3kPq', earnings: 125000, restaurants: 12, tier: 'Diamond' },
  { rank: 2, wallet: '9xKm...7wLr', earnings: 98500, restaurants: 8, tier: 'Diamond' },
  { rank: 3, wallet: '3pVn...2mQs', earnings: 76200, restaurants: 7, tier: 'Gold' },
  { rank: 4, wallet: '5tRx...9nBc', earnings: 54300, restaurants: 5, tier: 'Gold' },
  { rank: 5, wallet: '2kLm...4pWq', earnings: 43100, restaurants: 6, tier: 'Silver' },
  { rank: 6, wallet: '8vNx...1rTs', earnings: 32400, restaurants: 4, tier: 'Silver' },
  { rank: 7, wallet: '6jPq...5mKr', earnings: 28700, restaurants: 4, tier: 'Bronze' },
  { rank: 8, wallet: '4wRs...8nLp', earnings: 21500, restaurants: 3, tier: 'Bronze' },
  { rank: 9, wallet: '1xTv...6kQm', earnings: 15800, restaurants: 2, tier: 'Bronze' },
  { rank: 10, wallet: '9pLr...3wNx', earnings: 12300, restaurants: 2, tier: 'None' },
];

const PRIZE_POOL = 10000;
const PRIZE_DISTRIBUTION = [0.3, 0.2, 0.15, 0.1, 0.08, 0.06, 0.05, 0.03, 0.02, 0.01];

export default function LeaderboardPage() {
  const { connected, publicKey } = useWallet();
  const router = useRouter();
  const [timeLeft, setTimeLeft] = useState('6d 12h 34m');

  useEffect(() => {
    if (!connected) {
      router.push('/');
    }
  }, [connected, router]);

  // Simulate countdown
  useEffect(() => {
    const interval = setInterval(() => {
      // This would be calculated from actual end time
      setTimeLeft('6d 12h 33m');
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'Diamond': return 'text-cyan-400';
      case 'Gold': return 'text-yellow-400';
      case 'Silver': return 'text-gray-300';
      case 'Bronze': return 'text-amber-600';
      default: return 'text-gray-500';
    }
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  if (!connected) return null;

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Weekly Leaderboard</h1>
          <p className="text-gray-400">Top earners win from the prize pool</p>
        </div>

        {/* Prize Pool & Timer */}
        <div className="grid sm:grid-cols-2 gap-6 mb-8">
          <div className="bg-gradient-to-br from-orange-900/30 to-yellow-900/30 rounded-2xl p-6 border border-orange-500/30 text-center">
            <p className="text-gray-400 text-sm mb-2">Prize Pool</p>
            <p className="text-4xl font-bold text-orange-400">
              {PRIZE_POOL.toLocaleString()}
            </p>
            <p className="text-orange-300">$DEGEN</p>
          </div>

          <div className="bg-gradient-to-br from-purple-900/30 to-pink-900/30 rounded-2xl p-6 border border-purple-500/30 text-center">
            <p className="text-gray-400 text-sm mb-2">Week Ends In</p>
            <p className="text-4xl font-bold text-purple-400">{timeLeft}</p>
            <p className="text-purple-300">Until reset</p>
          </div>
        </div>

        {/* Prize Distribution */}
        <div className="bg-gray-900/50 rounded-xl p-4 mb-8 border border-gray-800">
          <p className="text-sm text-gray-400 mb-3">Prize Distribution</p>
          <div className="flex flex-wrap gap-2">
            {PRIZE_DISTRIBUTION.map((percent, i) => (
              <div key={i} className="bg-gray-800 rounded-lg px-3 py-1 text-sm">
                <span className="text-gray-500">#{i + 1}</span>{' '}
                <span className="text-orange-400">{(PRIZE_POOL * percent).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Leaderboard Table */}
        <div className="bg-gray-900/50 rounded-2xl border border-gray-800 overflow-hidden">
          <div className="grid grid-cols-12 gap-4 p-4 bg-gray-800/50 text-sm font-medium text-gray-400">
            <div className="col-span-1">Rank</div>
            <div className="col-span-4">Player</div>
            <div className="col-span-2 text-right">Tier</div>
            <div className="col-span-2 text-right">Restaurants</div>
            <div className="col-span-3 text-right">Earnings</div>
          </div>

          <div className="divide-y divide-gray-800">
            {MOCK_LEADERBOARD.map((entry, index) => {
              const isCurrentUser = publicKey?.toBase58().includes(entry.wallet.slice(0, 4));
              const prize = PRIZE_POOL * (PRIZE_DISTRIBUTION[index] || 0);

              return (
                <motion.div
                  key={entry.rank}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`grid grid-cols-12 gap-4 p-4 items-center ${
                    isCurrentUser ? 'bg-orange-500/10' : 'hover:bg-gray-800/30'
                  } transition-colors`}
                >
                  <div className="col-span-1">
                    <span className={`text-lg ${entry.rank <= 3 ? 'text-2xl' : 'text-gray-400'}`}>
                      {getRankBadge(entry.rank)}
                    </span>
                  </div>
                  <div className="col-span-4">
                    <p className="font-medium">{entry.wallet}</p>
                    {prize > 0 && (
                      <p className="text-xs text-green-400">
                        Prize: {prize.toLocaleString()} $DEGEN
                      </p>
                    )}
                  </div>
                  <div className={`col-span-2 text-right font-medium ${getTierColor(entry.tier)}`}>
                    {entry.tier}
                  </div>
                  <div className="col-span-2 text-right text-gray-400">
                    {entry.restaurants}
                  </div>
                  <div className="col-span-3 text-right">
                    <span className="text-orange-400 font-bold">
                      {entry.earnings.toLocaleString()}
                    </span>
                    <span className="text-gray-500 text-sm ml-1">$DEGEN</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Your Rank */}
        <div className="mt-8 bg-gray-900/50 rounded-xl p-6 border border-gray-800 text-center">
          <p className="text-gray-400 mb-2">Your Current Rank</p>
          <p className="text-4xl font-bold text-orange-400 mb-2">#47</p>
          <p className="text-gray-500 text-sm">
            Earn more to climb the leaderboard and win prizes!
          </p>
        </div>
      </div>
    </div>
  );
}
