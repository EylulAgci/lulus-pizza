import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import RecipeForm from '../components/RecipeForm'
import { useToast } from '../context/toastContext'
import { getRecipe, updateRecipe } from '../services/recipeStorage'
import NotFoundPage from './NotFoundPage'

export default function EditRecipePage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [recipe] = useState(() => getRecipe(id))

  if (!recipe) return <NotFoundPage message="Düzenlemek istediğin tarif bulunamadı." />

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header>
        <h1 className="text-4xl font-bold">Tarifi düzenle</h1>
        <p className="mt-2 text-muted">{recipe.title}</p>
      </header>
      <RecipeForm
        initial={recipe}
        submitLabel="Değişiklikleri kaydet"
        onCancel={() => navigate(`/tarif/${recipe.id}`)}
        onSubmit={(input) => {
          updateRecipe(recipe.id, input)
          showToast('Tarif güncellendi')
          navigate(`/tarif/${recipe.id}`, { replace: true })
        }}
      />
    </div>
  )
}
