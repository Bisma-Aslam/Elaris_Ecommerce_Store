import axios from 'axios';

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
const DEFAULT_API_BASE = 'http://localhost:5000/api';

const normaliseApiBase = (value?: string): string => {
  if (!value) return DEFAULT_API_BASE;
  const trimmed = value.trim();
  if (!trimmed) return DEFAULT_API_BASE;

  try {
    const url = new URL(trimmed);
    const pathname = url.pathname.replace(/\/+$/, '');
    url.pathname = pathname && pathname !== '/' ? pathname : '/api';
    url.search = '';
    url.hash = '';
    return url.toString().replace(/\/+$/, '');
  } catch (_error) {
    return DEFAULT_API_BASE;
  }
};

export const API_BASE = normaliseApiBase(env?.VITE_API_URL);
export const API_ORIGIN = (() => {
  try {
    return new URL(API_BASE).origin;
  } catch (_error) {
    return 'http://localhost:5000';
  }
})();

export const apiClient = axios.create({
  baseURL: API_BASE,
});

export const fetchProducts = () => apiClient.get('/products');

export const createProduct = (formData: FormData) =>
  apiClient.post('/products', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const enhanceProductSeo = (payload: Record<string, unknown>) =>
  apiClient.post('/products/ai/enhance', payload);

export const updateProduct = (id: string, formData: FormData) =>
  apiClient.put(`/products/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const deleteProduct = (id: string) => apiClient.delete(`/products/${id}`);

export const fetchOrders = () => apiClient.get('/orders');

export const updateOrderStatus = (id: string, payload: { status: string; paymentStatus?: string }) =>
  apiClient.patch(`/orders/${id}/status`, payload);

export default apiClient;
