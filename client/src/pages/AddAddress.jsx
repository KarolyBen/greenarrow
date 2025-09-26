// src/pages/AddAddress.jsx
import React, { useEffect, useState } from 'react'
import { assets } from '../assets/assets'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'

// Újrahasznosítható input; a 'required' és 'readOnly' állítható
const InputField = ({
  type,
  placeholder,
  name,
  handleChange,
  address,
  required = true,
  readOnly = false,
}) => (
  <input
    className="w-full px-2 py-2.5 border border-gray-500/30 rounded outline-none text-gray-500 focus:border-primary transition"
    type={type}
    placeholder={placeholder}
    onChange={handleChange}
    name={name}
    value={address[name] ?? ''}
    required={required}
    readOnly={readOnly}
  />
)

const AddAddress = () => {
  const { axios, user, navigate } = useAppContext()

  // Nálad a „megjegyzés/emelet” mező neve: 'state' → ezt hagyom így
  const [address, setAddress] = useState({
    firstName: '',
    lastName: '',
    email: '',
    street: '',
    city: '',
    state: '',     // emelet / megjegyzés (NEM kötelező)
    zipcode: '',
    country: '',
    phone: '',
  })

  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setAddress((prev) => ({ ...prev, [name]: value }))
  }

  const onSubmitHandler = async (e) => {
    e.preventDefault()
    if (submitting) return
    try {
      setSubmitting(true)
      const { data } = await axios.post('/api/address/add', { address })
      if (data.success) {
        toast.success(data.message)
        navigate('/cart')
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  // Ha nincs user → vissza a kosárba, és ne rendereljünk semmit
  useEffect(() => {
    if (!user) {
      navigate('/cart')
    }
  }, [user, navigate])

  // Bejelentkezett felhasználó email címével előtöltjük az email mezőt
  useEffect(() => {
    if (user?.email) {
      setAddress((prev) => ({ ...prev, email: user.email }))
    }
  }, [user?.email])

  if (!user) return null

  return (
    <div className="mt-16 pb-16">
      <p className="text-2xl md:text-3xl text-gray-500">
        Szállítás hozzáadása <span className="font-semibold text-primary">Cím</span>
      </p>

      <div className="mt-10 flex flex-col-reverse md:flex-row justify-between">
        {/* Bal oszlop: űrlap */}
        <div className="flex-1 max-w-md">
          <form onSubmit={onSubmitHandler} className="mt-6 space-y-3 text-sm">
            {/* Név */}
            <div className="grid grid-cols-2 gap-4">
              <InputField
                handleChange={handleChange}
                address={address}
                name="firstName"
                type="text"
                placeholder="Vezetéknév"
              />
              <InputField
                handleChange={handleChange}
                address={address}
                name="lastName"
                type="text"
                placeholder="Keresztnév"
              />
            </div>

            {/* Email (előtöltve user.email-lel; szerkeszthető marad) */}
            <InputField
              handleChange={handleChange}
              address={address}
              name="email"
              type="email"
              placeholder="Email cím"
            />

            {/* Utca / házszám */}
            <InputField
              handleChange={handleChange}
              address={address}
              name="street"
              type="text"
              placeholder="Utca, házszám"
            />

            {/* Város / Emelet-Megjegyzés (NEM kötelező) */}
            <div className="grid grid-cols-2 gap-4">
              <InputField
                handleChange={handleChange}
                address={address}
                name="city"
                type="text"
                placeholder="Város"
              />
              <InputField
                handleChange={handleChange}
                address={address}
                name="state"
                type="text"
                placeholder="Emelet / Megjegyzés"
              />
            </div>

            {/* Irányítószám / Ország */}
            <div className="grid grid-cols-2 gap-4">
              <InputField
                handleChange={handleChange}
                address={address}
                name="zipcode"
                type="text" // text: ne vesszenek el a leading nullák
                placeholder="Irányítószám"
              />
              <InputField
                handleChange={handleChange}
                address={address}
                name="country"
                type="text"
                placeholder="Ország"
              />
            </div>

            {/* Telefon */}
            <InputField
              handleChange={handleChange}
              address={address}
              name="phone"
              type="tel"
              placeholder="Telefonszám"
            />

            <button
              className="mt-6 w-full cursor-pointer bg-primary py-3 uppercase text-white transition hover:bg-primary-dull disabled:opacity-60"
              disabled={submitting}
            >
              {submitting ? 'Mentés...' : 'Cím mentése'}
            </button>
          </form>
        </div>

        {/* Jobb oszlop: illusztráció */}
        <img
          className="mb-16 md:mt-0 md:mr-16"
          src={assets.add_address_iamge}
          alt="Cím hozzáadása"
          loading="lazy"
        />
      </div>
    </div>
  )
}

export default AddAddress
