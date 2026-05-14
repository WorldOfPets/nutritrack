/**
 * API client helper for NutriTrack.
 * Automatically includes credentials, handles JSON,
 * and provides CSRF protection on mutating requests.
 */

const api = {
  baseUrl: '',
  _csrfToken: null,
  _csrfPromise: null,

  /**
   * Fetch the CSRF token from the server and cache it.
   * Uses a shared promise so multiple callers don't fire duplicate requests.
   */
  async _loadCsrfToken() {
    if (this._csrfToken) return this._csrfToken;
    if (this._csrfPromise) return this._csrfPromise;

    this._csrfPromise = (async () => {
      try {
        const response = await fetch(`${this.baseUrl}/api/csrf-token`, {
          credentials: 'same-origin',
        });
        if (response.ok) {
          const data = await response.json();
          this._csrfToken = data.csrfToken;
          return this._csrfToken;
        }
      } catch (e) {
        console.warn('Failed to load CSRF token:', e);
      }
      return null;
    })();

    return this._csrfPromise;
  },

  /**
   * Reset the cached CSRF token (e.g. after session expiry / re-login).
   */
  _resetCsrfToken() {
    this._csrfToken = null;
    this._csrfPromise = null;
  },

  async request(method, path, body) {
    const isMutation = ['POST', 'PUT', 'DELETE', 'PATCH'].includes(method);

    const options = {
      method,
      headers: {},
      credentials: 'same-origin',
    };

    // Attach CSRF token for mutating requests
    if (isMutation) {
      let token = null;
      // If CSRF metadata is injected into the page (e.g. from SSR), use it first
      const metaToken = document.querySelector('meta[name="csrf-token"]');
      if (metaToken) {
        token = metaToken.getAttribute('content');
      }
      if (!token) {
        token = await this._loadCsrfToken();
      }
      if (token) {
        options.headers['x-csrf-token'] = token;
      }
    }

    if (body instanceof FormData) {
      // For file uploads — let the browser set Content-Type (multipart)
      options.body = body;
    } else if (body) {
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(body);
    }

    const response = await fetch(`${this.baseUrl}${path}`, options);

    // If CSRF token expired, reset so next request fetches a fresh one
    if (response.status === 403 && isMutation) {
      this._resetCsrfToken();
    }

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
