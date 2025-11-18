const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export interface User {
  id: string;
  login42: string;
  display_name: string;
  email: string;
  avatar_url: string;
  stars: number;
  role: 'user' | 'master' | 'admin';
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginResponse {
  authUrl: string;
  state: string;
}

class ApiClient {
  private baseUrl: string;
  private token: string | null;

  constructor() {
    this.baseUrl = API_URL;
    this.token = localStorage.getItem('auth_token');
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('auth_token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('auth_token');
  }

  getToken() {
    return this.token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // Auth endpoints
  async loginLocal(username: string, password: string): Promise<AuthResponse> {
    return this.request<AuthResponse>('/auth/login/local', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  async getLoginUrl(): Promise<LoginResponse> {
    return this.request<LoginResponse>('/auth/login');
  }

  async handleCallback(code: string, state: string): Promise<AuthResponse> {
    return this.request<AuthResponse>(`/auth/callback?code=${code}&state=${state}`);
  }

  async getCurrentUser(): Promise<{ user: User }> {
    return this.request<{ user: User }>('/auth/me');
  }

  // Projects endpoints
  async getProjects(): Promise<any> {
    return this.request('/projects');
  }

  async getProject(id: string): Promise<any> {
    return this.request(`/projects/${id}`);
  }

  // Submissions endpoints
  async getSubmissions(): Promise<any> {
    return this.request('/submissions');
  }

  async submitProject(projectId: string): Promise<any> {
    return this.request('/submissions', {
      method: 'POST',
      body: JSON.stringify({ projectId }),
    });
  }

  // Admin endpoints
  async getUsers(): Promise<any> {
    return this.request('/admin/users');
  }

  async getWhitelist(): Promise<any> {
    return this.request('/admin/whitelist');
  }

  async addToWhitelist(login42: string): Promise<any> {
    return this.request('/admin/whitelist', {
      method: 'POST',
      body: JSON.stringify({ login42 }),
    });
  }

  async removeFromWhitelist(login42: string): Promise<any> {
    return this.request(`/admin/whitelist/${login42}`, {
      method: 'DELETE',
    });
  }

  async updateUserRole(userId: string, role: string): Promise<any> {
    return this.request(`/admin/users/${userId}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role }),
    });
  }
}

export const apiClient = new ApiClient();
