# Degen Diner

A Solana restaurant tycoon game where you build burger restaurants, stake tokens, and compete on leaderboards.

## Project Structure

```
degen-diner/
├── frontend/     # Next.js 14 app
├── backend/      # Express + Prisma API
├── contracts/    # Solana/Anchor smart contracts (coming soon)
└── shared/       # Shared types/constants
```

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn

### 1. Start the Backend

```bash
cd backend
npm install
npm run db:push    # Set up the database
npm run dev        # Start the API server on port 3001
```

### 2. Start the Frontend

```bash
cd frontend
npm install
npm run dev        # Start Next.js on port 3000
```

### 3. Open the Game

Visit http://localhost:3000 and connect your Solana wallet (Phantom, Solflare, etc.)

## Features

- **Restaurant NFTs**: Own Food Trucks, Diners, Chains, and Franchises
- **Passive Earnings**: Earn $DEGEN tokens based on your restaurants
- **Upgrades**: Boost kitchen speed, menu items, and staff
- **Staking**: Stake tokens for 1.1x - 2x earnings multipliers
- **Leaderboard**: Weekly competitions with prize pools

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/auth/nonce/:wallet` | Get login nonce |
| POST | `/api/auth/login` | Verify signature & login |
| GET | `/api/player` | Get player data |
| POST | `/api/player/stake` | Stake/unstake tokens |
| GET | `/api/restaurants` | List player's restaurants |
| POST | `/api/restaurants/mint` | Mint new restaurant |
| POST | `/api/restaurants/claim` | Claim earnings |
| POST | `/api/restaurants/:id/upgrade` | Upgrade restaurant |
| GET | `/api/leaderboard` | Get leaderboard |

## Coming Soon

- [ ] Solana smart contracts (staking, NFT minting)
- [ ] On-chain token integration
- [ ] NFT marketplace
- [ ] Achievements system
- [ ] Mobile responsive polish

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS, Framer Motion
- **Backend**: Express, Prisma, SQLite
- **Blockchain**: Solana, Anchor (coming soon)
- **Wallet**: @solana/wallet-adapter

## Development

The game currently runs in "mock mode" where token balances and transactions are simulated in the database. Once Solana CLI and Anchor are installed, we'll add:

1. SPL Token creation for $DEGEN
2. Staking smart contract
3. NFT collection for restaurants
4. On-chain earnings verification

To install Solana tools:

```bash
# Install Solana CLI
sh -c "$(curl -sSfL https://release.solana.com/v1.17.0/install)"

# Install Anchor
cargo install --git https://github.com/coral-xyz/anchor anchor-cli
```
