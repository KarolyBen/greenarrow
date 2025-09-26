// src/pages/AllProducts.jsx
import React, { useEffect, useState } from 'react'
import { useAppContext } from '../context/AppContext'
import ProductCard from '../components/ProductCard'
import toast from 'react-hot-toast'
import { formatHUF } from '../lib/money'

const AllProducts = () => {
  // App-szintű adatok/függvények
  const { products, searchQuery, axios, navigate } = useAppContext()

  // Lista a keresési szűrés eredményének
  const [filteredProducts, setFilteredProducts] = useState([])

  // ——— AI ajánló állapotok ———
  const [aiQuery, setAiQuery] = useState('')      // felhasználói prompt
  const [aiLoading, setAiLoading] = useState(false)
  const [aiPick, setAiPick] = useState(null)      // ajánlott termék + reason

  // Keresőmező figyelése és szűrés lokálisan; ha nincs query → minden termék
  useEffect(() => {
    if (searchQuery?.length > 0) {
      const q = searchQuery.toLowerCase()
      setFilteredProducts(
        products.filter(p => (p.name || '').toLowerCase().includes(q))
      )
    } else {
      setFilteredProducts(products)
    }
  }, [products, searchQuery])

  // AI ajánlás bekérése a backendtől (/api/ai/recommend)
  const askAI = async () => {
    try {
      setAiLoading(true)
      setAiPick(null) // előző ajánlás törlése
      const { data } = await axios.post('/api/ai/recommend', {
        message: aiQuery || 'Ajánlj egy népszerű íjász terméket!',
        filters: {} // itt lehetne később kategória/ár stb.
      })

      if (data?.success && data?.recommended) {
        setAiPick({ ...data.recommended, reason: data.reason || '' })
        toast.success('Ajánlás kész')
      } else {
        toast.error(data?.message || 'Nem sikerült ajánlani.')
      }
    } catch (e) {
      toast.error(e.message)
    } finally {
      setAiLoading(false)
    }
  }

  return (
    <div className='mt-16 flex flex-col'>
      {/* Fejléc + díszcsík */}
      <div className='flex flex-col items-end w-max'>
        <p className='text-2xl font-medium uppercase'>Minden termék</p>
        <div className='w-16 h-0.5 bg-primary rounded-full'></div>
      </div>

      {/* AI ajánló sáv – a cím alatt */}
      <div className="mt-4 flex flex-col gap-2 md:flex-row md:items-end md:gap-3">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700">
            Kérd az AI ajánlását
          </label>
          <input
            value={aiQuery}
            onChange={(e) => setAiQuery(e.target.value)}
            placeholder="Pl.: kezdő reflex íj 60 000 Ft alatt"
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-primary"
          />
        </div>
        <button
          onClick={askAI}
          disabled={aiLoading}
          className="rounded-lg px-4 py-2 bg-primary text-white hover:bg-primary-dull disabled:opacity-50"
        >
          {aiLoading ? 'Ajánlás...' : 'AI ajánl'}
        </button>
      </div>

      {/* Ajánlott termék kártya (ha van) */}
      {aiPick && (
        <div className="mt-4 p-3 rounded-xl border border-primary/30 bg-primary/5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {/* első kép vagy üres placeholder */}
              {(() => {
                const img = Array.isArray(aiPick.image) ? aiPick.image[0] : aiPick.image
                return img
                  ? <img src={img} alt={aiPick.name} className="w-16 h-16 object-cover rounded-lg" />
                  : <div className="w-16 h-16 rounded-lg bg-gray-200" />
              })()}
              <div>
                <p className="font-medium">{aiPick.name}</p>
                <p className="text-sm text-gray-600">
                  {formatHUF(aiPick?.offerPrice ?? aiPick?.price ?? 0)} • {aiPick?.category}
                </p>
                {!!aiPick?.reason && (
                  <p className="text-xs text-gray-500 mt-1">{aiPick.reason}</p>
                )}
              </div>
            </div>

            {/* Részletek gomb → termékoldal */}
            <button
              className="px-3 py-2 rounded-lg border border-primary text-primary hover:bg-primary/10"
              onClick={() =>
                navigate(
                  `/products/${encodeURIComponent((aiPick?.category || '').toLowerCase())}/${aiPick?._id}`
                )
              }
            >
              Megnézem
            </button>
          </div>
        </div>
      )}

      {/* Termék rács – csak készleten lévők, egységes kártya komponens */}
      <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-6 lg:grid-cols-5 mt-6'>
        {filteredProducts
          .filter((product) => product?.inStock)
          .map((product) => (
            <ProductCard key={product?._id || product?.name} product={product} />
          ))}
      </div>
    </div>
  )
}

export default AllProducts
