import React from "react";

export default function PrivacyPolicy() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <h1 className="text-2xl md:text-3xl font-semibold">Adatkezelési tájékoztató</h1>

      <p className="text-sm text-gray-500">Verzió: v1.0 • Hatályos: 2025-09-18</p>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">1. Adatkezelő adatai</h2>
        <ul className="list-disc ml-5 space-y-1">
          <li><strong>Cégnév / Vállalkozó:</strong> [Cégnév]</li>
          <li><strong>Székhely:</strong> [Irányítószám, Város, Utca, Házszám]</li>
          <li><strong>Adószám:</strong> [Adószám]</li>
          <li><strong>E-mail:</strong> [kapcsolat@pelda.hu]</li>
          <li><strong>Telefon:</strong> [+36 xx xxx xxxx]</li>
          <li><strong>Adatvédelmi kapcsolattartó:</strong> [Név, E-mail]</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">2. Kezelt személyes adatok</h2>
        <ul className="list-disc ml-5 space-y-1">
          <li>Regisztráció és vásárlás: név, e-mail cím, jelszó (hash), számlázási/szállítási cím, telefonszám.</li>
          <li>Megrendelések: tételek, összeg, fizetési mód, számlázási információk.</li>
          <li>Technikai adatok: IP cím, böngésző/ eszköz metaadatok.</li>
          <li>Hírlevél: név (opcionális), e-mail cím, hozzájárulás időpontja.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">3. Cél és jogalap</h2>
        <ul className="list-disc ml-5 space-y-1">
          <li>Webshop működtetése, szerződés teljesítése (GDPR 6. cikk (1) b)).</li>
          <li>Számlázás, jogi kötelezettség (GDPR 6. cikk (1) c)).</li>
          <li>Ügyfélszolgálat, visszáru (GDPR 6. cikk (1) b)/f)).</li>
          <li>Hírlevél hozzájárulással (GDPR 6. cikk (1) a)).</li>
          <li>Biztonság, visszaélések megelőzése (GDPR 6. cikk (1) f)).</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">4. Adatmegőrzés</h2>
        <ul className="list-disc ml-5 space-y-1">
          <li>Számlázási/ könyvelési adatok: jogszabály szerinti ideig.</li>
          <li>Ügyfélfiók adatai: a fiók törléséig (vagy kötelező megőrzés végéig).</li>
          <li>Hírlevél adatok: hozzájárulás visszavonásáig.</li>
          <li>Naplók: arányos, rövid ideig (pl. 90 nap).</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">5. Adatfeldolgozók</h2>
        <p>Példák: tárhely/szerver, fizetési szolgáltató (Stripe), e-mail küldő, könyvelés. Csak a szükséges adatokat kezelik, szerződés alapján.</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">6. Az érintettek jogai</h2>
        <ul className="list-disc ml-5 space-y-1">
          <li>Hozzáférés, helyesbítés, törlés, korlátozás, tiltakozás, adathordozhatóság.</li>
          <li>Hozzájárulás visszavonása (pl. leiratkozás).</li>
          <li>Panasz: NAIH (naih.hu).</li>
        </ul>
        <p>Joggyakorlás: <strong>adatvedelem@pelda.hu</strong></p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">7. Sütik</h2>
        <p>Alapműködéshez szükséges sütiket használunk. Analitikai/marketing sütik csak külön hozzájárulással.</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">8. Biztonság</h2>
        <p>Titkosítás, hozzáférés-kezelés, naplózás, mentések — arányos intézkedések.</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">9. Változások</h2>
        <p>A tájékoztatót időről időre frissíthetjük; a módosításokról a weboldalon tájékoztatunk.</p>
      </section>
    </main>
  );
}
