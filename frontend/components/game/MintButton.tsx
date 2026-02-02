'use client';

import { FC, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { useSound } from '@/hooks/useSound';
import { fireEmoji, fireSideCanons } from '@/lib/confetti';
import { RESTAURANT_CONFIG, RESTAURANT_TYPES, RestaurantType } from '@/lib/constants';

interface Props {
  tokenBalance: number;
  onMint: (type: RestaurantType) => void;
}

export const MintButton: FC<Props> = ({ tokenBalance, onMint }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [minting, setMinting] = useState<string | null>(null);
  const { play } = useSound();

  const restaurantOptions = [
    { type: RESTAURANT_TYPES.FOOD_TRUCK, ...RESTAURANT_CONFIG[RESTAURANT_TYPES.FOOD_TRUCK] },
    { type: RESTAURANT_TYPES.DINER, ...RESTAURANT_CONFIG[RESTAURANT_TYPES.DINER] },
    { type: RESTAURANT_TYPES.CHAIN, ...RESTAURANT_CONFIG[RESTAURANT_TYPES.CHAIN] },
    { type: RESTAURANT_TYPES.FRANCHISE, ...RESTAURANT_CONFIG[RESTAURANT_TYPES.FRANCHISE] },
  ];

  const handleMint = async (type: RestaurantType, icon: string) => {
    setMinting(type);
    play('success');
    fireSideCanons();

    await new Promise(r => setTimeout(r, 800));
    fireEmoji(icon);

    onMint(type);
    setMinting(null);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <Button
        variant="success"
        size="lg"
        className="w-full"
        onClick={() => {
          setIsOpen(!isOpen);
          play('pop');
        }}
        icon={<span className="text-xl">+</span>}
      >
        Buy Restaurant
      </Button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40"
            />

            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg z-50 px-4"
            >
              <GlassCard className="p-6" hover={false}>
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-black text-white">Buy Restaurant</h2>
                    <p className="text-gray-400 text-sm">Choose your new business</p>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setIsOpen(false)}
                    className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                  >
                    ✕
                  </motion.button>
                </div>

                {/* Balance */}
                <div className="bg-white/5 rounded-xl p-4 mb-6 flex items-center justify-between">
                  <span className="text-gray-400">Your Balance</span>
                  <span className="text-2xl font-bold text-orange-400">
                    {tokenBalance.toLocaleString()} <span className="text-sm text-orange-300">$DEGEN</span>
                  </span>
                </div>

                {/* Restaurant Options */}
                <div className="space-y-3">
                  {restaurantOptions.map((option, index) => {
                    const canAfford = tokenBalance >= option.cost;
                    const isMinting = minting === option.type;

                    return (
                      <motion.div
                        key={option.type}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <motion.button
                          whileHover={canAfford ? { scale: 1.02, x: 5 } : undefined}
                          whileTap={canAfford ? { scale: 0.98 } : undefined}
                          onClick={() => canAfford && handleMint(option.type, option.icon)}
                          disabled={!canAfford || !!minting}
                          className={`
                            w-full p-4 rounded-xl border transition-all flex items-center gap-4 text-left
                            ${canAfford
                              ? 'border-white/10 hover:border-orange-500/50 bg-white/5 hover:bg-white/10'
                              : 'border-gray-800 bg-gray-900/50 opacity-50 cursor-not-allowed'
                            }
                          `}
                        >
                          {/* Icon */}
                          <motion.div
                            className="relative"
                            animate={isMinting ? { rotate: 360, scale: [1, 1.2, 1] } : {}}
                            transition={{ duration: 0.5, repeat: isMinting ? Infinity : 0 }}
                          >
                            <span className="text-5xl">{option.icon}</span>
                            {isMinting && (
                              <motion.div
                                className="absolute inset-0 rounded-full border-2 border-orange-500"
                                animate={{ scale: [1, 1.5], opacity: [1, 0] }}
                                transition={{ duration: 0.5, repeat: Infinity }}
                              />
                            )}
                          </motion.div>

                          {/* Info */}
                          <div className="flex-1">
                            <h3 className="font-bold text-white text-lg">{option.name}</h3>
                            <div className="flex items-center gap-4 text-sm">
                              <span className="text-gray-400">
                                Base: <span className="text-green-400 font-medium">{option.baseRate}/hr</span>
                              </span>
                            </div>
                          </div>

                          {/* Price */}
                          <div className="text-right">
                            <p className={`text-2xl font-bold ${canAfford ? 'text-orange-400' : 'text-gray-600'}`}>
                              {option.cost.toLocaleString()}
                            </p>
                            <p className="text-xs text-gray-500">$DEGEN</p>
                          </div>
                        </motion.button>
                      </motion.div>
                    );
                  })}
                </div>
              </GlassCard>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
