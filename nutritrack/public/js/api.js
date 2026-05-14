/**
 * API client helper for NutriTrack.
 * Automatically includes credentials and handles JSON.
 */
const api = {
  baseUrl: '',

  async request(method, path, body) {
    const options = {
      method,
      headers: {},
      credentials: 'same-origin',
    };

    if (body instanceof FormData) {
      // For file uploads — let the browser set Content-Type
      options.body = body;
    } else if (body) {
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(body);
    }

    const response = await fetch(`${this.baseUrl}${path}`, options);

    if (!response.ok) {
      let errorMsg = `Request failed with status ${response.status}`;
      try {
        const errorData = await response.json();
        errorMsg = errorData.error || errorMsg;
      } catch {}
      throw new Error(errorMsg);
    }

    return response.json();
  },

  get(path) {
    return this.request('GET', path);
  },

  post(path, body) {
    return this.request('POST', path, body);
  },

  put(path, body) {
    return this.request('PUT', path, body);
  },

  del(path) {
    return this.request('DELETE', path);
  },
};
