// src/pages/ProductCategory.jsx
import React from 'react'
import { useAppContext } from '../context/AppContext'
import { useParams } from 'react-router-dom'
import { categories } from '../assets/assets'
import ProductCard from '../components/ProductCard'

// Biztosan működő ékezet-eltávolítás (NFD + Unicode diakritikus tartomány)
const stripDiacritics = (s = '') =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')

const norm = (s = '') => stripDiacritics(String(s)).toLowerCase()

const ProductCategory = () => {
  const { products } = useAppContext()
  const { category } = useParams()

  // Slug az URL-ből (pl. "Vesszők" → "vesszok")
  const rawParam = category ? decodeURIComponent(category) : ''
  const slug = norm(rawParam)

  // Megjelenítendő fejléc a categories meta alapján
  const catMeta = categories.find(c => norm(c.path) === slug)
  const headingText = (catMeta?.text || rawParam || '').toUpperCase()

  // Csak pontos (normált) kategória-egyezés
  const filteredProducts = Array.isArray(products)
    ? products.filter(p => norm(p?.category) === slug)
    : []

  return (
    <div className='mt-16'>
      <div className='flex flex-col items-end w-max'>
        <p className='text-2xl font-medium'>{headingText}</p>
        <div className='w-16 h-0.5 bg-primary rounded-full'></div>
      </div>

      {filteredProducts.length > 0 ? (
        <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-6 mt-6'>
          {filteredProducts.map((p) => (
            <ProductCard key={p?._id || p?.name} product={p} />
          ))}
        </div>
      ) : (
        <div className='flex items-center justify-center h-[60vh]'>
          <p className='text-2xl font-medium text-primary'>
            Nem található termék ebben a kategóriában.
          </p>
        </div>
      )}
    </div>
  )
}

export default ProductCategory
