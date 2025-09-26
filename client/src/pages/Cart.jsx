// src/pages/Cart.jsx
import { useEffect, useState } from "react";
import { useAppContext } from "../context/AppContext";
import { assets } from "../assets/assets";
import toast from "react-hot-toast";
import { formatHUF } from "../lib/money";

const Cart = () => {
  // App kontextus – termékadatok, kosár műveletek, auth, HTTP kliens stb.
  const {
    products,
    cartItems,
    removeFromCart,
    getCartCount,
    updateCartItem,
    navigate,
    getCartAmount,
    axios,
    user,
    setCartItems,
  } = useAppContext();

  // --- Lokális állapotok ---
  const [cartArray, setCartArray] = useState([]);        // UI-barát kosár: [{...product, quantity}]
  const [addresses, setAddresses] = useState([]);        // felhasználó címei
  const [showAddress, setShowAddress] = useState(false); // címválasztó lenyíló
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentOption, setPaymentOption] = useState("COD"); // 'COD' | 'Online'

  // Kosár objektum → tömb, termékekkel összejoinolva
  const getCart = () => {
    const tempArray = [];
    for (const key in cartItems) {
      const product = products.find((item) => item._id === key);
      if (!product) continue; // ha időközben törölt termék maradt a kosárban
      tempArray.push({ ...product, quantity: cartItems[key] });
    }
    setCartArray(tempArray);
  };

  // Címek lekérése (ha be vagyunk jelentkezve)
  const getUserAddress = async () => {
    try {
      const { data } = await axios.get("/api/address/get");
      if (data.success) {
        setAddresses(data.addresses);
        if (data.addresses.length > 0) setSelectedAddress(data.addresses[0]);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  // Rendelés leadása: COD vagy Stripe
  const placeOrder = async () => {
    try {
      if (!selectedAddress) return toast.error("Kérem válasszon ki egy címet");

      // A backend tipikusan tokenből olvassa a usert; a userId itt inkább csak plusz
      const payload = {
        userId: user?._id,
        items: cartArray.map((item) => ({
          product: item._id,
          quantity: item.quantity,
        })),
        address: selectedAddress._id,
      };

      if (paymentOption === "COD") {
        // Utánvét: azonnal létrejön a rendelés
        const { data } = await axios.post("/api/order/cod", payload);
        if (data.success) {
          toast.success(data.message);
          setCartItems({});        // helyi kosár ürítése
          navigate("/my-orders");  // átirányítás a „Rendeléseim” oldalra
        } else {
          toast.error(data.message);
        }
      } else {
        // Online fizetés: Stripe checkout URL-re irányítunk
        const { data } = await axios.post("/api/order/stripe", payload);
        if (data.success) {
          window.location.replace(data.url);
        } else {
          toast.error(data.message);
        }
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  // Ha megvan a terméklista & kosár, állítsuk össze a megjelenítendő kosarat
  useEffect(() => {
    if (products.length > 0 && cartItems) getCart();
  }, [products, cartItems]);

  // Auth után címek betöltése
  useEffect(() => {
    if (user) getUserAddress();
  }, [user]);

  // Üres állapot esetén ne rendereljünk semmit (megelőzi a villogást)
  return products.length > 0 && cartItems ? (
    <div className="flex flex-col md:flex-row mt-16">
      {/* Bal hasáb: tételsorok */}
      <div className="flex-1 max-w-4xl">
        <h1 className="text-3xl font-medium mb-6">
          Kosár <span className="text-sm text-primary">{getCartCount()} Termék</span>
        </h1>

        {/* Táblázat fejlécek – rugalmas grid */}
        <div className="grid grid-cols-[2fr_1fr_1fr] text-gray-500 text-base font-medium pb-3">
          <p className="text-left">Termék adatok</p>
          <p className="text-center">Összeg</p>
          <p className="text-center">Törlés</p>
        </div>

        {/* Tételsorok */}
        {cartArray.map((product, index) => {
          const unit = product?.offerPrice ?? product?.price ?? 0;
          const rowTotal = unit * (product.quantity || 1);

          return (
            <div
              key={index}
              className="grid grid-cols-[2fr_1fr_1fr] text-gray-500 items-center text-sm md:text-base font-medium pt-3"
            >
              {/* Kép + meta + mennyiség */}
              <div className="flex items-center md:gap-6 gap-3">
                <div
                  onClick={() => {
                    navigate(
                      `/products/${encodeURIComponent(product.category || "")}/${product._id}`
                    );
                    scrollTo(0, 0);
                  }}
                  className="cursor-pointer w-24 h-24 flex items-center justify-center border border-gray-300 rounded"
                >
                  <img
                    className="max-w-full h-full object-cover"
                    src={Array.isArray(product.image) ? product.image[0] : product.image}
                    alt={product.name}
                  />
                </div>
                <div>
                  <p className="hidden md:block font-semibold">{product.name}</p>
                  <div className="font-normal text-gray-500/70">
                    <p>
                      Erősség: <span>{product.weight || "N/A"}</span>
                    </p>
                    <div className="flex items-center">
                      <p>Mennyiség:</p>
                      {/* Egyszerű mennyiség-választó – updateCartItem a kontextusból */}
                      <select
                        onChange={(e) => updateCartItem(product._id, Number(e.target.value))}
                        value={cartItems[product._id]}
                        className="outline-none"
                      >
                        {Array(cartItems[product._id] > 9 ? cartItems[product._id] : 9)
                          .fill("")
                          .map((_, idx) => (
                            <option key={idx} value={idx + 1}>
                              {idx + 1}
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sorösszeg */}
              <p className="text-center">{formatHUF(rowTotal)}</p>

              {/* Eltávolítás */}
              <button onClick={() => removeFromCart(product._id)} className="cursor-pointer mx-auto">
                <img src={assets.remove_icon} alt="remove" className="inline-block w-6 h-6" />
              </button>
            </div>
          );
        })}

        {/* Vissza a termékekhez */}
        <button
          onClick={() => {
            navigate("/products");
            scrollTo(0, 0);
          }}
          className="group cursor-pointer flex items-center mt-8 gap-2 text-primary font-medium"
        >
          <img
            className="group-hover:-translate-x-1 transition"
            src={assets.arrow_right_icon_colored}
            alt="arrow"
          />
          Vásárlás folytatása
        </button>
      </div>

      {/* Jobb hasáb: összegzés + cím + fizetés */}
      <div className="max-w-[360px] w-full bg-gray-100/40 p-5 max-md:mt-16 border border-gray-300/70">
        <h2 className="text-xl md:text-xl font-medium">Rendelés összegzése</h2>
        <hr className="border-gray-300 my-5" />

        {/* Szállítási cím blokk (választható lenyíló) */}
        <div className="mb-6">
          <p className="text-sm font-medium uppercase">Szállítási cím</p>
          <div className="relative flex justify-between items-start mt-2">
            <p className="text-gray-500">
              {selectedAddress
                ? `${selectedAddress.street}, ${selectedAddress.city}, ${selectedAddress.state}, ${selectedAddress.country}`
                : "Nem található cím"}
            </p>
            <button
              onClick={() => setShowAddress(!showAddress)}
              className="text-primary hover:underline cursor-pointer"
            >
              Módosít
            </button>

            {/* Lenyíló címlista + „Cím hozzáadása” */}
            {showAddress && (
              <div className="absolute top-12 py-1 bg-white border border-gray-300 text-sm w-full z-10">
                {addresses.map((address, index) => (
                  <p
                    key={address._id || index}
                    onClick={() => {
                      setSelectedAddress(address);
                      setShowAddress(false);
                    }}
                    className="text-gray-500 p-2 hover:bg-gray-100 cursor-pointer"
                  >
                    {address.street}, {address.city}, {address.state}, {address.country}
                  </p>
                ))}
                <p
                  onClick={() => navigate("/add-address")}
                  className="text-primary text-center cursor-pointer p-2 hover:bg-primary/10"
                >
                  Cím hozzáadása
                </p>
              </div>
            )}
          </div>

          {/* Fizetési mód választó */}
          <p className="text-sm font-medium uppercase mt-6">Fizetési mód</p>
          <select
            onChange={(e) => setPaymentOption(e.target.value)}
            className="w-full border border-gray-300 bg-white px-3 py-2 mt-2 outline-none"
          >
            <option value="COD">Utánvét</option>
            <option value="Online">Online fizetés</option>
          </select>
        </div>

        <hr className="border-gray-300" />

        {/* Összegzés – a példában minden ár bruttó és szállítás most fix copy */}
        <div className="text-gray-500 mt-4 space-y-2">
          <p className="flex justify-between">
            <span>Összeg</span>
            <span>{formatHUF(getCartAmount())}</span>
          </p>
          <p className="flex justify-between">
            <span>Visszaküldés</span>
            <span className="text-green-600">ingyenes</span>
          </p>
          <p className="flex justify-between">
            <span>Szállítás</span>
            <span className="text-gray-400">az első ingyenes</span>
          </p>
          <p className="flex justify-between text-lg font-medium mt-3">
            <span>Végösszeg:</span>
            <span>{formatHUF(getCartAmount())}</span>
          </p>
        </div>

        {/* CTA – állapotfüggő címke */}
        <button
          onClick={placeOrder}
          className="w-full py-3 mt-6 cursor-pointer bg-primary text-white font-medium hover:bg-primary-dull transition"
        >
          {paymentOption === "COD" ? "Rendelés leadása" : "Tovább a fizetéshez"}
        </button>
      </div>
    </div>
  ) : null;
};

export default Cart;
