// src/components/Login.jsx
import React from 'react'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'

const Login = () => {
  // Kontextus: navigáció, axios kliens, globális user állapot és a modal zárása
  const { setShowUserLogin, setUser, axios, navigate } = useAppContext()

  // Űrlap módja: 'login' vagy 'register'
  const [mode, setMode] = React.useState('login')
  // Mezők
  const [name, setName] = React.useState('')
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  // Adatkezelési hozzájárulás (csak regisztrációnál kötelező)
  const [acceptPrivacy, setAcceptPrivacy] = React.useState(false)

  // Küldéskezelő: login vagy register végpontot hív a 'mode' alapján
  const onSubmitHandler = async (e) => {
    e.preventDefault()
    try {
      // Regisztrációnál az adatkezelési tájékoztató elfogadása kötelező
      if (mode === 'register' && !acceptPrivacy) {
        toast.error('A regisztrációhoz el kell fogadnod az Adatkezelési tájékoztatót.')
        return
      }

      // Backend: /api/user/login vagy /api/user/register
      const { data } = await axios.post(`/api/user/${mode}`, {
        name,
        email,
        password,
      })

      if (data.success) {
        // Siker: beállítjuk a globális user-t, zárjuk a modált és megyünk a főoldalra
        setUser(data.user)
        setShowUserLogin(false)
        navigate('/')
      } else {
        toast.error(data.message)
      }
    } catch (err) {
      toast.error(err.message || 'Hiba történt.')
    }
  }

  return (
    // Háttér overlay – kattintásra zárja a modált
    <div
      onClick={() => setShowUserLogin(false)}
      className="fixed inset-0 z-30 flex items-center bg-black/50 text-sm text-gray-600"
    >
      {/* A modál maga: kattintás megállítása, hogy ne zárjon */}
      <form
        onSubmit={onSubmitHandler}
        onClick={(e) => e.stopPropagation()}
        className="m-auto flex w-80 sm:w-[352px] flex-col gap-4 rounded-lg border border-gray-200 bg-white p-8 py-12 shadow-xl"
      >
        {/* Címsor a módtól függően */}
        <p className="m-auto text-2xl font-medium">
          <span className="text-primary">Fiók</span> {mode === 'register' ? 'Regisztráció' : 'Belépés'}
        </p>

        {/* Név mező csak regisztrációnál */}
        {mode === 'register' && (
          <div className="w-full">
            <p>Név</p>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ide írj"
              className="mt-1 w-full rounded border border-gray-200 p-2 outline-primary"
              type="text"
              required
            />
          </div>
        )}

        {/* Email */}
        <div className="w-full">
          <p>Email</p>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ide írj"
            className="mt-1 w-full rounded border border-gray-200 p-2 outline-primary"
            type="email"
            required
          />
        </div>

        {/* Jelszó */}
        <div className="w-full">
          <p>Jelszó</p>
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="ide írj"
            className="mt-1 w-full rounded border border-gray-200 p-2 outline-primary"
            type="password"
            required
          />
        </div>

        {/* Kötelező adatkezelési checkbox – csak regisztrációnál látszik */}
        {mode === 'register' && (
          <label className="mt-1 flex items-start gap-3">
            <input
              type="checkbox"
              className="mt-1 accent-primary"
              checked={acceptPrivacy}
              onChange={(e) => setAcceptPrivacy(e.target.checked)}
              required
            />
            <span className="text-gray-700">
              Elfogadom az{' '}
              <a href="/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-primary underline">
                Adatkezelési tájékoztatót
              </a>.
            </span>
          </label>
        )}

        {/* Módváltó linkek */}
        {mode === 'register' ? (
          <p>
            Van már fiókod?{' '}
            <span onClick={() => setMode('login')} className="cursor-pointer text-primary">
              Kattints ide
            </span>
          </p>
        ) : (
          <p>
            Regisztráció?{' '}
            <span onClick={() => setMode('register')} className="cursor-pointer text-primary">
              Kattints ide
            </span>
          </p>
        )}

        {/* Küldés gomb */}
        <button className="w-full cursor-pointer rounded-md bg-primary py-2 text-white transition-all hover:bg-primary-dull">
          {mode === 'register' ? 'Regisztráció' : 'Belépés'}
        </button>
      </form>
    </div>
  )
}

export default Login
