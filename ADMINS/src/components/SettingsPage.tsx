import { useState } from 'react';
import { 
  Store, 
  User, 
  Bell, 
  CreditCard, 
  Truck, 
  Shield,
  Mail,
  Globe,
  Save
} from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Separator } from './ui/separator';
import { toast } from 'sonner@2.0.3';

export function SettingsPage() {
  const [storeSettings, setStoreSettings] = useState({
    storeName: 'Elaris Luxury Jewelry',
    storeEmail: 'admin@elaris.com',
    storePhone: '+92 300 1234567',
    storeAddress: 'F-7 Markaz, Islamabad, Pakistan 44000',
    storeDescription: 'Premium luxury jewelry store offering exquisite pieces crafted with the finest materials and exceptional craftsmanship.',
    currency: 'PKR',
    timezone: 'Asia/Karachi',
    language: 'en'
  });

  const [notificationSettings, setNotificationSettings] = useState({
    emailOrders: true,
    emailLowStock: true,
    emailCustomers: false,
    pushOrders: true,
    pushInventory: true,
    pushPromotions: false
  });

  const [shippingSettings, setShippingSettings] = useState({
    freeShippingThreshold: '50000',
    standardShippingRate: '500',
    expressShippingRate: '1000',
    processingTime: '2-3',
    returnPeriod: '30'
  });

  const [paymentSettings, setPaymentSettings] = useState({
    acceptCOD: true,
    acceptCards: true,
    acceptUPI: true,
    acceptNetBanking: true,
    razorpayKey: '',
    stripeKey: ''
  });

  const [securitySettings, setSecuritySettings] = useState({
    twoFactorAuth: false,
    loginNotifications: true,
    sessionTimeout: '60',
    passwordExpiry: '90'
  });

  const handleSaveStoreSettings = () => {
    // Save store settings
    toast.success('Store settings saved successfully');
  };

  const handleSaveNotifications = () => {
    // Save notification settings
    toast.success('Notification preferences saved');
  };

  const handleSaveShipping = () => {
    // Save shipping settings
    toast.success('Shipping settings updated');
  };

  const handleSavePayment = () => {
    // Save payment settings
    toast.success('Payment settings updated');
  };

  const handleSaveSecurity = () => {
    // Save security settings
    toast.success('Security settings updated');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Settings</h1>
        <p className="text-gray-600">Manage your store configuration and preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Store Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Store className="w-5 h-5 mr-2" />
              Store Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="storeName">Store Name</Label>
              <Input
                id="storeName"
                value={storeSettings.storeName}
                onChange={(e) => setStoreSettings({...storeSettings, storeName: e.target.value})}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="storeEmail">Store Email</Label>
              <Input
                id="storeEmail"
                type="email"
                value={storeSettings.storeEmail}
                onChange={(e) => setStoreSettings({...storeSettings, storeEmail: e.target.value})}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="storePhone">Store Phone</Label>
              <Input
                id="storePhone"
                value={storeSettings.storePhone}
                onChange={(e) => setStoreSettings({...storeSettings, storePhone: e.target.value})}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="storeAddress">Store Address</Label>
              <Textarea
                id="storeAddress"
                value={storeSettings.storeAddress}
                onChange={(e) => setStoreSettings({...storeSettings, storeAddress: e.target.value})}
                rows={3}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="storeDescription">Store Description</Label>
              <Textarea
                id="storeDescription"
                value={storeSettings.storeDescription}
                onChange={(e) => setStoreSettings({...storeSettings, storeDescription: e.target.value})}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Currency</Label>
                <Select value={storeSettings.currency} onValueChange={(value) => setStoreSettings({...storeSettings, currency: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PKR">PKR – Pakistani Rupee</SelectItem>
                    <SelectItem value="USD">$ US Dollar</SelectItem>
                    <SelectItem value="EUR">€ Euro</SelectItem>
                    <SelectItem value="GBP">£ British Pound</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Timezone</Label>
                <Select value={storeSettings.timezone} onValueChange={(value) => setStoreSettings({...storeSettings, timezone: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Asia/Karachi">Asia/Karachi (Pakistan)</SelectItem>
                    <SelectItem value="Asia/Kolkata">Asia/Kolkata (India)</SelectItem>
                    <SelectItem value="Asia/Dubai">Asia/Dubai (UAE)</SelectItem>
                    <SelectItem value="UTC">UTC</SelectItem>
                    <SelectItem value="America/New_York">America/New_York</SelectItem>
                    <SelectItem value="Europe/London">Europe/London</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button onClick={handleSaveStoreSettings} className="w-full">
              <Save className="w-4 h-4 mr-2" />
              Save Store Settings
            </Button>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Bell className="w-5 h-5 mr-2" />
              Notifications
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-medium mb-3">Email Notifications</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="emailOrders">New Orders</Label>
                    <p className="text-sm text-gray-500">Get notified when new orders are placed</p>
                  </div>
                  <Switch
                    id="emailOrders"
                    checked={notificationSettings.emailOrders}
                    onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, emailOrders: checked})}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="emailLowStock">Low Stock Alerts</Label>
                    <p className="text-sm text-gray-500">Alert when products are running low</p>
                  </div>
                  <Switch
                    id="emailLowStock"
                    checked={notificationSettings.emailLowStock}
                    onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, emailLowStock: checked})}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="emailCustomers">New Customers</Label>
                    <p className="text-sm text-gray-500">Notify when new customers register</p>
                  </div>
                  <Switch
                    id="emailCustomers"
                    checked={notificationSettings.emailCustomers}
                    onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, emailCustomers: checked})}
                  />
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <h4 className="font-medium mb-3">Push Notifications</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="pushOrders">Order Updates</Label>
                    <p className="text-sm text-gray-500">Real-time order status updates</p>
                  </div>
                  <Switch
                    id="pushOrders"
                    checked={notificationSettings.pushOrders}
                    onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, pushOrders: checked})}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="pushInventory">Inventory Alerts</Label>
                    <p className="text-sm text-gray-500">Immediate stock level notifications</p>
                  </div>
                  <Switch
                    id="pushInventory"
                    checked={notificationSettings.pushInventory}
                    onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, pushInventory: checked})}
                  />
                </div>
              </div>
            </div>

            <Button onClick={handleSaveNotifications} className="w-full">
              <Save className="w-4 h-4 mr-2" />
              Save Notifications
            </Button>
          </CardContent>
        </Card>

        {/* Shipping Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Truck className="w-5 h-5 mr-2" />
              Shipping & Delivery
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="freeShippingThreshold">Free Shipping Threshold (Rs)</Label>
              <Input
                id="freeShippingThreshold"
                type="number"
                value={shippingSettings.freeShippingThreshold}
                onChange={(e) => setShippingSettings({...shippingSettings, freeShippingThreshold: e.target.value})}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="standardShipping">Standard Shipping (Rs)</Label>
                <Input
                  id="standardShipping"
                  type="number"
                  value={shippingSettings.standardShippingRate}
                  onChange={(e) => setShippingSettings({...shippingSettings, standardShippingRate: e.target.value})}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="expressShipping">Express Shipping (Rs)</Label>
                <Input
                  id="expressShipping"
                  type="number"
                  value={shippingSettings.expressShippingRate}
                  onChange={(e) => setShippingSettings({...shippingSettings, expressShippingRate: e.target.value})}
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="processingTime">Processing Time (days)</Label>
                <Input
                  id="processingTime"
                  value={shippingSettings.processingTime}
                  onChange={(e) => setShippingSettings({...shippingSettings, processingTime: e.target.value})}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="returnPeriod">Return Period (days)</Label>
                <Input
                  id="returnPeriod"
                  type="number"
                  value={shippingSettings.returnPeriod}
                  onChange={(e) => setShippingSettings({...shippingSettings, returnPeriod: e.target.value})}
                />
              </div>
            </div>

            <Button onClick={handleSaveShipping} className="w-full">
              <Save className="w-4 h-4 mr-2" />
              Save Shipping Settings
            </Button>
          </CardContent>
        </Card>

        {/* Payment Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <CreditCard className="w-5 h-5 mr-2" />
              Payment Methods
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-medium mb-3">Accepted Payment Methods</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="acceptCOD">Cash on Delivery</Label>
                  <Switch
                    id="acceptCOD"
                    checked={paymentSettings.acceptCOD}
                    onCheckedChange={(checked) => setPaymentSettings({...paymentSettings, acceptCOD: checked})}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <Label htmlFor="acceptCards">Credit/Debit Cards</Label>
                  <Switch
                    id="acceptCards"
                    checked={paymentSettings.acceptCards}
                    onCheckedChange={(checked) => setPaymentSettings({...paymentSettings, acceptCards: checked})}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <Label htmlFor="acceptUPI">UPI Payments</Label>
                  <Switch
                    id="acceptUPI"
                    checked={paymentSettings.acceptUPI}
                    onCheckedChange={(checked) => setPaymentSettings({...paymentSettings, acceptUPI: checked})}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <Label htmlFor="acceptNetBanking">Net Banking</Label>
                  <Switch
                    id="acceptNetBanking"
                    checked={paymentSettings.acceptNetBanking}
                    onCheckedChange={(checked) => setPaymentSettings({...paymentSettings, acceptNetBanking: checked})}
                  />
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <h4 className="font-medium">Payment Gateway Configuration</h4>
              <div className="space-y-2">
                <Label htmlFor="razorpayKey">Razorpay API Key</Label>
                <Input
                  id="razorpayKey"
                  type="password"
                  placeholder="Enter your Razorpay API key"
                  value={paymentSettings.razorpayKey}
                  onChange={(e) => setPaymentSettings({...paymentSettings, razorpayKey: e.target.value})}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="stripeKey">Stripe API Key</Label>
                <Input
                  id="stripeKey"
                  type="password"
                  placeholder="Enter your Stripe API key"
                  value={paymentSettings.stripeKey}
                  onChange={(e) => setPaymentSettings({...paymentSettings, stripeKey: e.target.value})}
                />
              </div>
            </div>

            <Button onClick={handleSavePayment} className="w-full">
              <Save className="w-4 h-4 mr-2" />
              Save Payment Settings
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Security Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Shield className="w-5 h-5 mr-2" />
            Security Settings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="twoFactorAuth">Two-Factor Authentication</Label>
                  <p className="text-sm text-gray-500">Add extra security to your account</p>
                </div>
                <Switch
                  id="twoFactorAuth"
                  checked={securitySettings.twoFactorAuth}
                  onCheckedChange={(checked) => setSecuritySettings({...securitySettings, twoFactorAuth: checked})}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="loginNotifications">Login Notifications</Label>
                  <p className="text-sm text-gray-500">Get notified of new logins</p>
                </div>
                <Switch
                  id="loginNotifications"
                  checked={securitySettings.loginNotifications}
                  onCheckedChange={(checked) => setSecuritySettings({...securitySettings, loginNotifications: checked})}
                />
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
                <Select value={securitySettings.sessionTimeout} onValueChange={(value) => setSecuritySettings({...securitySettings, sessionTimeout: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="60">1 hour</SelectItem>
                    <SelectItem value="120">2 hours</SelectItem>
                    <SelectItem value="480">8 hours</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="passwordExpiry">Password Expiry (days)</Label>
                <Select value={securitySettings.passwordExpiry} onValueChange={(value) => setSecuritySettings({...securitySettings, passwordExpiry: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">30 days</SelectItem>
                    <SelectItem value="60">60 days</SelectItem>
                    <SelectItem value="90">90 days</SelectItem>
                    <SelectItem value="never">Never</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          
          <div className="mt-6">
            <Button onClick={handleSaveSecurity} className="w-full md:w-auto">
              <Save className="w-4 h-4 mr-2" />
              Save Security Settings
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}