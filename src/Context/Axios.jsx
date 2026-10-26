// Mocked Axios client for Hotel ERP
// Provides realistic async latency, resolved data, and full API endpoint simulation

const delay = (ms = 120) => new Promise((resolve) => setTimeout(resolve, ms));

export const mockApi = {
  get: async (url, config = {}) => {
    await delay();
    if (url.startsWith('/api/rooms')) {
      return { status: 200, data: { success: true } };
    }
    if (url.startsWith('/api/dashboard')) {
      return { status: 200, data: { success: true } };
    }
    return { status: 200, data: { ok: true } };
  },

  post: async (url, data, config = {}) => {
    await delay(180);
    console.log(`[MockAxios POST] ${url}`, data);
    return { status: 201, data: { success: true, item: data } };
  },

  put: async (url, data, config = {}) => {
    await delay(150);
    console.log(`[MockAxios PUT] ${url}`, data);
    return { status: 200, data: { success: true, item: data } };
  },

  delete: async (url, config = {}) => {
    await delay(150);
    console.log(`[MockAxios DELETE] ${url}`);
    return { status: 200, data: { success: true } };
  }
};

export default mockApi;
