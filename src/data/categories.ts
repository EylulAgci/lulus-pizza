import type { Difficulty, RecipeCategory } from '../interfaces/recipe'

export interface CategoryInfo {
  label: string
  /** Kapak ve etiket renkleri (Tailwind sınıfları). */
  cover: string
  badge: string
}

export const CATEGORIES: Record<RecipeCategory, CategoryInfo> = {
  pizza: { label: 'Pizza', cover: 'from-orange-200 to-red-300', badge: 'bg-red-100 text-red-800' },
  hamburger: { label: 'Hamburger', cover: 'from-amber-200 to-orange-300', badge: 'bg-amber-100 text-amber-800' },
  makarna: { label: 'Makarna', cover: 'from-yellow-100 to-amber-200', badge: 'bg-yellow-100 text-yellow-800' },
  salata: { label: 'Salata', cover: 'from-lime-100 to-green-300', badge: 'bg-green-100 text-green-800' },
  corba: { label: 'Çorba', cover: 'from-orange-100 to-orange-300', badge: 'bg-orange-100 text-orange-800' },
  tatli: { label: 'Tatlı', cover: 'from-pink-100 to-rose-300', badge: 'bg-rose-100 text-rose-800' },
  diger: { label: 'Diğer', cover: 'from-stone-100 to-stone-300', badge: 'bg-stone-200 text-stone-700' },
}

export const CATEGORY_KEYS = Object.keys(CATEGORIES) as RecipeCategory[]

export const DIFFICULTIES: Record<Difficulty, string> = {
  kolay: 'Kolay',
  orta: 'Orta',
  zor: 'Zor',
}

export const UNITS = ['g', 'kg', 'ml', 'litre', 'adet', 'su bardağı', 'çay bardağı', 'yemek kaşığı', 'tatlı kaşığı', 'çay kaşığı', 'tutam', 'diş', 'dilim', 'yaprak', 'demet', 'paket']
