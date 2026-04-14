import { CheckCircle, Download, Home, Mail, Package } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Separator } from './ui/separator';
import type { CustomerOrder } from '../types';

interface OrderConfirmationPageProps {
  order: CustomerOrder | null;
  onContinueShopping: () => void;
}

const formatCurrency = (value: number, currency = 'PKR') =>
  new Intl.NumberFormat('en-PK', { style: 'currency', currency, minimumFractionDigits: 2 }).format(value);

const formatAddress = (order: CustomerOrder | null) => {
  if (!order?.shippingAddress) return '';
  const parts = [
    order.shippingAddress.line1,
    order.shippingAddress.line2,
    `${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.postalCode}`.trim(),
  ].filter(Boolean);
  return parts.join('\n');
};

export function OrderConfirmationPage({ order, onContinueShopping }: OrderConfirmationPageProps) {
  if (!order) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-6 text-center px-4">
        <Package className="h-12 w-12 text-amber-700" />
        <div>
          <h1 className="text-3xl font-semibold">No recent order found</h1>
          <p className="text-gray-600 mt-2 max-w-md">
            It looks like your latest order is missing or the page was refreshed. Head back to the store to discover more
            handcrafted jewelry.
          </p>
        </div>
        <Button onClick={onContinueShopping} className="bg-amber-800 hover:bg-amber-900">
          <Home className="h-4 w-4 mr-2" /> Continue Shopping
        </Button>
      </div>
    );
  }

  const customerName = `${order.customer.firstName} ${order.customer.lastName}`.trim();
  const currency = order.pricing.currency || 'PKR';
  const shippingAddress = formatAddress(order);
  const receiptUrl = order.payment?.receiptUrl;

  return (
    <section className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-5xl mx-auto px-4 space-y-8">
        <Card className="border-green-200 shadow-md">
          <CardContent className="py-8 flex flex-col items-center text-center space-y-4">
            <CheckCircle className="h-12 w-12 text-green-600" />
            <div>
              <p className="uppercase text-sm tracking-wide text-green-700 font-semibold">Order Confirmed</p>
              <h1 className="text-3xl font-semibold mt-2">Thank you for your purchase, {customerName || 'Guest'}!</h1>
              <p className="text-gray-600 mt-2">A confirmation email has been sent to {order.customer.email}.</p>
            </div>
            <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-600">
              <span>Order #{order.orderNumber}</span>
              <span>Placed on {new Date(order.createdAt).toLocaleString('en-PK')}</span>
              <span>Status: <strong className="capitalize">{order.status}</strong></span>
            </div>
            <div className="flex flex-wrap gap-4">
              <Button onClick={onContinueShopping} className="bg-amber-800 hover:bg-amber-900">
                <Home className="h-4 w-4 mr-2" /> Continue Shopping
              </Button>
              <Button
                variant="outline"
                onClick={() => receiptUrl && window.open(receiptUrl, '_blank')}
                disabled={!receiptUrl}
              >
                <Download className="h-4 w-4 mr-2" /> Download Receipt
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Customer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p className="font-medium">{customerName}</p>
              <p className="flex items-center gap-2 text-gray-600">
                <Mail className="h-4 w-4" /> {order.customer.email}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Shipping Address</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="whitespace-pre-wrap text-sm text-gray-700">{shippingAddress}</pre>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Items</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {order.items.map((item) => (
              <div key={`${item.productId}-${item.productName}`} className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium">{item.productName}</p>
                  <p className="text-gray-500">Qty: {item.quantity}</p>
                </div>
                <p className="font-semibold">{formatCurrency(item.price * item.quantity, currency)}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatCurrency(order.pricing.subtotal, currency)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax</span>
              <span>{formatCurrency(order.pricing.tax, currency)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>
                {order.pricing.shipping === 0
                  ? 'Free'
                  : formatCurrency(order.pricing.shipping, currency)}
              </span>
            </div>
            <Separator />
            <div className="flex justify-between text-lg font-semibold">
              <span>Total Paid</span>
              <span>{formatCurrency(order.pricing.total, currency)}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
