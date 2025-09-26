// client/src/components/Footer.jsx
import { assets, footerLinks } from "../assets/assets";

const Footer = () => {
  return (
    // Külső keret + háttér + oldalakon egységes belső padding
    <div className="px-6 md:px-16 lg:px-24 xl:px-32 mt-24 bg-primary/10">
      {/* Felső sor: logó + leírás bal oldalt, link-szekciók jobb oldalt */}
      <div className="flex flex-col md:flex-row items-start justify-between gap-10 py-10 border-b border-gray-500/30 text-gray-500">
        {/* Bal oszlop: márka/összefoglaló */}
        <div>
          {/* Logó: kisebb képernyőn picit nagyobb, hogy olvasható maradjon */}
          <img className="w-34 md:w-32" src={assets.logo} alt="logo" />
          {/* Rövid márkaüzenet – max szélesség, hogy kellemesen törjön */}
          <p className="max-w-[410px] mt-6">
            Prémium íjak. Megbízható felszerelés. Villámgyors kiszállítás. Minden, amire az íjászathoz szükséged van egy helyen.
          </p>
        </div>

        {/* Jobb oldal: dinamikus linkcsoportok (footerLinks tömbből) */}
        {/* flex-wrap: kisebb kijelzőn törhessen; md-n 45% szélesség, hogy a bal blokk mellett elférjen */}
        <div className="flex flex-wrap justify-between w-full md:w-[45%] gap-5">
          {footerLinks.map((section, index) => (
            <div key={index}>
              {/* Szekció cím – erősebb tipó, sötétebb szín */}
              <h3 className="font-semibold text-base text-gray-900 md:mb-5 mb-2">
                {section.title}
              </h3>
              {/* Linklista – kompakt függőleges ritmus */}
              <ul className="text-sm space-y-1">
                {section.links.map((link, i) => (
                  <li key={i}>
                    {/* Egyszerű <a> – ha belső route lesz, később Link-re cserélhető */}
                    <a href={link.url} className="hover:underline transition">
                      {link.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Alsó lábléc sor – year dinamikus, középre igazítva */}
      <p className="py-4 text-center text-sm md:text-base text-gray-500/80">
        Szakdolgozat {new Date().getFullYear()} Készítette: Csáki Bence
      </p>
    </div>
  );
};

export default Footer;
