// Centralized API utility functions
const isBrowser = typeof window !== 'undefined' && typeof window.location !== 'undefined';
const isDevClient = isBrowser && window.location.port === '3000';
// Use direct backend URL instead of proxy for now to bypass Docker networking issues
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';

// Join base and endpoint safely (avoid double /api and double slashes)
const joinUrl = (base, endpoint) => {
  const b = String(base || '').replace(/\/+$/, '');
  let e = String(endpoint || '');
  e = e.startsWith('/') ? e : `/${e}`;
  
  // Always ensure /api is in the path for direct backend calls
  if (!b.endsWith('/api') && !e.startsWith('/api/')) {
    e = `/api${e}`;
  } else if (b.endsWith('/api') && e.startsWith('/api/')) {
    e = e.replace(/^\/api/, ''); // drop one /api to avoid duplication
  }
  
  return `${b}${e}`;
};

// Small fetch with timeout helper
const fetchWithTimeout = (url, options = {}, timeoutMs = 10000) => {
  return new Promise((resolve, reject) => {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeoutMs);
    fetch(url, { ...options, signal: controller.signal })
      .then((res) => { clearTimeout(id); resolve(res); })
      .catch((err) => { clearTimeout(id); reject(err); });
  });
};

// Generic API request function
export const apiRequest = async (endpoint, options = {}) => {
  console.log('🔥 API REQUEST STARTING:', endpoint);
  const url = joinUrl(API_BASE, endpoint);
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      ...options.headers,
    },
    ...options,
  };

  // Ensure body is stringified when sending JSON
  if (defaultOptions.body && typeof defaultOptions.body !== 'string') {
    try {
      defaultOptions.body = JSON.stringify(defaultOptions.body);
    } catch (_) {}
  }

  console.log('[DEBUG] API Request:', {
    endpoint,
    url,
    method: options.method || 'GET',
    API_BASE,
    isDevClient,
    port: isBrowser ? window.location.port : 'N/A',
    headers: defaultOptions.headers,
    bodyType: typeof defaultOptions.body,
    bodyLength: defaultOptions.body ? defaultOptions.body.length : 0
  });

  try {
    let response = await fetchWithTimeout(url, defaultOptions);
    
    console.log('[DEBUG] API Response:', {
      status: response.status,
      statusText: response.statusText,
      url: response.url,
      contentType: response.headers.get('content-type'),
      headers: Object.fromEntries(response.headers.entries()),
      redirected: response.redirected
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      
      // Handle validation errors from express-validator
      let errorMessage = errorData.error || errorData.message || `HTTP ${response.status}: ${response.statusText}`;
      
      if (errorData.errors && Array.isArray(errorData.errors)) {
        const validationErrors = errorData.errors.map(e => e.msg || e.message || e).filter(Boolean);
        if (validationErrors.length > 0) {
          errorMessage = validationErrors.join(', ');
        }
      }
      
      throw new Error(errorMessage);
    }
    return await response.json();
  } catch (error) {
    console.error('[DEBUG] API request failed:', error);
    console.error('[DEBUG] Error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    throw error;
  }
};

// API request with authentication
export const authenticatedRequest = async (endpoint, options = {}) => {
  console.log('🔐 AUTHENTICATED REQUEST:', endpoint, options);
  // Try both token keys for compatibility
  const token = localStorage.getItem('authToken') || localStorage.getItem('token');

  // For development, if no token is found, use a mock token
  const authToken = token || (process.env.NODE_ENV === 'development' ? 'mock-dev-token' : null);

  if (!authToken) {
    throw new Error('No authentication token found');
  }

  return apiRequest(endpoint, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${authToken}`,
    },
  });
};

// Common HTTP methods
export const api = {
  get: (endpoint, options = {}) => apiRequest(endpoint, { ...options, method: 'GET' }),
  post: (endpoint, data, options = {}) => apiRequest(endpoint, { 
    ...options, 
    method: 'POST', 
    body: JSON.stringify(data) 
  }),
  put: (endpoint, data, options = {}) => apiRequest(endpoint, { 
    ...options, 
    method: 'PUT', 
    body: JSON.stringify(data) 
  }),
  patch: (endpoint, data, options = {}) => apiRequest(endpoint, { 
    ...options, 
    method: 'PATCH', 
    body: JSON.stringify(data) 
  }),
  delete: (endpoint, options = {}) => apiRequest(endpoint, { ...options, method: 'DELETE' }),
  
  // Authenticated versions
  authGet: (endpoint, options = {}) => authenticatedRequest(endpoint, { ...options, method: 'GET' }),
  authPost: (endpoint, data, options = {}) => authenticatedRequest(endpoint, { 
    ...options, 
    method: 'POST', 
    body: JSON.stringify(data) 
  }),
  authPut: (endpoint, data, options = {}) => authenticatedRequest(endpoint, { 
    ...options, 
    method: 'PUT', 
    body: JSON.stringify(data) 
  }),
  authPatch: (endpoint, data, options = {}) => authenticatedRequest(endpoint, { 
    ...options, 
    method: 'PATCH', 
    body: JSON.stringify(data) 
  }),
  authDelete: (endpoint, options = {}) => authenticatedRequest(endpoint, { ...options, method: 'DELETE' }),
};
