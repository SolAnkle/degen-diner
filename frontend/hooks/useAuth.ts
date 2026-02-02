'use client';

import { useCallback, useEffect, useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import bs58 from 'bs58';
import { api } from '@/lib/api';

export function useAuth() {
  const { publicKey, signMessage, connected, disconnect } = useWallet();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [player, setPlayer] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  // Check for existing session on mount
  useEffect(() => {
    const checkSession = async () => {
      const token = api.getToken();
      if (token && connected && publicKey) {
        try {
          const playerData = await api.getPlayer();
          setPlayer(playerData);
          setIsAuthenticated(true);
        } catch {
          api.clearToken();
          setIsAuthenticated(false);
        }
      }
    };

    checkSession();
  }, [connected, publicKey]);

  const login = useCallback(async () => {
    if (!publicKey || !signMessage) {
      setError('Wallet not connected');
      return false;
    }

    setIsLoading(true);
    setError(null);

    try {
      const wallet = publicKey.toBase58();

      // Get nonce from server
      const { nonce } = await api.getNonce(wallet);

      // Sign the nonce
      const message = new TextEncoder().encode(nonce);
      const signatureBytes = await signMessage(message);
      const signature = bs58.encode(signatureBytes);

      // Login with signature
      const result = await api.login(wallet, signature);
      setPlayer(result.player);
      setIsAuthenticated(true);

      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [publicKey, signMessage]);

  const logout = useCallback(() => {
    api.clearToken();
    setIsAuthenticated(false);
    setPlayer(null);
    disconnect();
  }, [disconnect]);

  const refreshPlayer = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const playerData = await api.getPlayer();
      setPlayer(playerData);
    } catch (err) {
      console.error('Failed to refresh player:', err);
    }
  }, [isAuthenticated]);

  return {
    isAuthenticated,
    isLoading,
    player,
    error,
    login,
    logout,
    refreshPlayer,
  };
}
