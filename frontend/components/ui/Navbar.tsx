'use client';

import { FC, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { motion } from 'framer-motion';
import { useSound } from '@/hooks/useSound';

export const Navbar: FC = () => {
  const { connected } = useWallet();
  const pathname = usePathname();
  const { play, toggle, isEnabled } = useSound();
  const [soundOn, setSoundOn] = useState(true);

  const handleSoundToggle = () => {
    const newState = toggle();
    setSoundOn(newState);
    play('click');
  };

  const navLinks = [
    { href: '/game', label: 'Game', icon: '🎮' },
    { href: '/stake', label: 'Stake', icon: '💎' },
    { href: '/marketplace', label: 'Market', icon: '🏪' },
    { href: '/leaderboard', label: 'Ranks', icon: '🏆' },
  ];

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed top-0 left-0 right-0 z-50"
    >
      {/* Glassmorphism background */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-xl border-b border-white/10" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <motion.span
              className="text-3xl"
              whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
              transition={{ duration: 0.5 }}
            >
              🍔
            </motion.span>
            <span className="text-xl font-black bg-gradient-to-r from-orange-400 to-yellow-400 bg-clip-text text-transparent">
              Degen Diner
            </span>
          </Link>

          {/* Navigation Links */}
          {connected && (
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link key={link.href} href={link.href}>
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => play('click')}
                      className={`
                        px-4 py-2 rounded-xl font-medium flex items-center gap-2 transition-all
                        ${isActive
                          ? 'bg-white/10 text-white'
                          : 'text-gray-400 hover:text-white hover:bg-white/5'
                        }
                      `}
                    >
                      <span>{link.icon}</span>
                      <span>{link.label}</span>
                      {isActive && (
                        <motion.div
                          layoutId="navbar-indicator"
                          className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-orange-500 to-yellow-500"
                        />
                      )}
                    </motion.div>
                  </Link>
                );
              })}
            </div>
          )}

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Sound Toggle */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleSoundToggle}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
              title={soundOn ? 'Mute sounds' : 'Enable sounds'}
            >
              <span className="text-xl">{soundOn ? '🔊' : '🔇'}</span>
            </motion.button>

            {/* Wallet Button */}
            <WalletMultiButton className="!bg-gradient-to-r !from-orange-500 !to-yellow-500 !rounded-xl hover:!opacity-90 !transition-all !font-bold !shadow-lg !shadow-orange-500/20" />
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {connected && (
        <div className="md:hidden border-t border-white/10 bg-black/40 backdrop-blur-xl">
          <div className="flex justify-around py-2">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link key={link.href} href={link.href}>
                  <div
                    className={`
                      flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all
                      ${isActive ? 'text-orange-400' : 'text-gray-500'}
                    `}
                  >
                    <span className="text-xl">{link.icon}</span>
                    <span className="text-xs font-medium">{link.label}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </motion.nav>
  );
};
