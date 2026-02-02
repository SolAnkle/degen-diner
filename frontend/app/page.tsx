'use client';

import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { motion, useScroll, useTransform } from 'framer-motion';
import Link from 'next/link';
import { FloatingParticles } from '@/components/effects/Particles';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { useSound } from '@/hooks/useSound';

export default function Home() {
  const { connected } = useWallet();
  const { scrollY } = useScroll();
  const { play } = useSound();

  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0]);
  const heroScale = useTransform(scrollY, [0, 400], [1, 0.8]);

  return (
    <div className="min-h-screen overflow-hidden">
      {/* Floating particles background */}
      <FloatingParticles />

      {/* Gradient orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <motion.div
          className="absolute top-1/4 -left-32 w-96 h-96 bg-orange-500/20 rounded-full blur-[128px]"
          animate={{
            x: [0, 50, 0],
            y: [0, 30, 0],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute bottom-1/4 -right-32 w-96 h-96 bg-purple-500/20 rounded-full blur-[128px]"
          animate={{
            x: [0, -50, 0],
            y: [0, -30, 0],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-yellow-500/10 rounded-full blur-[150px]"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 6, repeat: Infinity }}
        />
      </div>

      {/* Hero Section */}
      <motion.section
        style={{ opacity: heroOpacity, scale: heroScale }}
        className="relative min-h-screen flex items-center justify-center"
      >
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          {/* Animated Logo */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.8, type: 'spring' }}
            className="relative inline-block mb-8"
          >
            <motion.span
              className="text-9xl md:text-[150px] inline-block"
              animate={{
                rotate: [0, -5, 5, 0],
                y: [0, -10, 0],
              }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              🍔
            </motion.span>
            {/* Sparkles around logo */}
            {[...Array(5)].map((_, i) => (
              <motion.span
                key={i}
                className="absolute text-2xl"
                style={{
                  top: `${20 + Math.random() * 60}%`,
                  left: `${10 + Math.random() * 80}%`,
                }}
                animate={{
                  scale: [0, 1, 0],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: i * 0.4,
                }}
              >
                ✨
              </motion.span>
            ))}
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-6xl md:text-8xl font-black mb-6"
          >
            <span className="bg-gradient-to-r from-orange-400 via-yellow-300 to-orange-400 bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient">
              Degen Diner
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-xl md:text-2xl text-gray-300 mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            Build your <span className="text-orange-400 font-bold">burger empire</span> on Solana.
            Own restaurants as NFTs, stake tokens, and dominate the leaderboard.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            {connected ? (
              <Link href="/game">
                <Button
                  variant="primary"
                  size="lg"
                  icon={<span className="text-xl">🎮</span>}
                  onClick={() => play('whoosh')}
                >
                  Enter Game
                </Button>
              </Link>
            ) : (
              <WalletMultiButton className="!px-8 !py-4 !bg-gradient-to-r !from-orange-500 !to-yellow-500 !rounded-xl !font-bold !text-lg hover:!opacity-90 !transition-all !h-auto !shadow-lg !shadow-orange-500/25" />
            )}
            <Button variant="ghost" size="lg" onClick={() => play('click')}>
              Learn More ↓
            </Button>
          </motion.div>

          {/* Scroll indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2"
          >
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="text-gray-500 text-sm flex flex-col items-center gap-2"
            >
              <span>Scroll to explore</span>
              <span className="text-2xl">↓</span>
            </motion.div>
          </motion.div>
        </div>
      </motion.section>

      {/* Features Section */}
      <section className="relative py-32 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-black text-center mb-4"
          >
            How It Works
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-gray-400 text-center mb-16 text-lg"
          >
            Three simple steps to building your empire
          </motion.p>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: '🏪',
                title: 'Own Restaurants',
                description: 'Mint restaurant NFTs from Food Trucks to Franchises. Each earns $DEGEN tokens passively.',
                color: 'orange',
              },
              {
                icon: '⬆️',
                title: 'Upgrade & Earn',
                description: 'Boost kitchen speed, expand your menu, and hire staff to multiply your earnings.',
                color: 'green',
              },
              {
                icon: '💎',
                title: 'Stake for Power',
                description: 'Stake $DEGEN to unlock multipliers from Bronze (1.1x) to Diamond (2x).',
                color: 'purple',
              },
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                viewport={{ once: true }}
              >
                <GlassCard
                  glowColor={feature.color as 'orange' | 'green' | 'purple'}
                  className="p-8 h-full"
                >
                  <motion.span
                    className="text-6xl mb-6 block"
                    whileHover={{ scale: 1.2, rotate: [0, -10, 10, 0] }}
                    transition={{ duration: 0.5 }}
                  >
                    {feature.icon}
                  </motion.span>
                  <h3 className="text-2xl font-bold mb-3 text-white">{feature.title}</h3>
                  <p className="text-gray-400 leading-relaxed">{feature.description}</p>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Restaurant Tiers Section */}
      <section className="relative py-32 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-black text-center mb-4"
          >
            Restaurant Tiers
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-gray-400 text-center mb-16 text-lg"
          >
            From humble beginnings to franchise empire
          </motion.p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: 'Food Truck', icon: '🚚', cost: '100', rate: '1/hr', gradient: 'from-gray-500 to-gray-600' },
              { name: 'Diner', icon: '🍳', cost: '500', rate: '6/hr', gradient: 'from-green-500 to-emerald-600' },
              { name: 'Chain', icon: '🏬', cost: '2,000', rate: '30/hr', gradient: 'from-blue-500 to-cyan-600' },
              { name: 'Franchise', icon: '🏢', cost: '10,000', rate: '200/hr', gradient: 'from-purple-500 to-pink-600' },
            ].map((tier, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                viewport={{ once: true }}
              >
                <GlassCard className="p-6 text-center group">
                  {/* Gradient bar */}
                  <div className={`h-1 bg-gradient-to-r ${tier.gradient} rounded-full mb-6 group-hover:h-2 transition-all`} />

                  <motion.span
                    className="text-6xl mb-4 block"
                    whileHover={{ y: -10, scale: 1.1 }}
                    transition={{ type: 'spring', stiffness: 400 }}
                  >
                    {tier.icon}
                  </motion.span>
                  <h3 className="text-xl font-bold mb-4 text-white">{tier.name}</h3>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between px-4 py-2 bg-white/5 rounded-lg">
                      <span className="text-gray-400">Cost</span>
                      <span className="text-orange-400 font-bold">{tier.cost}</span>
                    </div>
                    <div className="flex justify-between px-4 py-2 bg-white/5 rounded-lg">
                      <span className="text-gray-400">Earnings</span>
                      <span className="text-green-400 font-bold">{tier.rate}</span>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-32 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <GlassCard className="p-12">
            <motion.span
              className="text-7xl mb-6 block"
              animate={{ rotate: [0, -5, 5, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              🚀
            </motion.span>
            <h2 className="text-3xl md:text-4xl font-black mb-6 text-white">
              Ready to Build Your Empire?
            </h2>
            <p className="text-gray-400 mb-8 text-lg">
              Connect your wallet and start earning $DEGEN tokens today.
            </p>
            {connected ? (
              <Link href="/game">
                <Button variant="primary" size="lg" onClick={() => play('whoosh')}>
                  Start Playing
                </Button>
              </Link>
            ) : (
              <WalletMultiButton className="!px-8 !py-4 !bg-gradient-to-r !from-orange-500 !to-yellow-500 !rounded-xl !font-bold !text-lg hover:!opacity-90 !transition-all !h-auto" />
            )}
          </GlassCard>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative border-t border-white/10 py-12 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <span className="text-3xl">🍔</span>
            <span className="text-xl font-bold bg-gradient-to-r from-orange-400 to-yellow-400 bg-clip-text text-transparent">
              Degen Diner
            </span>
          </div>
          <p className="text-gray-500 text-sm">
            A Solana Restaurant Tycoon Game • Built on Devnet
          </p>
        </div>
      </footer>

      {/* CSS for gradient animation */}
      <style jsx global>{`
        @keyframes gradient {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient {
          animation: gradient 3s ease infinite;
        }
      `}</style>
    </div>
  );
}
