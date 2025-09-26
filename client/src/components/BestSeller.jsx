import React from 'react'
import ProductCard from './ProductCard'
import { useAppContext } from '../context/AppContext';

const BestSeller = () => {
  // App-szintű állapot: a teljes terméklista innen jön.
  // (A context gondoskodik a betöltésről/gyorsítótárról.)
  const { products } = useAppContext();

  const picks = products
    .filter(p => p.inStock) // csak a raktáron lévő termékek
    .slice(0, 4);           // első 4 darab

  return (
    <div className='mt-16'>
      {/* Szekció cím */}
      <p className='text-2xl md:text-3xl font-medium'>Legkelendőbbek</p>

      {/* Rács: reszponzív oszlopszámok */}
      <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6 mt-6'>
        {picks.map(product => (
          <ProductCard key={product._id || product.name} product={product} />
        ))}
      </div>
    </div>
  )
}

export default BestSeller
