// src/pages/seller/AddProduct.jsx
import React, { useState } from 'react'
import { assets, categories } from '../../assets/assets'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast'

const AddProduct = () => {
  // --- Űrlap állapotok ---
  const [files, setFiles] = useState([])         // max 4 kép (FormData-ba megy)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('') // több sorból listát csinálunk
  const [category, setCategory] = useState('')
  const [price, setPrice] = useState('')         // számnak küldjük a backendnek
  const [offerPrice, setOfferPrice] = useState('') // opcionális

  const { axios } = useAppContext()

  // --- Beküldés kezelő ---
  const onSubmitHandler = async (event) => {
    event.preventDefault()

    try {
      // 1) Alap validációk (frontend): név, kategória, ár
      const priceNum = Number(price)
      const offerNum = offerPrice !== '' ? Number(offerPrice) : null

      if (!name.trim()) return toast.error('Adj meg terméknevet!')
      if (!category) return toast.error('Válassz kategóriát!')
      if (!Number.isFinite(priceNum) || priceNum <= 0) {
        return toast.error('Az árnak pozitív számnak kell lennie.')
      }
      if (offerNum !== null) {
        if (!Number.isFinite(offerNum) || offerNum <= 0) {
          return toast.error('Az akciós árnak pozitív számnak kell lennie.')
        }
        if (offerNum >= priceNum) {
          return toast.error('Az akciós ár legyen kisebb, mint a normál ár.')
        }
      }

      // 2) Leírás sorokra szedése, üres sorok kidobása
      const descriptionList = description
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)

      // 3) Product payload – csak a szükséges mezők
      const productData = {
        name: name.trim(),
        description: descriptionList,
        category,
        price: priceNum,
        // csak akkor küldünk offerPrice-t, ha meg van adva
        ...(offerNum !== null ? { offerPrice: offerNum } : {}),
      }

      // 4) FormData felépítése (képek + JSON)
      const formData = new FormData()
      formData.append('productData', JSON.stringify(productData))

      // max 4 kép – kihagyjuk az undefined slotokat
      files.filter(Boolean).slice(0, 4).forEach((file) => {
        formData.append('images', file)
      })

      // 5) Küldés
      const { data } = await axios.post('/api/product/add', formData)

      if (data.success) {
        toast.success(data.message || 'Termék hozzáadva')
        // 6) Űrlap reset
        setName('')
        setDescription('')
        setCategory('')
        setPrice('')
        setOfferPrice('')
        setFiles([])
      } else {
        toast.error(data.message || 'Nem sikerült menteni.')
      }
    } catch (error) {
      toast.error(error.message || 'Váratlan hiba történt.')
    }
  }

  return (
    <div className="no-scrollbar flex-1 h-[95vh] overflow-y-scroll flex flex-col justify-between">
      <form onSubmit={onSubmitHandler} className="md:p-10 p-4 space-y-5 max-w-lg">
        {/* --- Képfeltöltés (max 4) --- */}
        <div>
          <p className="text-base font-medium">Termék képe</p>
          <div className="flex flex-wrap items-center gap-3 mt-2">
            {Array(4).fill('').map((_, index) => (
              <label key={index} htmlFor={`image${index}`} className="cursor-pointer">
                <input
                  id={`image${index}`}
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    setFiles((prev) => {
                      const next = [...prev]
                      next[index] = file
                      return next
                    })
                  }}
                />
                <img
                  className="max-w-24"
                  src={files[index] ? URL.createObjectURL(files[index]) : assets.upload_area}
                  alt="uploadArea"
                  width={100}
                  height={100}
                />
              </label>
            ))}
          </div>
        </div>

        {/* --- Név --- */}
        <div className="flex flex-col gap-1 max-w-md">
          <label htmlFor="product-name" className="text-base font-medium">Termék neve</label>
          <input
            id="product-name"
            type="text"
            placeholder="Ide írjon"
            className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        {/* --- Leírás --- */}
        <div className="flex flex-col gap-1 max-w-md">
          <label htmlFor="product-description" className="text-base font-medium">Termék leírása</label>
          <textarea
            id="product-description"
            rows={4}
            placeholder="Minden sor egy pont a leírás listájában"
            className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40 resize-none"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {/* --- Kategória --- */}
        <div className="w-full flex flex-col gap-1">
          <label htmlFor="category" className="text-base font-medium">Kategória</label>
          <select
            id="category"
            className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          >
            <option value="">Válassza ki a kategóriát</option>
            {categories.map((item, index) => (
              <option key={index} value={item.path}>{item.path}</option>
            ))}
          </select>
        </div>

        {/* --- Árak --- */}
        <div className="flex items-center gap-5 flex-wrap">
          <div className="flex-1 flex flex-col gap-1 w-32">
            <label htmlFor="product-price" className="text-base font-medium">Termék ára</label>
            <input
              id="product-price"
              type="number"
              placeholder="0"
              min="0"
              step="1"
              className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </div>

          <div className="flex-1 flex flex-col gap-1 w-32">
            <label htmlFor="offer-price" className="text-base font-medium">Akciós ár</label>
            <input
              id="offer-price"
              type="number"
              placeholder="(opcionális)"
              min="0"
              step="1"
              className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
              value={offerPrice}
              onChange={(e) => setOfferPrice(e.target.value)}
            />
            <span className="text-xs text-gray-500">
              Csak akkor add meg, ha tényleg olcsóbb a normál árnál.
            </span>
          </div>
        </div>

        <button className="px-8 py-2.5 bg-primary text-white font-medium rounded cursor-pointer">
          Hozzáad
        </button>
      </form>
    </div>
  )
}

export default AddProduct
