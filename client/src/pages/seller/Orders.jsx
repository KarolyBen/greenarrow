// src/pages/seller/Orders.jsx
import React, { useEffect, useState } from 'react'
import { useAppContext } from '../../context/AppContext'
import { assets } from '../../assets/assets'
import toast from 'react-hot-toast'
import { formatHUF } from '../../lib/money'

// Backend → UI címkék a fizetési módhoz
const PAYMENT_LABELS = {
  COD: 'Utánvét',
  Online: 'Online fizetés',
}

const Orders = () => {
  const { axios } = useAppContext()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)    // UX: állapot
  const [error, setError] = useState(null)         // UX: hibaüzenet

  // Rendelések lekérése seller nézethez
  const fetchOrders = async () => {
    try {
      setLoading(true)
      setError(null)
      const { data } = await axios.get('/api/order/seller')
      if (data.success && Array.isArray(data.orders)) {
        setOrders(data.orders)
      } else {
        setOrders([])
        const msg = data.message || 'Nem sikerült betölteni a rendeléseket.'
        setError(msg)
        toast.error(msg)
      }
    } catch (err) {
      setOrders([])
      setError(err.message)
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Komponens betöltésekor lekérjük
  useEffect(() => {
    fetchOrders()
  }, [])

  return (
    <div className="no-scrollbar flex-1 h-[95vh] overflow-y-scroll">
      <div className="md:p-10 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">Rendelések</h2>
          {/* Manuális frissítés gomb (hasznos fulfillment közben) */}
          <button
            onClick={fetchOrders}
            disabled={loading}
            className="px-3 py-1.5 text-sm rounded border border-gray-300 hover:bg-gray-50 disabled:opacity-60"
          >
            {loading ? 'Frissítés…' : 'Frissítés'}
          </button>
        </div>

        {/* Állapot-visszajelzések */}
        {loading && <p className="text-gray-500">Betöltés…</p>}
        {error && !loading && (
          <p className="text-red-600">{error}</p>
        )}
        {!loading && !error && orders.length === 0 && (
          <p className="text-gray-500">Jelenleg nincs megjeleníthető rendelés.</p>
        )}

        {/* Rendelés kártyák */}
        {orders.map((order, index) => {
          const key = order?._id || index
          const addr = order?.address || {}
          const amount = Number(order?.amount) || 0
          const payLabel = PAYMENT_LABELS[order?.paymentType] || order?.paymentType || '-'
          const dateStr = order?.createdAt
            ? new Date(order.createdAt).toLocaleDateString('hu-HU')
            : '-'

          return (
            <div
              key={key}
              className="flex flex-col md:items-center md:flex-row gap-5 justify-between p-5 max-w-4xl rounded-md border border-gray-300 bg-white"
            >
              {/* Bal oldal: vizuális jel + tételek listája (név × mennyiség) */}
              <div className="flex gap-5 max-w-80">
                <img
                  className="w-12 h-12 object-contain"
                  src={assets.delivery_truck_icon /* vagy assets.box_icon */}
                  alt="order"
                />
                <div className="space-y-0.5">
                  {(order?.items || []).map((item, i) => (
                    <div key={item?._id || i} className="flex flex-col">
                      <p className="font-medium">
                        {item?.product?.name || 'Ismeretlen termék'}{' '}
                        <span className="text-primary">× {item?.quantity ?? 1}</span>
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Közép: címzett és címadatok; tördelés megelőzése whitespace-el */}
              <div className="text-sm md:text-base text-black/60">
                <p className="text-black/80">
                  {(addr.firstName || '')} {(addr.lastName || '')}
                </p>
                <p className="whitespace-pre-line">
                  {addr.street || '-'}, {addr.city || '-'}
                </p>
                <p className="whitespace-pre-line">
                  {(addr.state || '-')}, {(addr.zipcode || '-')}, {(addr.country || '-')}
                </p>
                <p>{addr.phone || ''}</p>
              </div>

              {/* Összeg (bruttó/összes) */}
              <p className="font-medium text-lg my-auto">{formatHUF(amount)}</p>

              {/* Jobb oldal: meta-információk */}
              <div className="flex flex-col text-sm md:text-base text-black/60 min-w-[200px]">
                <p>Fizetési mód: {payLabel}</p>
                <p>Dátum: {dateStr}</p>
                <p>Fizetés: {order?.isPaid ? 'Fizetve' : 'Függőben'}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default Orders
