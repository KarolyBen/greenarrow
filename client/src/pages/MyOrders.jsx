// src/pages/MyOrders.jsx
import React, { useEffect, useState } from 'react'
import { useAppContext } from '../context/AppContext'
import { formatHUF } from '../lib/money'

// — UI feliratok —
const STATUS_LABELS = {
  'Order Placed': 'Megrendelés rögzítve',
  'Packed': 'Csomagolás alatt',
  'Shipped': 'Feladva',
  'Out for Delivery': 'Kézbesítés alatt',
  'Delivered': 'Kézbesítve',
  'Cancelled': 'Törölve',
}

const PAYMENT_LABELS = {
  COD: 'Utánvét',
  Online: 'Online fizetés',
}

const MyOrders = () => {
  const [myOrders, setMyOrders] = useState([])
  const { axios, user } = useAppContext()

  // Saját rendelések lekérése
  const fetchMyOrders = async () => {
    try {
      const { data } = await axios.get('/api/order/user')
      if (data.success && Array.isArray(data.orders)) {
        setMyOrders(data.orders)
      } else {
        setMyOrders([])
      }
    } catch (error) {
      console.log(error)
      setMyOrders([])
    }
  }

  // Bejelentkezett user esetén töltünk
  useEffect(() => {
    if (user) fetchMyOrders()
  }, [user])

  return (
    <div className='mt-16 pb-16'>
      {/* Fejléc */}
      <div className='flex flex-col items-end w-max mb-8'>
        <p className='text-2xl font-medium uppercase'>Rendeléseim</p>
        <div className='w-16 h-0.5 bg-primary rounded-full'></div>
      </div>

      {/* Rendeléskártyák */}
      {myOrders?.map((order) => {
        // UI-barát szövegek a nyers értékekből
        const payText = PAYMENT_LABELS[order?.paymentType] || order?.paymentType || '-'
        const statusText = STATUS_LABELS[order?.status] || order?.status || '-'

        return (
          <div key={order._id} className='border border-gray-300 rounded-lg mb-10 p-4 py-5 max-w-4xl'>
            {/* Rendelés fej — azonosító, fizetés, végösszeg */}
            <p className='flex justify-between md:items-center text-gray-400 md:font-medium max-md:flex-col'>
              <span>RendelésId: {order._id}</span>
              <span>Fizetési mód: {payText}</span>
              <span>Végösszeg: {formatHUF(order.amount)}</span>
            </p>

            {/* Tételsorok */}
            {(order.items || []).map((item, index) => {
              const p = item?.product || {}
              const qty = item?.quantity || 1
              const unit = (p?.offerPrice ?? p?.price ?? 0)
              const lineTotal = unit * qty
              const img0 = Array.isArray(p?.image) ? (p.image[0] || '') : (p?.image || '')

              return (
                <div
                  key={item?._id || index}
                  className={`relative bg-white text-gray-500/70 ${
                    (order.items?.length || 0) !== index + 1 && 'border-b'
                  } border-gray-300 flex flex-col md:flex-row md:items-center justify-between p-4 py-5 md:gap-16 w-full max-w-4xl`}
                >
                  {/* Termék kép + meta */}
                  <div className='flex items-center mb-4 md:mb-0'>
                    <div className='bg-primary/10 p-4 rounded-lg'>
                      <img src={img0} alt={p?.name || 'termék'} className='w-16 h-16 object-cover' />
                    </div>
                    <div className='ml-4'>
                      <h2 className='text-xl font-medium text-gray-800'>{p?.name || 'Ismeretlen termék'}</h2>
                      <p>Kategória: {p?.category || '-'}</p>
                    </div>
                  </div>

                  {/* Állapot, mennyiség, dátum */}
                  <div className='flex flex-col justify-center md:ml-8 mb-4 md:mb-0'>
                    <p>Mennyiség: {qty}</p>
                    <p>Állapot: {statusText}</p>
                    <p>Dátum: {order?.createdAt ? new Date(order.createdAt).toLocaleDateString('hu-HU') : '-'}</p>
                  </div>

                  {/* Sorösszeg */}
                  <p className='text-primary text-lg font-medium'>
                    Összeg: {formatHUF(lineTotal)}
                  </p>
                </div>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}

export default MyOrders
