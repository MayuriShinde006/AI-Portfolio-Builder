/**
 * API service client for interacting with the AI Portfolio Builder Python Flask backend.
 * Uses environment variables for API configuration.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api';

/**
 * Common fetch wrapper with JSON serialization and standardized error handling.
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const headers = { ...options.headers };
  // Only set application/json if body is NOT FormData and Content-Type is not explicitly set
  if (!(options.body instanceof FormData)) {
    if (!headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }
  } else {
    // When sending FormData, delete Content-Type so browser automatically sets multipart/form-data boundary
    delete headers['Content-Type'];
  }

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(url, config);
    let data;
    try {
      data = await response.json();
    } catch {
      data = {};
    }

    if (!response.ok) {
      throw new Error(data.message || `Backend returned error HTTP ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error(`[API Client Error] Request failed for ${url}:`, error);

    // If direct request failed with network error, attempt fallback via Vite dev proxy (/api...)
    if (url.startsWith('http') && (error.name === 'TypeError' || error.message.toLowerCase().includes('fetch'))) {
      try {
        console.info(`[API Client Fallback] Retrying request via Vite dev proxy (/api${endpoint})...`);
        const fallbackUrl = `/api${endpoint}`;
        const fallbackRes = await fetch(fallbackUrl, config);
        const fallbackData = await fallbackRes.json();
        if (!fallbackRes.ok) {
          throw new Error(fallbackData.message || `Proxy error HTTP ${fallbackRes.status}`);
        }
        return fallbackData;
      } catch (fallbackErr) {
        console.error(`[API Client Fallback Error]:`, fallbackErr);
      }
    }

    if (error.name === 'TypeError' && error.message.toLowerCase().includes('fetch')) {
      throw new Error(
        `Unable to reach Flask backend at ${API_BASE_URL}. Please ensure 'python app.py' is running on port 5000 and CORS allows origin.`
      );
    }
    throw error;
  }
}

export const apiService = {
  // System Health
  checkHealth: () => request('/health'),

  // GitHub Analysis
  analyzeGitHub: (username) =>
    request('/analysis/github', {
      method: 'POST',
      body: JSON.stringify({ username }),
    }),

  // Resume Parsing (FormData multipart)
  analyzeResume: (formData) =>
    request('/analysis/resume', {
      method: 'POST',
      body: formData,
    }),

  // LinkedIn Analysis
  analyzeLinkedIn: (url) =>
    request('/analysis/linkedin', {
      method: 'POST',
      body: JSON.stringify({ url }),
    }),

  // AI Portfolio Generation (Gemini)
  generatePortfolio: (payload) =>
    request('/portfolio/generate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Get Latest Generated Portfolio
  getLatestPortfolio: () => request('/portfolio/latest'),

  // Get Saved Portfolio
  getPortfolio: (id) => request(`/portfolio/${id}`),

  // Update Portfolio
  updatePortfolio: (id, updates) =>
    request(`/portfolio/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    }),

  // Real SMTP Email Dispatch
  sendEmail: (payload) =>
    request('/send-email', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Check SMTP Email Server Status
  getEmailStatus: () => request('/send-email/status'),
};

export default apiService;
