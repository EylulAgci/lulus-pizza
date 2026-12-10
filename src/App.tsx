import { createBrowserRouter, RouterProvider } from 'react-router'
import Layout from './components/Layout'
import ToastProvider from './context/ToastProvider'
import EditRecipePage from './pages/EditRecipePage'
import NewRecipePage from './pages/NewRecipePage'
import NotFoundPage from './pages/NotFoundPage'
import PizzaWorkshopPage from './pages/PizzaWorkshopPage'
import RecipeDetailPage from './pages/RecipeDetailPage'
import RecipesPage from './pages/RecipesPage'
import WorkshopPage from './pages/WorkshopPage'

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <RecipesPage /> },
      { path: '/atolye', element: <WorkshopPage /> },
      { path: '/atolye/pizza', element: <PizzaWorkshopPage /> },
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
