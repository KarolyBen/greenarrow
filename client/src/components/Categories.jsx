import React from 'react'
import { categories } from '../assets/assets'
import { useAppContext } from '../context/AppContext'

const Categories = () => {
  // Csak a navigate kell a contextből
  const { navigate } = useAppContext()

  // Kisegítő: path-ból biztonságos URL-szegmens (ékezet/space esetekre is)
  const toSlug = (s = '') => encodeURIComponent(s.toLowerCase())

  return (
    <div className='mt-16'>
      {/* Szekció cím */}
      <p className='text-2xl md:text-3xl font-medium'>Kategóriák</p>

      {/* Rács: mobilon 2, majd 3/5/6/7 oszlop – gap a légies elrendezéshez */}
      <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 mt-6 gap-6'>
        {categories.map((cat) => (
          <button
            key={cat.path || cat.text}                       // stabil kulcs
            type="button"
            className='group cursor-pointer py-5 px-3 gap-2 rounded-lg flex flex-col justify-center items-center focus:outline-none focus:ring-2 focus:ring-primary/40'
            style={{ backgroundColor: cat.bgColor }}         // kis kártya saját háttérrel
            onClick={() => {
              navigate(`/products/${toSlug(cat.path || cat.text)}`)
              scrollTo(0, 0)
            }}
            aria-label={`Kategória: ${cat.text}`}
          >
            {/* Kép: finom hover-zoom, max szélesség fix, hogy ne ugorjon szét a rács */}
            <img
              src={cat.image}
              alt={cat.text}
              className='group-hover:scale-105 transition-transform duration-200 max-w-28'
            />
            {/* Címke */}
            <p className='text-sm font-medium'>{cat.text}</p>
          </button>
        ))}
      </div>
    </div>
  )
}

export default Categories
