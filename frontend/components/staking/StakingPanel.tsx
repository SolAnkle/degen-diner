'use client';

import { FC, useState } from 'react';
import { motion } from 'framer-motion';
import { getStakingTier, STAKING_TIERS } from '@/lib/constants';

interface Props {
  stakedAmount: number;
  tokenBalance: number;
  onStake: (amount: number) => void;
  onUnstake: (amount: number) => void;
}

export const StakingPanel: FC<Props> = ({ stakedAmount, tokenBalance, onStake, onUnstake }) => {
  const [stakeAmount, setStakeAmount] = useState('');
  const [mode, setMode] = useState<'stake' | 'unstake'>('stake');

  const currentTier = getStakingTier(stakedAmount);
  const allTiers = [STAKING_TIERS.BRONZE, STAKING_TIERS.SILVER, STAKING_TIERS.GOLD, STAKING_TIERS.DIAMOND];

  const handleSubmit = () => {
    const amount = parseFloat(stakeAmount);
    if (isNaN(amount) || amount <= 0) return;

    if (mode === 'stake') {
      if (amount <= tokenBalance) {
        onStake(amount);
        setStakeAmount('');
      }
    } else {
      if (amount <= stakedAmount) {
        onUnstake(amount);
        setStakeAmount('');
      }
    }
  };

  const maxAmount = mode === 'stake' ? tokenBalance : stakedAmount;

  return (
    <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 border border-purple-500/30">
      {/* Current Tier Display */}
      <div className="text-center mb-6">
        <p className="text-gray-400 text-sm mb-1">Your Staking Tier</p>
        <h3 className={`text-3xl font-bold ${currentTier.color}`}>
          {currentTier.name === 'None' ? 'No Tier' : currentTier.name}
        </h3>
        <p className="text-lg text-purple-400 mt-1">
          {currentTier.multiplier}x Multiplier
        </p>
      </div>

      {/* Staked Amount */}
      <div className="bg-gray-800/50 rounded-xl p-4 mb-6">
        <div className="flex justify-between items-center">
          <span className="text-gray-400">Staked</span>
          <span className="text-xl font-bold text-purple-400">
            {stakedAmount.toLocaleString()} $DEGEN
          </span>
        </div>
      </div>

      {/* Tier Progress */}
      <div className="mb-6">
        <p className="text-sm text-gray-400 mb-3">Tier Progress</p>
        <div className="space-y-2">
          {allTiers.map((tier) => {
            const progress = Math.min((stakedAmount / tier.minStake) * 100, 100);
            const isActive = stakedAmount >= tier.minStake;

            return (
              <div key={tier.name} className="flex items-center gap-3">
                <span className={`text-xs w-16 ${isActive ? tier.color : 'text-gray-500'}`}>
                  {tier.name}
                </span>
                <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className={`h-full rounded-full ${
                      isActive ? 'bg-purple-500' : 'bg-gray-600'
                    }`}
                  />
                </div>
                <span className="text-xs text-gray-500 w-20 text-right">
                  {tier.minStake.toLocaleString()}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mode Toggle */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setMode('stake')}
          className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
            mode === 'stake'
              ? 'bg-purple-500 text-white'
              : 'bg-gray-800 text-gray-400 hover:text-white'
          }`}
        >
          Stake
        </button>
        <button
          onClick={() => setMode('unstake')}
          className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
            mode === 'unstake'
              ? 'bg-purple-500 text-white'
              : 'bg-gray-800 text-gray-400 hover:text-white'
          }`}
        >
          Unstake
        </button>
      </div>

      {/* Amount Input */}
      <div className="relative mb-4">
        <input
          type="number"
          value={stakeAmount}
          onChange={(e) => setStakeAmount(e.target.value)}
          placeholder="Enter amount"
          className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
        />
        <button
          onClick={() => setStakeAmount(maxAmount.toString())}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-purple-400 hover:text-purple-300"
        >
          MAX
        </button>
      </div>

      <p className="text-xs text-gray-500 mb-4">
        Available: {maxAmount.toLocaleString()} $DEGEN
      </p>

      {/* Submit Button */}
      <button
        onClick={handleSubmit}
        disabled={!stakeAmount || parseFloat(stakeAmount) <= 0 || parseFloat(stakeAmount) > maxAmount}
        className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-bold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {mode === 'stake' ? 'Stake Tokens' : 'Unstake Tokens'}
      </button>
    </div>
  );
};
