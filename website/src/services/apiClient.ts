import axios, { AxiosError } from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/findseat-api').replace(/\/$/, '');

/**
 * Safely parses PHP JSON responses even if a script emits leading whitespace/newlines
 * (e.g., forgotpassword.php has a blank line before <?php).
 */
function parsePhpResponse(data: unknown): unknown {
  if (typeof data !== 'string') return data;
  const trimmed = data.trim();
  if (!trimmed) return {};
  try {
    return JSON.parse(trimmed);
  } catch {
    // Handle case where PHP prepended stray whitespace/HTML warnings before JSON
    const firstBrace = trimmed.indexOf('{');
    const lastBrace = trimmed.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1));
      } catch {
        return data;
      }
    }
    return data;
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  transformResponse: [parsePhpResponse],
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string }>) => {
    if (error.code === 'ECONNABORTED') {
      return Promise.reject(new Error('Request timed out. Please check if Apache/XAMPP is running.'));
    }
    if (!error.response) {
      return Promise.reject(
        new Error('Unable to reach the PHP backend. Verify Apache & MySQL are running in XAMPP.')
      );
    }
    const serverMessage = error.response.data?.message;
    if (serverMessage) {
      return Promise.reject(new Error(serverMessage));
    }
    return Promise.reject(new Error(`Server error (${error.response.status})`));
  }
);

export function getApiErrorMessage(err: unknown, fallback = 'Something went wrong'): string {
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export { API_BASE_URL };
