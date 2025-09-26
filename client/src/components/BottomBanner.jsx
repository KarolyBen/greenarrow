// src/components/BottomBanner.jsx
import React from "react";
import { assets } from "../assets/assets";

const BottomBanner = () => {
  return (
    <div className="mt-24">
      <picture>
        {/* desktop kép */}
        <source
          media="(min-width: 768px)"
          srcSet={assets.bottom_banner_image}
        />
        {/* mobil kép (fallback is ez lesz kisebb nézetben) */}
        <img
          src={assets.bottom_banner_image_sm}
          alt="Íjásznő és mellette bulletpointok: gyors szállítás, természetbarát anyagok, megfizethető árak, mások ajánlásával."
          className="w-full"
          loading="lazy"
          decoding="async"
        />
      </picture>
    </div>
  );
};

export default BottomBanner;
