import { createBrowserRouter, Navigate } from 'react-router-dom';
import RootLayout from './layouts/RootLayout';
import Home from './pages/Home';
import ProductDetails from './pages/ProductDetails';

import AdminRoute from './components/AdminRoute';
import AdminLayout from './layouts/AdminLayout';
import Login from './pages/admin/Login';
import CategoriesManager from './pages/admin/CategoriesManager';
import ProductsManager from './pages/admin/ProductsManager';

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: 'product/:slug',
        element: <ProductDetails />,
      },
    ],
  },
  {
    path: '/proxen-admin',
    element: <Login />,
  },
  {
    path: '/admin',
    element: <AdminRoute />,
    children: [
      {
        path: '',
        element: <AdminLayout />,
        children: [
          {
            path: '',
            element: <Navigate to="dashboard" replace />
          },
          {
            path: 'dashboard',
            element: <div className="text-center py-20"><h2 className="text-3xl font-bold">Welcome to Admin Dashboard</h2><p className="mt-4 opacity-70">Manage your catalog from the sidebar.</p></div>
          },
          {
            path: 'categories',
            element: <CategoriesManager />
          },
          {
            path: 'products',
            element: <ProductsManager />
          }
        ]
      }
    ]
  }
]);

export default router;
