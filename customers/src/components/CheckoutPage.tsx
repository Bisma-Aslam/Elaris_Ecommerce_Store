import { useEffect, useMemo, useState } from 'react';
import { loadStripe, type StripePaymentElement, type StripePaymentElementChangeEvent } from '@stripe/stripe-js';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Separator } from './ui/separator';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useAppContext } from '../contexts/AppContext';
import { CreditCard, Truck, Shield, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import {
  createOrder,
  createPaymentIntent,
  type CreateOrderPayload,
  type CreatePaymentIntentResponse,
} from '../services/api';
import type { CustomerOrder } from '../types';

interface CheckoutPageProps {
  onBack: () => void;
  onComplete: (order: CustomerOrder) => void;
}
const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
const STRIPE_PUBLISHABLE_KEY = metaEnv?.VITE_STRIPE_PUBLISHABLE_KEY;
const stripePromise = STRIPE_PUBLISHABLE_KEY ? loadStripe(STRIPE_PUBLISHABLE_KEY) : null;

type CheckoutFormData = {
  email: string;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
};

type AppDispatch = ReturnType<typeof useAppContext>['dispatch'];
type AppState = ReturnType<typeof useAppContext>['state'];

interface CheckoutFormProps extends CheckoutPageProps {
  formData: CheckoutFormData;
  handleInputChange: (field: keyof CheckoutFormData, value: string) => void;
  hasItems: boolean;
  isFormValid: () => boolean;
  cartItems: AppState['cart'];
  totals: {
    subtotal: number;
    tax: number;
    shipping: number;
    total: number;
  };
  pricing: CreateOrderPayload['pricing'];
  dispatch: AppDispatch;
  isSubmitting: boolean;
  setIsSubmitting: (value: boolean) => void;
  paymentIntentId: string | null;
  orderItemsPayload: CreateOrderPayload['items'];
  setRecentOrder: (order: CustomerOrder | null) => void;
}

export function CheckoutPage({ onBack, onComplete }: CheckoutPageProps) {
  const { state, dispatch, setRecentOrder } = useAppContext();
  const [formData, setFormData] = useState<CheckoutFormData>({
    email: '',
    firstName: '',
    lastName: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [paymentIntentId, setPaymentIntentId] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [isPaymentInitializing, setIsPaymentInitializing] = useState(false);
  const [intentRefreshKey, setIntentRefreshKey] = useState(0);

  const subtotal = useMemo(
    () => state.cart.reduce((sum, item) => sum + item.price * item.cartQuantity, 0),
    [state.cart]
  );
  const tax = Number((subtotal * 0.08).toFixed(2));
  const shipping = subtotal > 1000 ? 0 : 25;
  const total = Number((subtotal + tax + shipping).toFixed(2));
  const hasItems = state.cart.length > 0;

  const orderItemsPayload = useMemo<CreateOrderPayload['items']>(
    () =>
      state.cart.map((item) => ({
        productId: item.backendId ?? String(item.id),
        productName: item.name,
        productSlug: item.slug,
        image: item.image,
        quantity: item.cartQuantity,
        price: item.price,
      })),
    [state.cart]
  );

  const pricing = useMemo<CreateOrderPayload['pricing']>(
    () => ({
      subtotal: Number(subtotal.toFixed(2)),
      tax,
      shipping,
      total,
      currency: 'PKR',
      taxRate: 0.08,
    }),
    [shipping, subtotal, tax, total]
  );

  useEffect(() => {
    if (!hasItems) {
      setClientSecret(null);
      setPaymentIntentId(null);
      return;
    }

    if (!stripePromise) {
      setPaymentError('Stripe publishable key is not configured.');
      return;
    }

    let isCancelled = false;
    setIsPaymentInitializing(true);
    setPaymentError(null);

    createPaymentIntent({
      items: orderItemsPayload,
      pricing,
    })
      .then((response) => {
        if (isCancelled) return;
        const data: CreatePaymentIntentResponse | undefined = response?.data;
        if (!data?.clientSecret) {
          throw new Error('Missing payment intent client secret');
        }
        setClientSecret(data.clientSecret);
        setPaymentIntentId(data.paymentIntentId);
      })
      .catch((error: any) => {
        if (isCancelled) return;
        const message = error?.response?.data?.message || 'Unable to initialize payment.';
        setPaymentError(message);
        setClientSecret(null);
        setPaymentIntentId(null);
      })
      .finally(() => {
        if (!isCancelled) {
          setIsPaymentInitializing(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [hasItems, intentRefreshKey, orderItemsPayload, pricing]);

  const handleInputChange = (field: keyof CheckoutFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const isFormValid = () => {
    return ['email', 'firstName', 'lastName', 'address', 'city', 'state', 'zipCode'].every(
      (field) => formData[field as keyof CheckoutFormData].trim() !== ''
    );
  };

  if (!hasItems) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4 text-center space-y-4">
          <h2 className="text-2xl font-semibold">Your cart is empty</h2>
          <p className="text-gray-600">Add some jewelry pieces before heading to checkout.</p>
          <Button onClick={onBack} variant="secondary">
            Browse Collections
          </Button>
        </div>
      </div>
    );
  }

  if (!stripePromise) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4 text-center space-y-4">
          <h2 className="text-2xl font-semibold">Payment configuration required</h2>
          <p className="text-gray-600">
            Set <code className="font-mono">VITE_STRIPE_PUBLISHABLE_KEY</code> to enable secure checkout.
          </p>
          <Button onClick={onBack}>Back to Cart</Button>
        </div>
      </div>
    );
  }

  if (paymentError) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-xl mx-auto px-4 text-center space-y-4">
          <h2 className="text-2xl font-semibold">Payment setup failed</h2>
          <p className="text-gray-600">{paymentError}</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button onClick={() => setIntentRefreshKey((key) => key + 1)} variant="secondary">
              Try Again
            </Button>
            <Button onClick={onBack}>Back to Cart</Button>
          </div>
        </div>
      </div>
    );
  }

  if (!clientSecret || isPaymentInitializing) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4 text-center space-y-4">
          <h2 className="text-2xl font-semibold">Preparing secure checkout</h2>
          <p className="text-gray-600">Setting up Stripe payment session…</p>
          <Button onClick={onBack} variant="ghost">
            Back to Cart
          </Button>
        </div>
      </div>
    );
  }

  return (
    <Elements
      stripe={stripePromise}
      options={{
        clientSecret,
        appearance: {
          theme: 'stripe',
          labels: 'floating',
        },
      }}
    >
      <CheckoutFormContent
        onBack={onBack}
        onComplete={onComplete}
        formData={formData}
        handleInputChange={handleInputChange}
        hasItems={hasItems}
        isFormValid={isFormValid}
        cartItems={state.cart}
        totals={{ subtotal, tax, shipping, total }}
        pricing={pricing}
        dispatch={dispatch}
        isSubmitting={isSubmitting}
        setIsSubmitting={setIsSubmitting}
        paymentIntentId={paymentIntentId}
        orderItemsPayload={orderItemsPayload}
        setRecentOrder={setRecentOrder}
      />
    </Elements>
  );
}

function CheckoutFormContent({
  onBack,
  onComplete,
  formData,
  handleInputChange,
  hasItems,
  isFormValid,
  cartItems,
  totals,
  pricing,
  dispatch,
  isSubmitting,
  setIsSubmitting,
  paymentIntentId,
  orderItemsPayload,
  setRecentOrder,
}: CheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [isPaymentComplete, setIsPaymentComplete] = useState(false);

  useEffect(() => {
    if (!elements) return;
    const paymentElement = elements.getElement('payment') as StripePaymentElement | null;
    if (!paymentElement) return;

    const handlePaymentChange = (event: StripePaymentElementChangeEvent) => {
      setIsPaymentComplete(event.complete);
    };

    paymentElement.on('change', handlePaymentChange);
    return () => {
      paymentElement.off('change', handlePaymentChange);
    };
  }, [elements, paymentIntentId]);

  useEffect(() => {
    setIsPaymentComplete(false);
  }, [paymentIntentId, hasItems]);

  const handleSubmit = async (event: React.FormEvent | React.MouseEvent) => {
    event.preventDefault();

    if (!hasItems) {
      toast.error('Add items to your cart before checking out.');
      return;
    }

    if (!isFormValid()) {
      toast.error('Please complete your contact and shipping information.');
      return;
    }

    if (!stripe || !elements) {
      toast.error('Payment is still loading. Please wait a moment.');
      return;
    }

    setIsSubmitting(true);

    try {
      const { error: submitError } = await elements.submit();
      if (submitError) {
        toast.error(submitError.message || 'Please check your payment details.');
        return;
      }

      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: window.location.href,
          payment_method_data: {
            billing_details: {
              name: `${formData.firstName} ${formData.lastName}`.trim(),
              email: formData.email,
              address: {
                line1: formData.address,
                city: formData.city,
                state: formData.state,
                postal_code: formData.zipCode,
                country: 'IN',
              },
            },
          },
          shipping: {
            name: `${formData.firstName} ${formData.lastName}`.trim(),
            address: {
              line1: formData.address,
              city: formData.city,
              state: formData.state,
              postal_code: formData.zipCode,
              country: 'IN',
            },
          },
        },
        redirect: 'if_required',
      });

      if (error) {
        const message = error?.message || 'Unable to confirm your payment. Please try again.';
        toast.error(message);
        return;
      }

      const finalPaymentIntentId = paymentIntent?.id || paymentIntentId;
      if (!paymentIntent || paymentIntent.status !== 'succeeded' || !finalPaymentIntentId) {
        toast.error('Payment was not completed. Please try again.');
        return;
      }

      const payload: CreateOrderPayload = {
        customer: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
        },
        shippingAddress: {
          line1: formData.address,
          city: formData.city,
          state: formData.state,
          postalCode: formData.zipCode,
        },
        items: orderItemsPayload,
        pricing,
        payment: {
          method: 'stripe',
          status: 'paid',
          stripePaymentIntentId: finalPaymentIntentId,
        },
        source: 'storefront',
      };

      const response = await createOrder(payload);
      const orderData = response?.data as CustomerOrder;
      const orderNumber = orderData?.orderNumber;
      setRecentOrder(orderData);
      dispatch({ type: 'CLEAR_CART' });
      toast.success(orderNumber ? `Order ${orderNumber} placed successfully!` : 'Order placed successfully!');
      onComplete(orderData);
    } catch (error: any) {
      const message =
        error?.response?.data?.message || error?.message || 'Unable to place your order. Please try again.';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Button variant="ghost" onClick={onBack} className="mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Cart
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Checkout Form */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Contact & Shipping
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="your@email.com"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      value={formData.firstName}
                      onChange={(e) => handleInputChange('firstName', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      value={formData.lastName}
                      onChange={(e) => handleInputChange('lastName', e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    placeholder="123 Main Street"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => handleInputChange('city', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="state">State</Label>
                    <Input
                      id="state"
                      value={formData.state}
                      onChange={(e) => handleInputChange('state', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="zipCode">ZIP Code</Label>
                    <Input
                      id="zipCode"
                      value={formData.zipCode}
                      onChange={(e) => handleInputChange('zipCode', e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Payment Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-xl border border-dashed border-gray-200 bg-white p-4">
                  {stripe && elements ? (
                    <PaymentElement options={{ layout: 'tabs' }} />
                  ) : (
                    <p className="text-sm text-gray-500">Loading payment form…</p>
                  )}
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Shield className="h-5 w-5 text-green-600" />
                  Payments are powered by Stripe and encrypted end-to-end.
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="lg:pr-4">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  {cartItems.map((item) => (
                    <div key={item.id} className="flex gap-3">
                      <ImageWithFallback
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-sm">{item.name}</h3>
                        <p className="text-sm text-gray-500">Qty: {item.cartQuantity}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">Rs {(item.price * item.cartQuantity).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>Rs {totals.subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax</span>
                    <span>Rs {totals.tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1">
                      <Truck className="h-4 w-4" />
                      Shipping
                    </span>
                    <span>{totals.shipping === 0 ? 'Free' : `Rs ${totals.shipping.toFixed(2)}`}</span>
                  </div>
                  {totals.shipping === 0 && (
                    <p className="text-sm text-green-600">Free shipping on orders over Rs 1,000!</p>
                  )}
                </div>

                <Separator />

                <div className="flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span>Rs {totals.total.toLocaleString()}</span>
                </div>

                <Button
                  className="w-full bg-amber-800 hover:bg-amber-900 mt-6"
                  onClick={handleSubmit}
                  disabled={!isFormValid() || !hasItems || isSubmitting || !isPaymentComplete}
                >
                  {isSubmitting ? 'Processing...' : `Pay Rs ${totals.total.toLocaleString()}`}
                </Button>

                <div className="text-center text-sm text-gray-500">
                  <p>By completing your order, you agree to our Terms of Service</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
