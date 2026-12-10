import { createBrowserRouter, RouterProvider } from 'react-router'
import Layout from './components/Layout'
import ToastProvider from './context/ToastProvider'
import EditRecipePage from './pages/EditRecipePage'
import NewRecipePage from './pages/NewRecipePage'
import NotFoundPage from './pages/NotFoundPage'
import RecipeDetailPage from './pages/RecipeDetailPage'
import RecipesPage from './pages/RecipesPage'

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <RecipesPage /> },
      { path: '/tarif/yeni', element: <NewRecipePage /> },
      { path: '/tarif/:id', element: <RecipeDetailPage /> },
      { path: '/tarif/:id/duzenle', element: <EditRecipePage /> },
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
