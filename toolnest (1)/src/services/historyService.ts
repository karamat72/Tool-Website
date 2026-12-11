import { API_ENDPOINTS, apiRequest } from '../config/api';

export interface HistoryEntry {
  id: string;
  toolId: string;
  toolName: string;
  category: string;
  summary: string;
  timestamp: string;
}

export const historyService = {
  async listHistory(): Promise<HistoryEntry[]> {
    return apiRequest<HistoryEntry[]>(API_ENDPOINTS.history.list, { method: 'GET' });
  },

  async logRun(entry: Omit<HistoryEntry, 'id' | 'timestamp'>): Promise<HistoryEntry> {
    return apiRequest<HistoryEntry>(API_ENDPOINTS.history.log, {
      method: 'POST',
      body: JSON.stringify(entry),
    });
  },

  async clearHistory(): Promise<void> {
    return apiRequest<void>(API_ENDPOINTS.history.clear, { method: 'DELETE' });
  },

  async deleteEntry(entryId: string): Promise<void> {
    return apiRequest<void>(API_ENDPOINTS.history.deleteItem(entryId), {
      method: 'DELETE',
    });
  },
};
