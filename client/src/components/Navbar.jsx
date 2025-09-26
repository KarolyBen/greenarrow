// src/components/Navbar.jsx
import React, { useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { assets } from '../assets/assets'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'

const Navbar = () => {
  // UI állapot a mobil menü nyitásához
  const [open, setOpen] = React.useState(false)

  // Globális app-környezet
  const {
    user,
    setUser,
    setShowUserLogin,
    navigate,
    setSearchQuery,
    searchQuery,
    getCartCount,
    axios,
  } = useAppContext()

  // Kiléptetés (async, backend + UI állapot)
  const logout = async () => {
    try {
      const { data } = await axios.get('/api/user/logout')
      if (data.success) {
        toast.success(data.message)
        setUser(null)
        navigate('/')
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  // Ha a keresőmezőbe gépel, menjünk a /products oldalra
  useEffect(() => {
    if (searchQuery.length > 0) {
      navigate('/products')
    }
  }, [searchQuery, navigate])

  return (
    <nav
      className="relative flex items-center justify-between border-b border-gray-300 bg-white px-6 py-4 transition-all md:px-16 lg:px-24 xl:px-32"
      aria-label="Fő navigáció"
    >
      {/* Logó → Főoldal */}
      <NavLink to="/" onClick={() => setOpen(false)} aria-label="Ugrás a főoldalra">
        <img className="h-9" src={assets.logo} alt="GreenArrow logó" />
      </NavLink>

      {/* Asztali / tablet navigáció */}
      <div className="hidden items-center gap-8 sm:flex">
        <NavLink to="/">Főoldal</NavLink>
        <NavLink to="/products">Minden Termék</NavLink>
        <NavLink to="/">Kapcsolat</NavLink>

        {/* Kereső (csak lg+) */}
        <div className="hidden items-center gap-2 rounded-full border border-gray-300 px-3 text-sm lg:flex">
          <input
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent py-1.5 outline-none placeholder-gray-500"
            type="text"
            placeholder="Keresés"
            aria-label="Keresés a termékek között"
          />
          <img src={assets.search_icon} alt="" className="h-4 w-4" aria-hidden="true" />
        </div>

        {/* Kosár ikon + darabszám */}
        <button
          onClick={() => navigate('/cart')}
          className="relative cursor-pointer"
          aria-label="Ugrás a kosárhoz"
        >
          <img src={assets.nav_cart_icon} alt="" className="w-6 opacity-80" aria-hidden="true" />
          <span
            className="absolute -right-3 -top-2 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-primary text-xs text-white"
            aria-live="polite"
          >
            {getCartCount()}
          </span>
        </button>

        {/* Bejelentkezés / Profil menü */}
        {!user ? (
          <button
            onClick={() => setShowUserLogin(true)}
            className="cursor-pointer rounded-full bg-primary px-8 py-2 text-white transition hover:bg-primary-dull"
          >
            Belépés
          </button>
        ) : (
          <div className="group relative">
            <img src={assets.profile_icon} className="w-10" alt="Profil" />
            {/* Legördülő menü (hover) */}
            <ul className="absolute right-0 top-10 hidden w-30 rounded-md border border-gray-200 bg-white py-2.5 text-sm shadow group-hover:block z-40">
              <li
                onClick={() => navigate('my-orders')}
                className="cursor-pointer p-1.5 pl-3 hover:bg-primary/10"
              >
                Rendeléseim
              </li>
              <li onClick={logout} className="cursor-pointer p-1.5 pl-3 hover:bg-primary/10">
                Kijelentkezés
              </li>
            </ul>
          </div>
        )}
      </div>

      {/* Mobil: kosár + hamburger */}
      <div className="flex items-center gap-6 sm:hidden">
        <button
          onClick={() => navigate('/cart')}
          className="relative cursor-pointer"
          aria-label="Ugrás a kosárhoz"
        >
          <img src={assets.nav_cart_icon} alt="" className="w-6 opacity-80" aria-hidden="true" />
          <span className="absolute -right-3 -top-2 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-primary text-xs text-white">
            {getCartCount()}
          </span>
        </button>

        <button
          onClick={() => setOpen((v) => !v)}
          aria-label="Menü megnyitása/bezárása"
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          <img src={assets.menu_icon} alt="Menü" />
        </button>
      </div>

      {/* Mobilmenü (slide-down) */}
      {open && (
        <div
          id="mobile-menu"
          className="absolute left-0 top-[60px] flex w-full flex-col items-start gap-2 bg-white px-5 py-4 text-sm shadow-md md:hidden"
        >
          <NavLink to="/" onClick={() => setOpen(false)}>
            Főoldal
          </NavLink>
          <NavLink to="/products" onClick={() => setOpen(false)}>
            Minden Termék
          </NavLink>

          {user && (
            <NavLink to="/my-orders" onClick={() => setOpen(false)}>
              Rendeléseim
            </NavLink>
          )}

          <NavLink to="/" onClick={() => setOpen(false)}>
            Kapcsolat
          </NavLink>

          {!user ? (
            <button
              onClick={() => {
                setOpen(false)
                setShowUserLogin(true)
              }}
              className="mt-2 cursor-pointer rounded-full bg-primary px-6 py-2 text-sm text-white transition hover:bg-primary-dull"
            >
              Belépés
            </button>
          ) : (
            <button
              onClick={logout}
              className="mt-2 cursor-pointer rounded-full bg-primary px-6 py-2 text-sm text-white transition hover:bg-primary-dull"
            >
              Kijelentkezés
            </button>
          )}
        </div>
      )}
    </nav>
  )
}

export default Navbar
