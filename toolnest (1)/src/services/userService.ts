import { API_ENDPOINTS, apiRequest } from '../config/api';

export interface UserProfileUpdate {
  name: string;
  email?: string;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  saveHistory: boolean;
  defaultExportQuality: number;
  editorTabSize: number;
}

export const userService = {
  async updateProfile(payload: UserProfileUpdate): Promise<{ user: unknown }> {
    return apiRequest<{ user: unknown }>(API_ENDPOINTS.user.profile, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  async uploadAvatar(file: File): Promise<{ avatarUrl: string }> {
    const formData = new FormData();
    formData.append('avatar', file);
    return apiRequest<{ avatarUrl: string }>(API_ENDPOINTS.user.avatar, {
      method: 'POST',
      body: formData,
    });
  },

  async updatePreferences(prefs: Partial<UserPreferences>): Promise<UserPreferences> {
    return apiRequest<UserPreferences>(API_ENDPOINTS.user.preferences, {
      method: 'PATCH',
      body: JSON.stringify(prefs),
    });
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(API_ENDPOINTS.user.security, {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  async deleteAccount(): Promise<void> {
    return apiRequest<void>(API_ENDPOINTS.user.deleteAccount, {
      method: 'DELETE',
    });
  },

  async submitContactForm(payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }): Promise<{ ticketId: string }> {
    return apiRequest<{ ticketId: string }>(API_ENDPOINTS.contact.submit, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
