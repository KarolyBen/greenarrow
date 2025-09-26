// src/components/NewsLetter.jsx
import React from 'react'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'

const NewsLetter = () => {
  // Globális axios a contextből (tokenek, baseURL, stb. már beállítva)
  const { axios } = useAppContext()

  // Lokális űrlapállapotok
  const [email, setEmail] = React.useState('')
  const [acceptNewsletter, setAcceptNewsletter] = React.useState(false) // kötelező checkbox
  const [loading, setLoading] = React.useState(false)                  // küldés közbeni tiltás

  // Beküldés-kezelő (preventDefault + backend POST)
  const onSubmit = async (e) => {
    e.preventDefault()

    // Guard: hozzájárulás nélkül nem engedjük
    if (!acceptNewsletter) {
      toast.error('A feliratkozáshoz jelöld be a „Hírlevelet kérek” jelölőnégyzetet.')
      return
    }

    try {
      setLoading(true)

      // Backend végpont – itt csak az e-mailt és a consentet küldjük
      const { data } = await axios.post('/api/newsletter/subscribe', {
        email,
        consent: true, // hírlevél hozzájárulás
      })

      // Visszajelzés + űrlap reset
      if (data.success) {
        toast.success('Sikeres feliratkozás!')
        setEmail('')
        setAcceptNewsletter(false)
      } else {
        toast.error(data.message || 'Nem sikerült feliratkozni.')
      }
    } catch (err) {
      toast.error(err.message || 'Hiba történt.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mt-24 flex flex-col items-center justify-center space-y-2 px-4 pb-14 text-center">
      <h1 className="text-2xl font-semibold md:text-4xl">Ne maradj le ajánlatainkról!</h1>
      <p className="pb-4 text-gray-500/70 md:text-lg">
        Iratkozz fel, hogy ne maradj le a legújabb ajánlatainkról, illetve szuper kedvezményeinkről!
      </p>

      {/* Az egész blokk egy űrlap: e-mail + submit + kötelező checkbox */}
      <form onSubmit={onSubmit} className="w-full max-w-2xl space-y-3">
        <div className="flex h-12 w-full items-center justify-between md:h-13">
          {/* E-mail mező (kötelező) */}
          <input
            className="h-full w-full rounded-md rounded-r-none border border-gray-300 border-r-0 px-3 text-gray-700 outline-none"
            type="email"
            placeholder="Email cím helye"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            aria-label="E-mail cím"
          />

          {/* Feliratkozás gomb – letiltjuk, ha loading, nincs email, vagy nincs checkbox */}
          <button
            type="submit"
            disabled={loading || !email || !acceptNewsletter}
            className="h-full cursor-pointer rounded-md rounded-l-none bg-primary px-8 text-white transition-all hover:bg-primary-dull disabled:cursor-not-allowed disabled:opacity-50 md:px-12"
          >
            Feliratkozás
          </button>
        </div>

        {/* Kötelező hozzájárulás – CSAK hírlevél (nincs külön privacy-link itt, kérésed szerint) */}
        <label htmlFor="nl-consent" className="flex items-start justify-center gap-2 text-sm">
          <input
            id="nl-consent"
            type="checkbox"
            className="h-4 w-4 mt-0.5 accent-primary"
            checked={acceptNewsletter}
            onChange={(e) => setAcceptNewsletter(e.target.checked)}
            required
          />
          <span className="text-left">Szeretnék hírlevelet kapni.</span>
        </label>
      </form>
    </div>
  )
}

export default NewsLetter
