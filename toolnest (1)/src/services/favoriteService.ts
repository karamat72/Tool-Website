import { API_ENDPOINTS, apiRequest } from '../config/api';

export interface WorkflowPreset {
  id: string;
  name: string;
  toolIds: string[];
  createdAt: string;
}

export const favoriteService = {
  async listFavorites(): Promise<string[]> {
    return apiRequest<string[]>(API_ENDPOINTS.favorites.list, { method: 'GET' });
  },

  async addFavorite(toolId: string): Promise<{ favorites: string[] }> {
    return apiRequest<{ favorites: string[] }>(API_ENDPOINTS.favorites.add(toolId), {
      method: 'POST',
    });
  },

  async removeFavorite(toolId: string): Promise<{ favorites: string[] }> {
    return apiRequest<{ favorites: string[] }>(API_ENDPOINTS.favorites.remove(toolId), {
      method: 'DELETE',
    });
  },

  async listWorkflowPresets(): Promise<WorkflowPreset[]> {
    return apiRequest<WorkflowPreset[]>(API_ENDPOINTS.favorites.presets, { method: 'GET' });
  },
};
