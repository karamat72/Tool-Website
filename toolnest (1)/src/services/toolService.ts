import { API_ENDPOINTS, apiRequest } from '../config/api';

export interface ToolProcessResult {
  jobId?: string;
  status: 'completed' | 'queued' | 'processing' | 'failed';
  outputUrl?: string;
  outputFileName?: string;
  outputText?: string;
  metadata?: Record<string, string | number>;
}

export interface ToolSuggestionPayload {
  toolName: string;
  category: string;
  description: string;
  email?: string;
}

export const toolService = {
  async fetchCatalog(): Promise<unknown> {
    return apiRequest(API_ENDPOINTS.tools.list, { method: 'GET' });
  },

  async processTool(toolId: string, formData: FormData): Promise<ToolProcessResult> {
    return apiRequest<ToolProcessResult>(API_ENDPOINTS.tools.process(toolId), {
      method: 'POST',
      body: formData,
    });
  },

  async suggestTool(payload: ToolSuggestionPayload): Promise<{ id: string; message: string }> {
    return apiRequest<{ id: string; message: string }>(API_ENDPOINTS.tools.suggest, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
