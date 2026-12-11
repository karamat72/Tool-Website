export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || '';

export const API_ENDPOINTS = {
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    googleOAuth: '/auth/oauth/google',
    logout: '/auth/logout',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
    verifyEmail: '/auth/verify-email',
    resendVerification: '/auth/resend-verification',
    me: '/auth/me',
  },
  tools: {
    list: '/tools',
    detail: (toolId: string) => `/tools/${toolId}`,
    process: (toolId: string) => `/tools/${toolId}/process`,
    suggest: '/tools/suggest',
  },
  files: {
    upload: '/files/upload',
    download: (fileId: string) => `/files/${fileId}/download`,
    jobStatus: (jobId: string) => `/jobs/${jobId}`,
  },
  user: {
    profile: '/user/profile',
    avatar: '/user/avatar',
    security: '/user/security',
    preferences: '/user/preferences',
    exportData: '/user/export',
    deleteAccount: '/user/account',
  },
  favorites: {
    list: '/user/favorites',
    add: (toolId: string) => `/user/favorites/${toolId}`,
    remove: (toolId: string) => `/user/favorites/${toolId}`,
    presets: '/user/workflows',
  },
  history: {
    list: '/user/history',
    log: '/user/history',
    clear: '/user/history',
    deleteItem: (entryId: string) => `/user/history/${entryId}`,
  },
  contact: {
    submit: '/contact',
  },
};

export interface ApiErrorPayload {
  message: string;
  code?: string;
  status?: number;
  fieldErrors?: Record<string, string>;
}

export class ApiRequestError extends Error {
  status: number;
  code?: string;
  fieldErrors?: Record<string, string>;

  constructor(payload: ApiErrorPayload) {
    super(payload.message);
    this.name = 'ApiRequestError';
    this.status = payload.status ?? 500;
    this.code = payload.code;
    this.fieldErrors = payload.fieldErrors;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  if (!API_BASE_URL) {
    throw new ApiRequestError({
      message: 'Backend API base URL is not configured (VITE_API_BASE_URL).',
      code: 'API_NOT_CONFIGURED',
      status: 503,
    });
  }

  const token = localStorage.getItem('toolnest_auth_token');
  const headers = new Headers(options.headers || {});

  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorData: Partial<ApiErrorPayload> = {};
    try {
      errorData = await response.json();
    } catch {
      errorData = { message: response.statusText || 'Request failed' };
    }
    throw new ApiRequestError({
      message: errorData.message || 'An unexpected API error occurred.',
      code: errorData.code,
      status: response.status,
      fieldErrors: errorData.fieldErrors,
    });
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}
