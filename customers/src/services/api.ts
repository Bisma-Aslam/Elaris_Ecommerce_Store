import axios from 'axios';
import type { CustomerOrder } from '../types';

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

export type OrderItemPayload = {
	productId?: string | number;
	productName: string;
	productSlug?: string;
	image?: string;
	quantity: number;
	price: number;
};

export type CreateOrderPayload = {
	customer: {
		firstName: string;
		lastName: string;
		email: string;
		phone?: string;
	};
	shippingAddress: {
		line1: string;
		line2?: string;
		city: string;
		state: string;
		postalCode: string;
	};
	items: OrderItemPayload[];
	pricing: {
		subtotal: number;
		tax: number;
		shipping: number;
		total: number;
		currency?: string;
		taxRate?: number;
	};
	payment?: {
		method?: string;
		status?: 'pending' | 'paid' | 'failed';
		cardLast4?: string;
		cardHolder?: string;
		cardBrand?: string;
		stripePaymentIntentId?: string;
		receiptUrl?: string;
	};
	notes?: string;
	source?: string;
};

export type CreateOrderResponse = CustomerOrder;

export const createOrder = (payload: CreateOrderPayload) =>
	apiClient.post<CreateOrderResponse>('/orders', payload);

export type CreatePaymentIntentPayload = {
	items: OrderItemPayload[];
	pricing?: CreateOrderPayload['pricing'];
	customer?: Partial<CreateOrderPayload['customer']>;
};

export type CreatePaymentIntentResponse = {
	clientSecret: string;
	paymentIntentId: string;
	amount: number;
	currency: string;
	pricing: CreateOrderPayload['pricing'];
};

export const createPaymentIntent = (payload: CreatePaymentIntentPayload) =>
	apiClient.post<CreatePaymentIntentResponse>('/orders/create-payment-intent', payload);

export default apiClient;
