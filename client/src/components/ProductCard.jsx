// src/components/ProductCard.jsx
import React from "react";
import { assets } from "../assets/assets";
import { useAppContext } from "../context/AppContext";
import { formatHUF } from "../lib/money";

const ProductCard = ({ product }) => {
  const { addToCart, removeFromCart, cartItems, navigate } = useAppContext();
  if (!product) return null; // védőkorlát: hiányzó prop esetén ne rendereljünk

  // --- KÉP-FALLBACK ---
  // - ha tömb: az első igaz érték (pl. "", null kiszűrve)
  // - ha string: az a src
  // - különben: placeholder
  const img = Array.isArray(product.image)
    ? (product.image.find(Boolean) || assets.upload_area)
    : (product.image || assets.upload_area);

  // --- ÁR LOGIKA ---
  // Akciós ár akkor jelenik meg, ha valóban kisebb az eredetinél.
  const rawPrice = Number(product.price ?? 0);
  const rawOffer = product.offerPrice != null ? Number(product.offerPrice) : null;
  const hasDiscount = rawOffer != null && rawOffer < rawPrice;
  const displayPrice = hasDiscount ? rawOffer : rawPrice;

  // --- NAVIGÁCIÓ A RÉSZLETEK OLDALRA ---
  const goToDetails = () => {
    const cat = encodeURIComponent((product.category || "").toLowerCase());
    navigate(`/products/${cat}/${product._id}`);
    scrollTo(0, 0);
  };

  return (
    <div
      onClick={goToDetails}
      className="w-full cursor-pointer rounded-md border border-gray-500/20 bg-white p-3 md:p-4"
      aria-label={`${product?.name || "Termék"} kártya`}
    >
      {/* KÉP BLOKK – contain, hogy különböző képarányok se borítsák a kártyát */}
      <div className="group flex items-center justify-center">
        <img
          src={img}
          alt={product.name || "termék"}
          className="h-40 w-full object-contain transition-transform sm:h-44 group-hover:scale-105"
          loading="lazy"
        />
      </div>

      {/* SZÖVEGES RÉSZ */}
      <div className="mt-2 text-sm text-gray-500/70">
        <p className="mb-0.5">{product.category}</p>
        <p
          className="truncate text-lg font-medium text-gray-800"
          title={product.name}
        >
          {product.name}
        </p>

        {/* „Ál”-rating (statikus 4/5 csillag) – később backend értékeléssel cserélhető */}
        <div className="mt-1.5 flex items-center gap-0.5">
          {Array(5)
            .fill("")
            .map((_, i) => (
              <img
                key={i}
                className="w-3 md:w-3.5"
                src={i < 4 ? assets.star_icon : assets.star_dull_icon}
                alt=""
              />
            ))}
          <p>(4)</p>
        </div>

        {/* ÁR + KOSÁR AKCIÓK */}
        <div className="mt-3 flex items-end justify-between">
          {/* Ár – ha akciós, az eredeti árat áthúzva mutatjuk */}
          <p className="text-base font-medium text-primary md:text-xl">
            {formatHUF(displayPrice)}{" "}
            {hasDiscount && (
              <span className="text-xs text-gray-500/60 line-through md:text-sm">
                {formatHUF(rawPrice)}
              </span>
            )}
          </p>

          {/* Gombok: a kattintás ne buborékoljon fel a kártyáig */}
          <div
            onClick={(e) => e.stopPropagation()} // ne navigáljon a részletekre
            className="text-primary"
          >
            {!cartItems?.[product._id] ? (
              <button
                className="flex h-[34px] w-[64px] items-center justify-center gap-1 rounded border border-primary/40 bg-primary/10 md:w-[80px]"
                onClick={() => addToCart(product._id)}
                aria-label="Hozzáadás a kosárhoz"
              >
                <img src={assets.cart_icon} alt="Kosár" />
                Hozzáad
              </button>
            ) : (
              <div className="flex h-[34px] w-16 select-none items-center justify-center gap-2 rounded bg-primary/25 md:w-20">
                <button
                  onClick={() => removeFromCart(product._id)}
                  className="h-full px-2"
                  aria-label="Mennyiség csökkentése"
                >
                  −
                </button>
                <span className="w-5 text-center">
                  {cartItems[product._id]}
                </span>
                <button
                  onClick={() => addToCart(product._id)}
                  className="h-full px-2"
                  aria-label="Mennyiség növelése"
                >
                  +
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
