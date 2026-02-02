'use client';

import { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { RESTAURANT_CONFIG, RESTAURANT_TYPES, RestaurantType } from '@/lib/constants';

interface Listing {
  id: string;
  type: RestaurantType;
  level: number;
  kitchenSpeed: number;
  menuItems: number;
  staffCount: number;
  price: number;
  seller: string;
}

// Mock listings - will be replaced with backend data
const MOCK_LISTINGS: Listing[] = [
  {
    id: '1',
    type: RESTAURANT_TYPES.DINER,
    level: 5,
    kitchenSpeed: 3,
    menuItems: 4,
    staffCount: 2,
    price: 1200,
    seller: '7nYB...3kPq',
  },
  {
    id: '2',
    type: RESTAURANT_TYPES.CHAIN,
    level: 3,
    kitchenSpeed: 2,
    menuItems: 2,
    staffCount: 3,
    price: 4500,
    seller: '9xKm...7wLr',
  },
  {
    id: '3',
    type: RESTAURANT_TYPES.FOOD_TRUCK,
    level: 8,
    kitchenSpeed: 6,
    menuItems: 5,
    staffCount: 4,
    price: 800,
    seller: '3pVn...2mQs',
  },
  {
    id: '4',
    type: RESTAURANT_TYPES.FRANCHISE,
    level: 2,
    kitchenSpeed: 1,
    menuItems: 1,
    staffCount: 2,
    price: 15000,
    seller: '5tRx...9nBc',
  },
];

export default function MarketplacePage() {
  const { connected } = useWallet();
  const router = useRouter();
  const [filter, setFilter] = useState<RestaurantType | 'all'>('all');
  const [sortBy, setSortBy] = useState<'price_asc' | 'price_desc' | 'level'>('price_asc');
  const [tokenBalance] = useState(5000);

  useEffect(() => {
    if (!connected) {
      router.push('/');
    }
  }, [connected, router]);

  const filteredListings = MOCK_LISTINGS
    .filter((listing) => filter === 'all' || listing.type === filter)
    .sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      return b.level - a.level;
    });

  const handleBuy = (listingId: string) => {
    // TODO: Implement purchase logic with smart contract
    alert(`Purchase functionality coming soon! Listing ID: ${listingId}`);
  };

  if (!connected) return null;

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">Marketplace</h1>
            <p className="text-gray-400">Buy and sell restaurant NFTs</p>
          </div>
          <div className="text-right">
            <p className="text-gray-400 text-sm">Your Balance</p>
            <p className="text-xl font-bold text-orange-400">{tokenBalance.toLocaleString()} $DEGEN</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-8">
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === 'all'
                  ? 'bg-orange-500 text-white'
                  : 'bg-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              All
            </button>
            {Object.entries(RESTAURANT_CONFIG).map(([type, config]) => (
              <button
                key={type}
                onClick={() => setFilter(type as RestaurantType)}
                className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                  filter === type
                    ? 'bg-orange-500 text-white'
                    : 'bg-gray-800 text-gray-400 hover:text-white'
                }`}
              >
                <span>{config.icon}</span>
                <span className="hidden sm:inline">{config.name}</span>
              </button>
            ))}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white"
          >
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="level">Level: High to Low</option>
          </select>
        </div>

        {/* Listings Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredListings.map((listing, index) => {
            const config = RESTAURANT_CONFIG[listing.type];
            const canAfford = tokenBalance >= listing.price;

            return (
              <motion.div
                key={listing.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden hover:border-orange-500/50 transition-colors"
              >
                <div className={`h-2 bg-gradient-to-r ${config.color}`} />

                <div className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-4xl">{config.icon}</span>
                    <div>
                      <h3 className="font-bold">{config.name}</h3>
                      <p className="text-sm text-gray-500">Level {listing.level}</p>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-2 mb-4 text-sm">
                    <div className="bg-gray-800/50 rounded-lg p-2">
                      <p className="text-gray-500 text-xs">Kitchen</p>
                      <p className="font-medium">{listing.kitchenSpeed}/10</p>
                    </div>
                    <div className="bg-gray-800/50 rounded-lg p-2">
                      <p className="text-gray-500 text-xs">Menu</p>
                      <p className="font-medium">{listing.menuItems}/10</p>
                    </div>
                    <div className="bg-gray-800/50 rounded-lg p-2">
                      <p className="text-gray-500 text-xs">Staff</p>
                      <p className="font-medium">{listing.staffCount}/10</p>
                    </div>
                    <div className="bg-gray-800/50 rounded-lg p-2">
                      <p className="text-gray-500 text-xs">Seller</p>
                      <p className="font-medium text-xs">{listing.seller}</p>
                    </div>
                  </div>

                  {/* Price & Buy */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-800">
                    <div>
                      <p className="text-2xl font-bold text-orange-400">
                        {listing.price.toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-500">$DEGEN</p>
                    </div>
                    <button
                      onClick={() => handleBuy(listing.id)}
                      disabled={!canAfford}
                      className={`px-6 py-2 rounded-lg font-medium transition-all ${
                        canAfford
                          ? 'bg-orange-500 hover:bg-orange-600 text-white'
                          : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      {canAfford ? 'Buy' : 'Insufficient'}
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {filteredListings.length === 0 && (
          <div className="text-center py-16">
            <span className="text-6xl mb-4 block">🏪</span>
            <p className="text-gray-400">No listings found</p>
          </div>
        )}

        {/* Coming Soon Notice */}
        <div className="mt-12 bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-6 text-center">
          <p className="text-yellow-400 font-medium">
            Marketplace purchases coming soon with NFT smart contract integration
          </p>
        </div>
      </div>
    </div>
  );
}
