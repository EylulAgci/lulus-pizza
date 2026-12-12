import { createBrowserRouter, RouterProvider } from 'react-router'
import Layout from './components/Layout'
import ToastProvider from './context/ToastProvider'
import BasketPage from './pages/BasketPage'
import EditOrderPage from './pages/EditOrderPage'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'
import OrderDetailPage from './pages/OrderDetailPage'
import OrdersPage from './pages/OrdersPage'
import PizzaBuilderPage from './pages/PizzaBuilderPage'

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/siparis/olustur', element: <PizzaBuilderPage /> },
      { path: '/sepet', element: <BasketPage /> },
      { path: '/siparislerim', element: <OrdersPage /> },
      { path: '/siparis/:id', element: <OrderDetailPage /> },
      { path: '/siparis/:id/duzenle', element: <EditOrderPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export default function App() {
  return (
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>
  )
}
