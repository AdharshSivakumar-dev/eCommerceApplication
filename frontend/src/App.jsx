import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { NotificationProvider } from './context/NotificationContext';
import { ToastProvider } from './components/ui/Toast';
import Navbar from './components/layout/Navbar';
import ProtectedRoute from './components/layout/ProtectedRoute';
import AdminRoute from './components/layout/AdminRoute';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Products from './pages/customer/Products';
import Cart from './pages/customer/Cart';
import Orders from './pages/customer/Orders';
import TrackOrder from './pages/customer/TrackOrder';
import Dashboard from './pages/admin/Dashboard';
import ManageOrders from './pages/admin/ManageOrders';
import ManageProducts from './pages/admin/ManageProducts';

import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { theme } from './theme';

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) return null;

  return (
    <>
      <Navbar />
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/products'} /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to="/products" /> : <Register />} />

        {/* Customer routes */}
        <Route path="/products" element={<Products />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
        <Route path="/orders/:id" element={<ProtectedRoute><TrackOrder /></ProtectedRoute>} />

        {/* Admin routes */}
        <Route path="/admin" element={<AdminRoute><Dashboard /></AdminRoute>} />
        <Route path="/admin/orders" element={<AdminRoute><ManageOrders /></AdminRoute>} />
        <Route path="/admin/products" element={<AdminRoute><ManageProducts /></AdminRoute>} />

        {/* Default redirect: Catalogue is the home */}
        <Route path="/" element={<Navigate to="/products" replace />} />
        <Route path="*" element={<Navigate to="/products" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <ToastProvider>
          <AuthProvider>
            <CartProvider>
              <NotificationProvider>
                <div className="min-h-screen relative overflow-hidden" style={{ background: '#000000' }}>
                  <div className="gradient-mesh" style={{
                    position: 'absolute',
                    inset: 0,
                    opacity: 0.6,
                    background: `
                      radial-gradient(circle at 0% 0%, rgba(41, 151, 255, 0.15) 0%, transparent 40%),
                      radial-gradient(circle at 100% 0%, rgba(191, 90, 242, 0.1) 0%, transparent 40%),
                      radial-gradient(circle at 100% 100%, rgba(48, 209, 88, 0.05) 0%, transparent 40%),
                      radial-gradient(circle at 0% 100%, rgba(255, 214, 10, 0.05) 0%, transparent 40%),
                      radial-gradient(circle at 50% 50%, rgba(0, 0, 0, 1) 0%, transparent 100%)
                    `,
                    filter: 'blur(100px)'
                  }} />
                  <div className="relative z-10 w-full min-h-screen">
                    <AppRoutes />
                  </div>
                </div>
              </NotificationProvider>
            </CartProvider>
          </AuthProvider>
        </ToastProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
