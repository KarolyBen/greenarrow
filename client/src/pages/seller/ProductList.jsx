// src/pages/seller/ProductList.jsx
import React from 'react'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast'
import { formatHUF } from '../../lib/money'
import { assets } from '../../assets/assets'

const ProductList = () => {
  // Context: termékek, axios kliens, és a frissítő függvény
  const { products, axios, fetchProducts } = useAppContext()

  // Raktárkészlet kapcsolása (optimista: azonnal frissítjük a listát a backend válasz után)
  const toggleStock = async (id, inStock) => {
    try {
      const { data } = await axios.post('/api/product/stock', { id, inStock })
      if (data.success) {
        fetchProducts()          // visszatöltjük a listát, hogy a változás biztosan látszódjon
        toast.success(data.message)
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  return (
    <div className="no-scrollbar flex-1 h-[95vh] overflow-y-auto">
      <div className="w-full p-4 md:p-6 lg:p-10">
        <h2 className="pb-4 text-lg font-medium">Minden termék</h2>

        {/* ===== DESKTOP: táblázat (≥ xl) =====
            - overflow-x-auto + min-w: nagy felbontáson táblázat; ha nem fér ki, lehet vízszintesen görgetni
        */}
        <div className="hidden xl:block w-full overflow-x-auto">
          {/* -mx-2/px-2: szélig érő horizontális scroll tableten is kényelmes */}
          <div className="-mx-2 px-2 lg:mx-0 lg:px-0">
            <table className="w-full min-w-[1100px] table-fixed">
              {/* Fix arányú oszlopok: így nem csúszik szét a név/kategória/ár/kapcsoló */}
              <colgroup>
                <col className="w-[52%]" />
                <col className="w-[18%]" />
                <col className="w-[20%]" />
                <col className="w-[10%]" />
              </colgroup>

              <thead className="text-gray-900 text-sm text-left">
                <tr>
                  <th className="px-4 py-3 font-semibold">Termék</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Kategória</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Eladási ár</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Raktáron</th>
                </tr>
              </thead>

              <tbody className="text-sm text-gray-600">
                {products.map((product) => {
                  // Kép fallback: tömb első eleme / string / placeholder
                  const img0 = Array.isArray(product.image)
                    ? (product.image[0] || assets.upload_area)
                    : (product.image || assets.upload_area)

                  // Megjelenített egységár: akciós ár ha adott; külön jelezzük az eredetit áthúzva
                  const unit = Number(product?.offerPrice ?? product?.price ?? 0)
                  const hasSale =
                    product?.offerPrice != null &&
                    product?.price != null &&
                    Number(product.offerPrice) !== Number(product.price)

                  return (
                    <tr key={product._id} className="border-t border-gray-200 align-middle">
                      {/* Termék (kép + név) – a név truncate, hogy ne törje szét a sort */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="border border-gray-300 rounded p-2 shrink-0">
                            <img
                              src={img0}
                              alt={product.name}
                              className="w-16 h-16 object-cover"
                              loading="lazy"
                            />
                          </div>
                          <span className="truncate">{product.name}</span>
                        </div>
                      </td>

                      {/* Kategória – whitespace-nowrap: ne tördelje szét több sorba */}
                      <td className="px-4 py-3 whitespace-nowrap">
                        {product.category}
                      </td>

                      {/* Eladási ár – akció esetén az eredeti ár áthúzva */}
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="font-medium text-gray-900">
                          {formatHUF(unit)}
                        </span>
                        {hasSale && (
                          <span className="ml-2 text-gray-400 line-through">
                            {formatHUF(Number(product.price || 0))}
                          </span>
                        )}
                      </td>

                      {/* Raktárkészlet kapcsoló – aria-label a hozzáférhetőségért */}
                      <td className="px-4 py-3">
                        <label className="relative inline-flex items-center cursor-pointer select-none">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={!!product.inStock}
                            onChange={() => toggleStock(product._id, !product.inStock)}
                            aria-label="Raktárkészlet kapcsoló"
                          />
                          <div className="w-12 h-7 bg-slate-300 rounded-full peer-checked:bg-blue-600 transition-colors duration-200"></div>
                          <span className="dot absolute left-1 top-1 w-5 h-5 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-5"></span>
                        </label>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* ===== MOBIL + TABLET: kártyás lista (< xl) =====
            - Egyszerű, áttekinthető kártya elrendezés
        */}
        <div className="xl:hidden space-y-3">
          {products.map((p) => {
            const img0 = Array.isArray(p.image)
              ? (p.image[0] || assets.upload_area)
              : (p.image || assets.upload_area)
            const unit = Number(p?.offerPrice ?? p?.price ?? 0)
            const hasSale =
              p?.offerPrice != null &&
              p?.price != null &&
              Number(p.offerPrice) !== Number(p.price)

            return (
              <div
                key={p._id}
                className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white p-3"
              >
                {/* Bal: kép + cím + kategória */}
                <div className="flex items-center gap-3 min-w-0">
                  <img src={img0} alt={p.name} className="w-14 h-14 rounded object-cover" />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{p.name}</p>
                    <p className="text-xs text-gray-500">{p.category}</p>
                  </div>
                </div>

                {/* Jobb: ár + készlet kapcsoló */}
                <div className="flex flex-col items-end gap-2">
                  <div className="text-right">
                    <span className="font-medium text-gray-900">{formatHUF(unit)}</span>
                    {hasSale && (
                      <span className="ml-2 text-gray-400 line-through text-xs">
                        {formatHUF(Number(p.price || 0))}
                      </span>
                    )}
                  </div>

                  <label className="relative inline-flex items-center cursor-pointer select-none">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={!!p.inStock}
                      onChange={() => toggleStock(p._id, !p.inStock)}
                      aria-label="Raktárkészlet kapcsoló"
                    />
                    <div className="w-12 h-7 bg-slate-300 rounded-full peer-checked:bg-blue-600 transition-colors duration-200"></div>
                    <span className="dot absolute left-1 top-1 w-5 h-5 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-5"></span>
                  </label>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default ProductList
