'use client';

import { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { StakingPanel } from '@/components/staking/StakingPanel';
import { getStakingTier, STAKING_TIERS } from '@/lib/constants';

export default function StakePage() {
  const { connected, publicKey } = useWallet();
  const router = useRouter();

  // Mock state - will be replaced with blockchain data
  const [tokenBalance, setTokenBalance] = useState(5000);
  const [stakedAmount, setStakedAmount] = useState(500);

  useEffect(() => {
    if (!connected) {
      router.push('/');
    }
  }, [connected, router]);

  const handleStake = (amount: number) => {
    if (amount > tokenBalance) return;
    setTokenBalance((prev) => prev - amount);
    setStakedAmount((prev) => prev + amount);
  };

  const handleUnstake = (amount: number) => {
    if (amount > stakedAmount) return;
    setStakedAmount((prev) => prev - amount);
    setTokenBalance((prev) => prev + amount);
  };

  const currentTier = getStakingTier(stakedAmount);
  const allTiers = [
    STAKING_TIERS.NONE,
    STAKING_TIERS.BRONZE,
    STAKING_TIERS.SILVER,
    STAKING_TIERS.GOLD,
    STAKING_TIERS.DIAMOND,
  ];

  if (!connected) return null;

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Staking</h1>
        <p className="text-gray-400 mb-8">
          Stake $DEGEN tokens to boost your earnings multiplier
        </p>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Staking Panel */}
          <StakingPanel
            stakedAmount={stakedAmount}
            tokenBalance={tokenBalance}
            onStake={handleStake}
            onUnstake={handleUnstake}
          />

          {/* Tier Info */}
          <div className="bg-gray-900/50 rounded-2xl p-6 border border-gray-800">
            <h2 className="text-xl font-bold mb-6">Staking Tiers</h2>

            <div className="space-y-4">
              {allTiers.slice(1).map((tier, index) => {
                const isActive = stakedAmount >= tier.minStake;
                const isCurrent = currentTier.name === tier.name;

                return (
                  <motion.div
                    key={tier.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`p-4 rounded-xl border transition-all ${
                      isCurrent
                        ? 'border-purple-500 bg-purple-500/10'
                        : isActive
                        ? 'border-gray-700 bg-gray-800/30'
                        : 'border-gray-800 bg-gray-900/30 opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">
                          {tier.name === 'Bronze' && '🥉'}
                          {tier.name === 'Silver' && '🥈'}
                          {tier.name === 'Gold' && '🥇'}
                          {tier.name === 'Diamond' && '💎'}
                        </span>
                        <div>
                          <h3 className={`font-bold ${tier.color}`}>{tier.name}</h3>
                          <p className="text-sm text-gray-500">
                            {tier.minStake.toLocaleString()}+ $DEGEN
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-purple-400">
                          {tier.multiplier}x
                        </p>
                        <p className="text-xs text-gray-500">multiplier</p>
                      </div>
                    </div>

                    {isCurrent && (
                      <div className="mt-3 pt-3 border-t border-purple-500/30">
                        <p className="text-sm text-purple-300">
                          Current tier - All earnings boosted by {tier.multiplier}x
                        </p>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Benefits Section */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold mb-6">Staking Benefits</h2>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              {
                icon: '📈',
                title: 'Earnings Boost',
                description: 'All restaurant earnings are multiplied by your tier bonus',
              },
              {
                icon: '🔒',
                title: 'Secure Staking',
                description: 'Your tokens are locked in a secure Solana smart contract',
              },
              {
                icon: '⚡',
                title: 'Instant Unstake',
                description: 'Unstake anytime with no lockup period or penalties',
              },
            ].map((benefit, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="bg-gray-900/30 rounded-xl p-6 border border-gray-800"
              >
                <span className="text-4xl mb-4 block">{benefit.icon}</span>
                <h3 className="font-bold mb-2">{benefit.title}</h3>
                <p className="text-sm text-gray-400">{benefit.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
