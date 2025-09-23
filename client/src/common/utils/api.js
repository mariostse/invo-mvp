// Centralized API utility functions
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';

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
  
  const result = `${b}${e}`;
  console.log('joinUrl result:', { base: b, endpoint: e, result });
  return result;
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
  const url = joinUrl(API_BASE, endpoint);
  
  console.log('API Request:', {
    endpoint,
    url,
    method: options.method || 'GET',
    headers: options.headers,
    body: options.body
  });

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
    let response = await fetchWithTimeout(url, defaultOptions);
    
    console.log('API Response:', {
      url,
      status: response.status,
      statusText: response.statusText,
      headers: Object.fromEntries(response.headers.entries())
    });
    
    // Check if response is HTML instead of JSON
    const contentType = response.headers.get('content-type');
    console.log('Response content-type:', contentType);
    
    if (!response.ok) {
      // Try to get response text first to see what we're actually getting
      const responseText = await response.text();
      console.log('Error response text:', responseText);
      
      // Try to parse as JSON, but don't fail if it's not JSON
      let errorData = {};
      try {
        errorData = JSON.parse(responseText);
      } catch (parseError) {
        console.log('Response is not JSON, treating as text error');
        throw new Error(`HTTP ${response.status}: ${response.statusText} - ${responseText.substring(0, 100)}...`);
      }
      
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
    
    // Check if response is JSON before trying to parse
    if (!contentType || !contentType.includes('application/json')) {
      const responseText = await response.text();
      console.log('Non-JSON response received:', responseText.substring(0, 200));
      throw new Error(`Expected JSON response but got ${contentType || 'unknown content type'}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('API request failed:', error);
    throw error;
  }
};

// API request with authentication
export const authenticatedRequest = async (endpoint, options = {}) => {
  console.log('authenticatedRequest called with:', { endpoint, options });
  
  // Try both token keys for compatibility
  const token = localStorage.getItem('authToken') || localStorage.getItem('token');

  // For development, if no token is found, use a mock token
  const authToken = token || (process.env.NODE_ENV === 'development' ? 'mock-dev-token' : null);

  console.log('Auth token:', authToken);

  if (!authToken) {
    throw new Error('No authentication token found');
  }

  console.log('Making authenticated request to:', endpoint);
  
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
