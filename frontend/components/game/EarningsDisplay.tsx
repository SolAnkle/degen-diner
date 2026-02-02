'use client';

import { FC, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { fireCoins } from '@/lib/confetti';
import { useSound } from '@/hooks/useSound';

interface Props {
  totalPerHour: number;
  unclaimedEarnings: number;
  onClaim: () => void;
}

export const EarningsDisplay: FC<Props> = ({ totalPerHour, unclaimedEarnings, onClaim }) => {
  const [displayedEarnings, setDisplayedEarnings] = useState(unclaimedEarnings);
  const [isClaiming, setIsClaiming] = useState(false);
  const [showPlusOne, setShowPlusOne] = useState(false);
  const { play } = useSound();

  // Animate the earnings counter
  useEffect(() => {
    const perSecond = totalPerHour / 3600;
    const interval = setInterval(() => {
      setDisplayedEarnings((prev) => {
        const newVal = prev + perSecond;
        // Show +1 animation periodically
        if (Math.floor(newVal) > Math.floor(prev)) {
          setShowPlusOne(true);
          play('coin', 0.1);
          setTimeout(() => setShowPlusOne(false), 500);
        }
        return newVal;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [totalPerHour, play]);

  // Sync with actual unclaimed earnings
  useEffect(() => {
    setDisplayedEarnings(unclaimedEarnings);
  }, [unclaimedEarnings]);

  const handleClaim = async () => {
    if (displayedEarnings < 0.0001) return;

    setIsClaiming(true);
    play('success');
    fireCoins();

    await new Promise(r => setTimeout(r, 500));
    onClaim();
    setIsClaiming(false);
  };

  return (
    <GlassCard glowColor="orange" hover={false} className="p-6">
      <div className="text-center">
        <p className="text-gray-400 text-sm mb-2 uppercase tracking-wider">Unclaimed Earnings</p>

        <div className="relative">
          {/* Animated coin icon */}
          <motion.div
            className="absolute -top-2 -left-2 text-4xl"
            animate={{
              rotate: [0, 10, -10, 0],
              scale: [1, 1.1, 1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              repeatDelay: 1,
            }}
          >
            🪙
          </motion.div>

          {/* Main earnings display */}
          <motion.div
            key={Math.floor(displayedEarnings)}
            initial={{ scale: 1.05, opacity: 0.8 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-5xl md:text-6xl font-black mb-2"
          >
            <span className="bg-gradient-to-r from-orange-400 via-yellow-400 to-orange-400 bg-clip-text text-transparent">
              {displayedEarnings.toFixed(4)}
            </span>
          </motion.div>

          {/* +1 floating animation */}
          <AnimatePresence>
            {showPlusOne && (
              <motion.div
                initial={{ opacity: 1, y: 0, scale: 1 }}
                animate={{ opacity: 0, y: -30, scale: 1.5 }}
                exit={{ opacity: 0 }}
                className="absolute top-0 right-1/4 text-green-400 font-bold text-xl"
              >
                +1
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <p className="text-orange-300 text-lg font-medium mb-4">$DEGEN</p>

        {/* Earnings rate */}
        <div className="flex items-center justify-center gap-2 text-sm mb-6">
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-2 h-2 bg-green-400 rounded-full"
          />
          <span className="text-green-400 font-bold">+{totalPerHour.toFixed(2)}</span>
          <span className="text-gray-400">per hour</span>
        </div>

        {/* Claim button */}
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          onClick={handleClaim}
          disabled={displayedEarnings < 0.0001}
          isLoading={isClaiming}
          icon={<span className="text-xl">💰</span>}
        >
          Claim Earnings
        </Button>

        {/* Pulse ring animation */}
        {displayedEarnings > 1 && (
          <motion.div
            className="absolute inset-0 rounded-2xl border-2 border-orange-500/50"
            animate={{ scale: [1, 1.05, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        )}
      </div>
    </GlassCard>
  );
};
