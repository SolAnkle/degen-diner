'use client';

import { FC, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { useSound } from '@/hooks/useSound';
import { Restaurant, RESTAURANT_CONFIG, calculateEarningsPerHour, UPGRADE_COST_MULTIPLIER } from '@/lib/constants';

interface Props {
  restaurant: Restaurant;
  stakingMultiplier: number;
  tokenBalance: number;
  onUpgrade: (restaurantId: string, stat: 'level' | 'kitchenSpeed' | 'menuItems' | 'staffCount') => void;
}

export const RestaurantCard: FC<Props> = ({ restaurant, stakingMultiplier, tokenBalance, onUpgrade }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [upgradingStat, setUpgradingStat] = useState<string | null>(null);
  const { play } = useSound();
  const config = RESTAURANT_CONFIG[restaurant.type];
  const earningsPerHour = calculateEarningsPerHour(restaurant, stakingMultiplier);

  const stats = [
    { key: 'level' as const, label: 'Level', value: restaurant.level, max: 10, icon: '⭐' },
    { key: 'kitchenSpeed' as const, label: 'Kitchen', value: restaurant.kitchenSpeed, max: 10, icon: '🔥' },
    { key: 'menuItems' as const, label: 'Menu', value: restaurant.menuItems, max: 10, icon: '📋' },
    { key: 'staffCount' as const, label: 'Staff', value: restaurant.staffCount, max: 10, icon: '👨‍🍳' },
  ];

  const getUpgradeCost = (currentLevel: number) => UPGRADE_COST_MULTIPLIER * (currentLevel + 1);

  const handleUpgrade = async (stat: 'level' | 'kitchenSpeed' | 'menuItems' | 'staffCount') => {
    setUpgradingStat(stat);
    play('upgrade');
    await new Promise(r => setTimeout(r, 300));
    onUpgrade(restaurant.id, stat);
    setUpgradingStat(null);
  };

  return (
    <GlassCard
      glowColor={restaurant.type === 'franchise' ? 'purple' : restaurant.type === 'chain' ? 'blue' : 'orange'}
      hover={false}
      className="relative"
    >
      {/* Gradient header bar */}
      <div className={`h-1 bg-gradient-to-r ${config.color}`} />

      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            {/* Animated restaurant icon */}
            <motion.div
              className="relative"
              animate={{
                y: [0, -5, 0],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <span className="text-6xl">{config.icon}</span>
              {/* Steam/smoke effect */}
              <motion.div
                className="absolute -top-2 left-1/2 -translate-x-1/2 text-2xl opacity-50"
                animate={{
                  y: [0, -10],
                  opacity: [0.5, 0],
                  scale: [1, 1.5],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                }}
              >
                💨
              </motion.div>
            </motion.div>

            <div>
              <h3 className="text-xl font-bold text-white">{config.name}</h3>
              <p className="text-sm text-gray-400">Level {restaurant.level}</p>
            </div>
          </div>

          {/* Earnings badge */}
          <motion.div
            className="text-right"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <p className="text-green-400 font-bold text-lg">+{earningsPerHour.toFixed(2)}</p>
            <p className="text-xs text-gray-500">per hour</p>
          </motion.div>
        </div>

        {/* Cooking animation */}
        <div className="flex justify-center gap-2 mb-4">
          {[...Array(4)].map((_, i) => (
            <motion.div
              key={i}
              className="w-3 h-3 rounded-full"
              style={{
                background: `linear-gradient(135deg, #f97316, #facc15)`,
              }}
              animate={{
                y: [0, -12, 0],
                scale: [1, 1.2, 1],
              }}
              transition={{
                duration: 0.8,
                repeat: Infinity,
                delay: i * 0.15,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-4 gap-2 mb-4">
          {stats.map((stat) => (
            <motion.div
              key={stat.key}
              className="text-center p-2 rounded-lg bg-white/5"
              whileHover={{ scale: 1.05, backgroundColor: 'rgba(255,255,255,0.1)' }}
            >
              <span className="text-lg">{stat.icon}</span>
              <p className="text-xs text-gray-500">{stat.label}</p>
              <p className="font-bold text-orange-400">{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Expand Button */}
        <motion.button
          onClick={() => {
            setIsExpanded(!isExpanded);
            play('click');
          }}
          className="w-full py-2 text-sm text-gray-400 hover:text-white transition-colors flex items-center justify-center gap-2"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <span>{isExpanded ? 'Hide Upgrades' : 'Show Upgrades'}</span>
          <motion.span
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ duration: 0.3 }}
          >
            ▼
          </motion.span>
        </motion.button>

        {/* Upgrade Section */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="mt-4 pt-4 border-t border-white/10 space-y-3">
                {stats.map((stat, index) => {
                  const cost = getUpgradeCost(stat.value);
                  const canAfford = tokenBalance >= cost;
                  const isMaxed = stat.value >= stat.max;
                  const isUpgrading = upgradingStat === stat.key;

                  return (
                    <motion.div
                      key={stat.key}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{stat.icon}</span>
                        <div>
                          <p className="font-medium text-white">{stat.label}</p>
                          <div className="flex items-center gap-2">
                            {/* Progress bar */}
                            <div className="w-20 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                              <motion.div
                                className="h-full bg-gradient-to-r from-orange-500 to-yellow-500"
                                initial={{ width: 0 }}
                                animate={{ width: `${(stat.value / stat.max) * 100}%` }}
                              />
                            </div>
                            <span className="text-xs text-gray-500">{stat.value}/{stat.max}</span>
                          </div>
                        </div>
                      </div>

                      <Button
                        variant={isMaxed ? 'ghost' : canAfford ? 'success' : 'ghost'}
                        size="sm"
                        onClick={() => handleUpgrade(stat.key)}
                        disabled={!canAfford || isMaxed}
                        isLoading={isUpgrading}
                      >
                        {isMaxed ? '✓ MAX' : `${cost} $DEGEN`}
                      </Button>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </GlassCard>
  );
};
