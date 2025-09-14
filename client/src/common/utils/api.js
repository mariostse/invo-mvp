// Centralized API utility functions
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Join base and endpoint safely (avoid double /api and double slashes)
const joinUrl = (base, endpoint) => {
  const b = String(base || '').replace(/\/+$/, '');
  let e = String(endpoint || '');
  e = e.startsWith('/') ? e : `/${e}`;
  
  // Ensure /api is in the path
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
  const primaryUrl = joinUrl(API_BASE, endpoint);
  // Fallback to same-origin /api (useful if client and server are served behind one domain/proxy)
  const fallbackBase = `${window.location.origin.replace(/\/$/, '')}`;
  const fallbackUrl = joinUrl(fallbackBase, endpoint.startsWith('/api') ? endpoint : `/api${endpoint}`);

  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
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

  try {
    // Try primary base first
    let response = await fetchWithTimeout(primaryUrl, defaultOptions);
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
  } catch (primaryErr) {
    // Network errors: try fallback base once
    if (primaryErr.name === 'AbortError' || primaryErr.message?.includes('Failed to fetch')) {
      try {
        let response = await fetchWithTimeout(fallbackUrl, defaultOptions);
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
      } catch (fallbackErr) {
        console.error('API request failed (fallback):', fallbackErr);
        throw fallbackErr;
      }
    }
    console.error('API request failed:', primaryErr);
    throw primaryErr;
  }
};

// API request with authentication
export const authenticatedRequest = async (endpoint, options = {}) => {
  // Try both token keys for compatibility
  const token = localStorage.getItem('authToken') || localStorage.getItem('token');

  if (!token) {
    throw new Error('No authentication token found');
  }

  return apiRequest(endpoint, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${token}`,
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
