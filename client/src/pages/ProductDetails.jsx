// src/pages/ProductDetails.jsx
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { assets } from "../assets/assets";
import { formatHUF } from "../lib/money";

const ProductDetails = () => {
  const { products, navigate, addToCart } = useAppContext();
  const { id } = useParams();

  // Aktív nagy kép (thumbnail) állapota
  const [thumbnail, setThumbnail] = useState(null);

  // Termék kikeresése: csak akkor fut újra, ha products vagy id változik
  const product = useMemo(
    () => products.find((p) => String(p?._id) === String(id)),
    [products, id]
  );

  // Képek listája (normalizált): tömbből szűrünk falsy értéket, stringből egy tömböt csinálunk
  const images = useMemo(() => {
    if (!product) return [];
    const raw = product.image;
    if (Array.isArray(raw)) return raw.filter(Boolean);
    if (typeof raw === "string" && raw.trim()) return [raw.trim()];
    return [];
  }, [product]);

  // Alapértelmezett nagy kép beállítása
  useEffect(() => {
    if (!product) return;
    setThumbnail(images[0] || assets.upload_area);
  }, [product, images]);

  // Ha a termék nem található (pl. közvetlen URL-re érkezik)
  if (!product) {
    return (
      <div className="mt-16">
        <p className="text-lg text-gray-600">A keresett termék nem található.</p>
        <button
          onClick={() => navigate("/products")}
          className="mt-4 px-4 py-2 border rounded text-primary hover:bg-primary/10"
        >
          Vissza a termékekhez
        </button>
      </div>
    );
  }

  // Árlogika: csak akkor akciós, ha az offer < price
  const rawPrice = Number(product.price ?? 0);
  const rawOffer = product.offerPrice != null ? Number(product.offerPrice) : null;
  const hasDiscount = rawOffer != null && rawOffer < rawPrice;
  const displayPrice = hasDiscount ? rawOffer : rawPrice;

  return (
    <div className="mt-12">
      {/* Morzsa navigáció */}
      <p className="text-sm text-gray-500">
        <Link to={"/"}>Főoldal</Link> /
        <Link to={"/products"}> Termékek</Link> /
        <Link to={`/products/${encodeURIComponent((product.category || "").toLowerCase())}`}>
          {" "}{product.category || "-"}
        </Link>{" "}
        / <span className="text-primary"> {product.name}</span>
      </p>

      {/* Képgaléria + adatok két oszlopban */}
      <div className="flex flex-col md:flex-row gap-16 mt-4">
        {/* Bal: bélyegképek + nagy kép */}
        <div className="flex gap-3">
          {/* Bélyegképek */}
          <div className="flex flex-col gap-3">
            {(images.length ? images : [assets.upload_area]).map((img, idx) => (
              <div
                key={idx}
                onClick={() => setThumbnail(img)}
                className="border max-w-24 border-gray-500/30 rounded overflow-hidden cursor-pointer"
              >
                <img src={img} alt={`thumb-${idx}`} />
              </div>
            ))}
          </div>

          {/* Nagy kép */}
          <div className="border border-gray-500/30 max-w-100 rounded overflow-hidden">
            <img src={thumbnail || assets.upload_area} alt={product.name} />
          </div>
        </div>

        {/* Jobb: részletek */}
        <div className="text-sm w-full md:w-1/2">
          <h1 className="text-3xl font-medium">{product.name}</h1>

          {/* Csillagok (statikus minta) */}
          <div className="flex items-center gap-0.5 mt-1">
            {Array(5).fill("").map((_, i) => (
              <img
                key={i}
                src={i < 4 ? assets.star_icon : assets.star_dull_icon}
                alt=""
                className="md:w-4 w-3.5"
              />
            ))}
            <p className="text-base ml-2">(4)</p>
          </div>

          {/* Ár blokk */}
          <div className="mt-6">
            {hasDiscount && (
              <p className="text-gray-500/70 line-through">Ár: {formatHUF(rawPrice)}</p>
            )}
            <p className="text-2xl font-medium">Ár: {formatHUF(displayPrice)}</p>
            <span className="text-gray-500/70">(A szállítási díj külön kerül felszámolásra)</span>
          </div>

          {/* Leírás (bullet list) */}
          <p className="text-base font-medium mt-6">A termékről</p>
          <ul className="list-disc ml-4 text-gray-500/70">
            {(product.description || []).map((desc, index) => (
              <li key={index}>{desc}</li>
            ))}
          </ul>

          {/* CTA gombok */}
          <div className="flex items-center mt-10 gap-4 text-base">
            <button
              onClick={() => addToCart(product._id)}
              className="w-full py-3.5 cursor-pointer font-medium bg-gray-100 text-gray-800/80 hover:bg-gray-200 transition"
            >
              Kosárba
            </button>
            <button
              onClick={() => { addToCart(product._id); navigate("/cart"); }}
              className="w-full py-3.5 cursor-pointer font-medium bg-primary text-white hover:bg-primary-dull transition"
            >
              Vásárlás
            </button>
          </div>
        </div>
      </div>

      {/* Kapcsolódó termékek */}
      <RelatedProducts current={product} products={products} />
    </div>
  );
};

/* ===== Kapcsolódó termékek blokk ===== */
const RelatedProducts = ({ current, products }) => {
  const { navigate } = useAppContext();

  // Ugyanazon kategóriából max 5 db, az aktuális termék kivétele
  const related = useMemo(() => {
    const list = (products || []).filter(
      (p) => p?._id !== current?._id && p?.category === current?.category
    );
    return list.slice(0, 5);
  }, [products, current]);

  if (!related.length) return null;

  return (
    <div className="flex flex-col items-center mt-20">
      <div className="flex flex-col items-center w-max">
        <p className="text-3xl font-medium">Hasonló termékek</p>
        <div className="w-20 h-0.5 bg-primary rounded-full mt-2"></div>
      </div>

      {/* Rács – használjuk a meglévő minikártyát itt inline */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-6 lg:grid-cols-5 mt-6 w-full">
        {related.filter((p) => p?.inStock).map((p) => (
          <CardMini key={p._id} p={p} />
        ))}
      </div>

      <button
        onClick={() => { navigate("/products"); scrollTo(0, 0); }}
        className="mx-auto cursor-pointer px-12 my-16 py-2.5 border rounded text-primary hover:bg-primary/10 transition"
      >
        Vissza a termékekhez
      </button>
    </div>
  );
};

/* ===== Mini kártya a “Hasonló termékekhez” ===== */
const CardMini = ({ p }) => {
  const { navigate } = useAppContext();

  // Kép fallback
  const img = Array.isArray(p.image) ? p.image[0] : p.image || assets.upload_area;

  // Árlogika
  const rawPrice = Number(p.price ?? 0);
  const rawOffer = p.offerPrice != null ? Number(p.offerPrice) : null;
  const hasDiscount = rawOffer != null && rawOffer < rawPrice;
  const displayPrice = hasDiscount ? rawOffer : rawPrice;

  return (
    <div
      onClick={() => {
        const cat = encodeURIComponent((p.category || "").toLowerCase());
        navigate(`/products/${cat}/${p._id}`);
        scrollTo(0, 0);
      }}
      className="border border-gray-500/20 rounded-md px-3 py-2 bg-white min-w-56 max-w-56 w-full cursor-pointer"
    >
      <div className="flex items-center justify-center px-2">
        <img className="max-w-26 md:max-w-36" src={img} alt={p.name} />
      </div>
      <p className="text-gray-700 font-medium text-lg truncate" title={p.name}>{p.name}</p>
      <p className="text-primary font-medium">{formatHUF(displayPrice)}</p>
      {hasDiscount && (
        <p className="text-gray-500/60 text-xs line-through">{formatHUF(rawPrice)}</p>
      )}
    </div>
  );
};

export default ProductDetails;
