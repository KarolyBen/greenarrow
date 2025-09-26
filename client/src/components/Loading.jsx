// client/src/components/Loading.jsx
import React, { useEffect } from 'react'
import { useAppContext } from '../context/AppContext'
import { useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'

const Loading = () => {
  const { navigate, axios, setCartItems } = useAppContext()

  // A Stripe visszairányítás URL-jéből olvassuk ki a query paramétereket
  const { search } = useLocation()
  const query = new URLSearchParams(search)

  // Visszairányítási cél: /loader?next=my-orders → "my-orders"
  // Ha nincs megadva, alapértelmezés: "my-orders"
  const nextUrl = query.get('next') || 'my-orders'

  // Stripe Checkout által küldött session azonosító
  const sessionId = query.get('session_id')

  useEffect(() => {
    const run = async () => {
      try {
        // Csak akkor próbálunk megerősíteni, ha érkezett session_id
        if (sessionId) {
          // Backend: GET /api/order/stripe/confirm?session_id=...
          // A szerver itt validálja a fizetést a Stripe felé,
          // és szükség esetén frissíti az Order-t (isPaid=true) + üríti a kosarat.
          const { data } = await axios.get('/api/order/stripe/confirm', {
            params: { session_id: sessionId },
          })

          if (data.success) {
            // Frontenden is ürítjük a kosarat, hogy a UI azonnal szinkronban legyen
            setCartItems({})
            toast.success('Fizetés megerősítve')
          } else {
            toast.error(data.message || 'A fizetés nem lett megerősítve')
          }
        }
      } catch (e) {
        // Hálózati / szerver hiba
        toast.error(e.message)
      } finally {
        // Mindenképp továbblépünk a kívánt oldalra (pl. rendeléseim)
        navigate(`/${nextUrl}`)
      }
    }

    run()
  }, [sessionId, nextUrl, axios, navigate, setCartItems])

  // Egyszerű “spinner” amíg a megerősítés fut
  return (
    <div className='flex justify-center items-center h-screen'>
      <div className='animate-spin rounded-full h-24 w-24 border-4 border-gray-300 border-t-primary'></div>
    </div>
  )
}

export default Loading
