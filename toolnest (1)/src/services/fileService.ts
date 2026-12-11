import { API_BASE_URL, API_ENDPOINTS, apiRequest } from '../config/api';

export interface UploadedFileMeta {
  fileId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}

export interface AsyncJobStatus {
  jobId: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress: number;
  downloadUrl?: string;
  errorMessage?: string;
}

export const fileService = {
  async uploadFile(file: File): Promise<UploadedFileMeta> {
    const formData = new FormData();
    formData.append('file', file);
    return apiRequest<UploadedFileMeta>(API_ENDPOINTS.files.upload, {
      method: 'POST',
      body: formData,
    });
  },

  async pollJobStatus(jobId: string): Promise<AsyncJobStatus> {
    return apiRequest<AsyncJobStatus>(API_ENDPOINTS.files.jobStatus(jobId), {
      method: 'GET',
    });
  },

  getDownloadUrl(fileId: string): string {
    return `${API_BASE_URL}${API_ENDPOINTS.files.download(fileId)}`;
  },
};
