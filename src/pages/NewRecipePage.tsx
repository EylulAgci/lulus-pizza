import { Link, useNavigate } from 'react-router'
import RecipeForm from '../components/RecipeForm'
import { useToast } from '../context/toastContext'
import { createRecipe } from '../services/recipeStorage'

export default function NewRecipePage() {
  const navigate = useNavigate()
  const { showToast } = useToast()

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header>
        <h1 className="text-4xl font-bold">Yeni tarif</h1>
        <p className="mt-2 text-muted">Tarifin bilgilerini, malzemelerini ve adımlarını yaz.</p>
        <p className="mt-3 rounded-2xl bg-tomato/10 px-4 py-3 text-sm">
          Pizza mı yapıyorsun?{' '}
          <Link to="/atolye/pizza" className="font-semibold text-tomato underline underline-offset-4">
            Atölyede adım adım hazırla
          </Link>
          , tarifin kendiliğinden yazılsın.
        </p>
      </header>
      <RecipeForm
        submitLabel="Tarifi kaydet"
        onCancel={() => navigate(-1)}
        onSubmit={(input) => {
          const recipe = createRecipe(input)
          showToast('Tarif eklendi')
          navigate(`/tarif/${recipe.id}`, { replace: true })
        }}
      />
    </div>
  )
}
