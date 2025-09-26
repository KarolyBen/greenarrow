import React, { useEffect, useState } from 'react'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast';

const SellerLogin = () => {
  // App-szintű erőforrások a contextből:
  // - isSeller: be van-e jelentkezve az eladó
  // - setIsSeller: bejelentkezett állapot beállítása
  // - navigate: kliens oldali navigáció
  // - axios: központi HTTP kliens (token/URL már konfigurált)
  const { isSeller, setIsSeller, navigate, axios } = useAppContext()

  // Lokális űrlap állapot
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  // Bejelentkezés elküldése
  const onSubmitHandler = async (event) => {
    event.preventDefault() // ne töltse újra az oldalt

    try {
      // POST az eladói bejelentkezés végpontra
      const { data } = await axios.post('/api/seller/login', { email, password })

      if (data.success) {
        // Siker: állapot beállítása és átirányítás az eladói felületre
        setIsSeller(true)
        navigate('/seller')
      } else {
        // API szerint sikertelen: üzenet megjelenítése
        toast.error(data.message)
      }
    } catch (error) {
      // Hálózati/egyéb hiba
      toast.error(error.message)
    }
  }

  // Ha már be van jelentkezve (visszatéréskor/refresh után),
  // akkor ne látszódjon a login, irány a /seller
  useEffect(() => {
    if (isSeller) {
      navigate("/seller")
    }
    // Megjegyzés: navigate stabil a react-router-ben, de ha
    // lint jelezné, felvehető a deps listába: [isSeller, navigate]
  }, [isSeller])

  // Csak akkor rendereljük a formot, ha NINCS bejelentkezve
  return !isSeller && (
    <form onSubmit={onSubmitHandler} className='min-h-screen flex items-center text-sm text-gray-600'>
      {/* Kártya: kompakt, fókuszban az űrlap */}
      <div className='flex flex-col gap-5 m-auto items-start p-8 py-12 min-w-80 sm:min-w-88 rounded-lg shadow-xl border border-gray-200'>
        <p className='text-2xl font-medium m-auto'>
          <span className="text-primary">Eladói</span> Belépés
        </p>

        {/* Email mező */}
        <div className="w-full">
          <p>Email</p>
          <input
            onChange={(e) => setEmail(e.target.value)}
            value={email}
            type="email"
            placeholder="email cím"
            className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary"
            required
            autoComplete="username"
          />
        </div>

        {/* Jelszó mező */}
        <div className="w-full">
          <p>Jelszó</p>
          <input
            onChange={(e) => setPassword(e.target.value)}
            value={password}
            type="password"
            placeholder="jelszó"
            className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary"
            required
            autoComplete="current-password"
          />
        </div>

        {/* Küldés gomb */}
        <button className="bg-primary text-white w-full py-2 rounded-md cursor-pointer">
          Belépés
        </button>
      </div>
    </form>
  )
}

export default SellerLogin
