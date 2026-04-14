import { AppProvider } from './contexts/AppContext';
import { AdminSidebar } from './components/AdminSidebar';
import { AdminHeader } from './components/AdminHeader';
import { DashboardPage } from './components/DashboardPage';
import { ProductsManagementPage } from './components/ProductsManagementPage';
import { AddProductPage } from './components/AddProductPage';
import { OrdersManagementPage } from './components/OrdersManagementPage';
import { CustomersManagementPage } from './components/CustomersManagementPage';
import { AnalyticsPage } from './components/AnalyticsPage';
import { SettingsPage } from './components/SettingsPage';
import { useApp } from './contexts/AppContext';
import { Toaster } from './components/ui/sonner';

function AppContent() {
  const { currentPage } = useApp();

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'products':
        return <ProductsManagementPage />;
      case 'addProduct':
        return <AddProductPage />;
      case 'orders':
        return <OrdersManagementPage />;
      case 'customers':
        return <CustomersManagementPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  // Hide sidebar and header for Add Product page
  const isFullPageView = currentPage === 'addProduct';

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      {!isFullPageView && <AdminSidebar />}
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {!isFullPageView && <AdminHeader />}
        <main className={`flex-1 ${!isFullPageView ? 'overflow-y-auto' : ''}`}>
          {renderCurrentPage()}
        </main>
      </div>
      
      {/* Toast Notifications */}
      <Toaster />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}