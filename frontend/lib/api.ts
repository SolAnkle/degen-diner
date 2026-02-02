const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

class ApiClient {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('degen_diner_token', token);
    }
  }

  getToken(): string | null {
    if (this.token) return this.token;
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('degen_diner_token');
    }
    return this.token;
  }

  clearToken() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('degen_diner_token');
    }
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken();
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    };

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || 'Request failed');
    }

    return response.json();
  }

  // Auth
  async getNonce(wallet: string): Promise<{ nonce: string }> {
    return this.request(`/auth/nonce/${wallet}`);
  }

  async login(wallet: string, signature: string): Promise<{ token: string; player: any }> {
    const result = await this.request<{ token: string; player: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ wallet, signature }),
    });
    this.setToken(result.token);
    return result;
  }

  // Player
  async getPlayer(): Promise<any> {
    return this.request('/player');
  }

  async stake(amount: number, action: 'stake' | 'unstake'): Promise<any> {
    return this.request('/player/stake', {
      method: 'POST',
      body: JSON.stringify({ amount, action }),
    });
  }

  // Restaurants
  async getRestaurants(): Promise<any[]> {
    return this.request('/restaurants');
  }

  async mintRestaurant(type: string): Promise<any> {
    return this.request('/restaurants/mint', {
      method: 'POST',
      body: JSON.stringify({ type }),
    });
  }

  async claimEarnings(): Promise<{ claimed: number; newTotal: number }> {
    return this.request('/restaurants/claim', { method: 'POST' });
  }

  async upgradeRestaurant(id: string, stat: string): Promise<any> {
    return this.request(`/restaurants/${id}/upgrade`, {
      method: 'POST',
      body: JSON.stringify({ stat }),
    });
  }

  // Leaderboard
  async getLeaderboard(limit = 100): Promise<any> {
    return this.request(`/leaderboard?limit=${limit}`);
  }

  async getPlayerRank(wallet: string): Promise<any> {
    return this.request(`/leaderboard/rank/${wallet}`);
  }
}

export const api = new ApiClient();
