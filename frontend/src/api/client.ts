// ==============================================================================
// EVEREST PASAL - FRONTEND API CLIENT
// Connects UI layer to backend REST endpoints with auth tokens and error handling
// ==============================================================================

const DEFAULT_PROD_API = 'https://everest-pasal-backend.onrender.com';
const rawEnvUrl = typeof import.meta.env.VITE_API_URL === 'string' ? import.meta.env.VITE_API_URL.trim() : '';
const isValidUrl =
  Boolean(rawEnvUrl) &&
  rawEnvUrl !== 'VITE_API_URL' &&
  rawEnvUrl !== 'undefined' &&
  rawEnvUrl !== 'null' &&
  (rawEnvUrl.startsWith('http://') || rawEnvUrl.startsWith('https://') || rawEnvUrl.startsWith('/'));

const resolvedBase = isValidUrl
  ? rawEnvUrl
  : (import.meta.env.PROD ? DEFAULT_PROD_API : 'http://localhost:4000');

const API_BASE_URL = resolvedBase.replace(/\/+$/, '');

export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
  status?: string;
}

export class ApiClient {
  private static tokenKey = 'ep_auth_token';

  public static getToken(): string | null {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(this.tokenKey);
  }

  public static setToken(token: string): void {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(this.tokenKey, token);
  }

  public static clearToken(): void {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(this.tokenKey);
  }

  private static resolveUrl(endpoint: string): string {
    let normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    if (normalizedEndpoint.startsWith('/admin/')) {
      normalizedEndpoint = `/api/v1${normalizedEndpoint}`;
    }
    return endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${normalizedEndpoint}`;
  }

  public static async request<T = any>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const url = this.resolveUrl(endpoint);

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const contentType = response.headers.get('content-type');
      const isJson = contentType && contentType.includes('application/json');
      const payload = isJson ? await response.json() : await response.text();

      if (!response.ok) {
        let errorMsg = `Request failed with HTTP status ${response.status}`;
        if (payload && typeof payload === 'object') {
          if (payload.error && typeof payload.error === 'object' && payload.error.message) {
            errorMsg = payload.error.message;
          } else if (typeof payload.message === 'string') {
            errorMsg = payload.message;
          } else if (typeof payload.error === 'string') {
            errorMsg = payload.error;
          }
        }
        throw new Error(errorMsg);
      }

      // If backend wrapped in { success: true, data: ... }, unwrap data while preserving
      // non-enumerable .data self-reference and sibling metadata (metrics, pagination, summary)
      if (payload && typeof payload === 'object' && 'data' in payload && payload.data !== undefined) {
        const unwrapped = payload.data;
        if (unwrapped && typeof unwrapped === 'object') {
          if (!('data' in unwrapped)) {
            Object.defineProperty(unwrapped, 'data', {
              value: unwrapped,
              enumerable: false,
              configurable: true,
            });
          }
          for (const key of Object.keys(payload)) {
            if (key !== 'data' && !(key in unwrapped)) {
              Object.defineProperty(unwrapped, key, {
                value: payload[key],
                enumerable: false,
                configurable: true,
              });
            }
          }
        }
        return unwrapped as T;
      }

      return payload as T;
    } catch (err: any) {
      console.error(`[API-ERROR] ${options.method || 'GET'} ${endpoint}:`, err.message || err);
      throw err;
    }
  }

  // HTTP Helper Methods
  public static get<T = any>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  public static post<T = any>(endpoint: string, body?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  public static put<T = any>(endpoint: string, body?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  public static patch<T = any>(endpoint: string, body?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  public static delete<T = any>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }

  private static parseDispositionFilename(header: string | null, fallbackFilename: string): string {
    if (!header) return fallbackFilename;

    const rfc5987Match = header.match(/filename\*\s*=\s*(?:UTF-8''|utf-8'')?([^;\r\n]+)/i);
    let candidate = '';
    if (rfc5987Match && rfc5987Match[1]) {
      const raw = rfc5987Match[1].trim().replace(/^["']|["']$/g, '');
      try {
        candidate = decodeURIComponent(raw);
      } catch {
        candidate = raw;
      }
    } else {
      const quotedMatch = header.match(/filename\s*=\s*"([^"\r\n]+)"/i);
      const plainMatch = header.match(/filename\s*=\s*([^;\r\n]+)/i);
      candidate = (quotedMatch?.[1] || plainMatch?.[1] || '').trim().replace(/^["']|["']$/g, '');
    }

    const sanitized = candidate.replace(/[\\/]/g, '').trim();
    return sanitized || fallbackFilename;
  }

  public static async downloadBinary(
    path: string,
    fallbackFilename: string
  ): Promise<{ filename: string; size: number; contentType: string }> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      Accept: 'application/pdf, application/octet-stream, */*',
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const url = this.resolveUrl(path);
    const response = await fetch(url, {
      method: 'GET',
      headers,
    });

    const contentType = response.headers.get('content-type') || '';

    if (!response.ok) {
      let errorMsg = `Download failed with HTTP status ${response.status}`;
      if (contentType.includes('application/json')) {
        try {
          const payload: any = await response.json();
          if (payload && typeof payload === 'object') {
            if (payload.error && typeof payload.error === 'object' && payload.error.message) {
              errorMsg = payload.error.message;
            } else if (typeof payload.message === 'string') {
              errorMsg = payload.message;
            } else if (typeof payload.error === 'string') {
              errorMsg = payload.error;
            }
          }
        } catch {
          // keep fallback HTTP error message
        }
      } else {
        try {
          const text = await response.text();
          if (text && text.trim().length > 0 && text.trim().length < 500) {
            errorMsg = text.trim();
          }
        } catch {
          // ignore
        }
      }
      throw new Error(errorMsg);
    }

    if (contentType.includes('application/json')) {
      const payload: any = await response.json().catch(() => null);
      const errMessage =
        payload?.error?.message ||
        payload?.message ||
        (typeof payload?.error === 'string' ? payload.error : '') ||
        'Expected binary file but received JSON response';
      throw new Error(errMessage);
    }

    const blob = await response.blob();
    if (!blob || blob.size === 0) {
      throw new Error('Downloaded receipt file is empty');
    }

    const filename = this.parseDispositionFilename(
      response.headers.get('content-disposition'),
      fallbackFilename
    );

    if (
      typeof window !== 'undefined' &&
      typeof document !== 'undefined' &&
      typeof URL !== 'undefined' &&
      typeof URL.createObjectURL === 'function'
    ) {
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = filename;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => {
        if (typeof URL.revokeObjectURL === 'function') {
          URL.revokeObjectURL(objectUrl);
        }
      }, 1000);
    }

    return {
      filename,
      size: blob.size,
      contentType: contentType || blob.type || 'application/octet-stream',
    };
  }
}
