// src/components/MainBanner.jsx
import React from 'react'
import { assets } from '../assets/assets'
import { Link } from 'react-router-dom'

const MainBanner = () => {
  return (
    <div className="relative">
      {/* Háttérképek: desktop vs. mobil */}
      <img
        src={assets.main_banner_bg}
        alt="Íjászat promóció – fő banner"
        className="hidden w-full md:block"
      />
      <img
        src={assets.main_banner_bg_sm}
        alt="Íjászat promóció – fő banner"
        className="w-full md:hidden"
      />

      {/* Szöveg és CTA-k: fixen bal oldalon, mobilon alul, nagyobb kijelzőn vertikálisan középen */}
      <div className="absolute inset-0 flex flex-col items-start justify-end px-4 pb-4 md:justify-center md:items-start md:pb-0 md:pl-18 lg:pl-24">

        {/* Címsor: kicsit responsívabb méretezés (clamp), hogy ne törjön csúnyán köztes nézetekben */}
        <h1
          className="font-bold leading-tight text-white drop-shadow-md text-balance
                     text-[clamp(1.1rem,3.5vw,3rem)]  /* ~18px–48px között skáláz */
                     max-w-72 md:max-w-80 lg:max-w-[26rem]"
        >
          Pontosság, Ami Célba Talál — Élmény, Amit Átélsz!
        </h1>

        {/* CTA-k: elsődleges (Vásárolj most) mindig látszik, a másodlagos csak md+ */}
        <div className="mt-6 flex items-center font-medium gap-2">
          {/* Fő CTA */}
          <Link
            to="/products"
            className="group flex items-center gap-2 rounded bg-primary px-7 py-3 text-white transition
                       hover:bg-primary-dull focus:outline-none focus:ring-2 focus:ring-primary/40 md:px-9"
            aria-label="Termékek megtekintése"
          >
            Vásárolj most
            {/* Jobbra nyíl ikon: mobilon látszódjon csak (eredeti logika), fókusz animáció javítva */}
            <img
              className="transition md:hidden group-hover:translate-x-1 group-focus:translate-x-1"
              src={assets.white_arrow_icon}
              alt=""
              aria-hidden="true"
            />
          </Link>

          {/* Másodlagos CTA – csak md+ nézetben */}
          <Link
            to="/products"
            className="group hidden items-center gap-2 px-9 py-3 text-white transition md:flex
                       focus:outline-none focus:ring-2 focus:ring-primary/40"
            aria-label="Ajánlatok megtekintése"
          >
            Ajánlatokhoz
            <img
              className="transition group-hover:translate-x-1"
              src={assets.white_arrow_icon}
              alt=""
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </div>
  )
}

export default MainBanner
