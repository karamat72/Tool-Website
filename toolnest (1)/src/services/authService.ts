import { API_ENDPOINTS, apiRequest } from '../config/api';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  tier: string;
  emailVerified: boolean;
  createdAt: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    return apiRequest<AuthResponse>(API_ENDPOINTS.auth.login, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    return apiRequest<AuthResponse>(API_ENDPOINTS.auth.register, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async loginWithGoogle(idToken: string): Promise<AuthResponse> {
    return apiRequest<AuthResponse>(API_ENDPOINTS.auth.googleOAuth, {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    });
  },

  async logout(): Promise<void> {
    return apiRequest<void>(API_ENDPOINTS.auth.logout, {
      method: 'POST',
    });
  },

  async requestPasswordReset(email: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(API_ENDPOINTS.auth.forgotPassword, {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(API_ENDPOINTS.auth.resetPassword, {
      method: 'POST',
      body: JSON.stringify({ token, newPassword }),
    });
  },

  async verifyEmailCode(email: string, code: string): Promise<{ verified: boolean }> {
    return apiRequest<{ verified: boolean }>(API_ENDPOINTS.auth.verifyEmail, {
      method: 'POST',
      body: JSON.stringify({ email, code }),
    });
  },

  async resendVerificationCode(email: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(API_ENDPOINTS.auth.resendVerification, {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async getCurrentUser(): Promise<AuthUser> {
    return apiRequest<AuthUser>(API_ENDPOINTS.auth.me, {
      method: 'GET',
    });
  },
};
