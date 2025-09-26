// src/context/AppContext.jsx
import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import axios from "axios";

// --- Axios globális beállítások ---
// - withCredentials: küldje a cookie-kat (auth/session) minden kérésnél
// - baseURL: .env-ből jön a backend címe
axios.defaults.withCredentials = true;
axios.defaults.baseURL = import.meta.env.VITE_BACKEND_URL;

export const AppContext = createContext();

export const AppContextProvider = ({children})=>{
  // --- Public beállítások (.env) ---
  const currency = import.meta.env.VITE_CURRENCY;

  // --- Router navigáció ---
  const navigate = useNavigate();

  // --- Auth/szerepkör/termékek állapotok ---
  const [user, setUser] = useState(null);
  const [isSeller, setIsSeller] = useState(false);
  const [showUserLogin, setShowUserLogin] = useState(false);
  const [products, setProducts] = useState([]);

  // --- Kosár/keresés állapotok ---
  const [cartItems, setCartItems] = useState({});
  const [searchQuery, setSearchQuery] = useState({}); // ← UI használja a kereséshez

  // --- Seller auth ellenőrzés (admin felülethez) ---
  const fetchSeller = async ()=>{
    try {
      const {data} = await axios.get('/api/seller/is-auth');
      setIsSeller(!!data.success);
    } catch {
      setIsSeller(false);
    }
  };

  // --- User auth + user + kosár betöltése ---
  const fetchUser = async ()=>{
    try {
      // tipp: legyen vezető per jel (/api/..), de a baseURL miatt így is működhet
      const {data} = await axios.get('api/user/is-auth');
      if (data.success){
        setUser(data.user);
        setCartItems(data.user.cartItems);
      }
    } catch {
      setUser(null);
    }
  };

  // --- Terméklista betöltése (public) ---
  const fetchProducts = async ()=>{
    try {
      const { data } = await axios.get('/api/product/list');
      if(data.success){
        setProducts(data.products);
      }else{
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  // --- Kosár műveletek (lokális állapot) ---
  const addToCart = (itemId)=>{
    const cartData = structuredClone(cartItems);
    cartData[itemId] = (cartData[itemId] || 0) + 1;
    setCartItems(cartData);
    toast.success("Hozzáadva a kosárhoz");
  };

  const updateCartItem = (itemId, quantity)=>{
    const cartData = structuredClone(cartItems);
    cartData[itemId] = quantity;
    setCartItems(cartData);
    toast.success("Kosár frissítve");
  };

  const removeFromCart = (itemId)=>{
    const cartData = structuredClone(cartItems);
    if(cartData[itemId]){
      cartData[itemId] -= 1;
      if(cartData[itemId] === 0){
        delete cartData[itemId];
      }
    }
    setCartItems(cartData);
    toast.success("Eltávolítva a kosárból");
  };

  // --- Kosár összesített darabszám ---
  const getCartCount = ()=>{
    let totalCount = 0;
    for(const item in cartItems){
      totalCount += cartItems[item];
    }
    return totalCount;
  };

  // --- Kosár végösszeg (lokális számítás) ---
  // Megjegyzés: jelenleg az offerPrice-t használja, ha van
  const getCartAmount = ()=>{
    let totalAmount = 0;
    for (const items in cartItems){
      const itemInfo = products.find((product)=> product._id === items);
      if(itemInfo && cartItems[items] > 0){
        totalAmount += itemInfo.offerPrice * cartItems[items];
      }
    }
    // 2 tizedesre vágás (biztonság kedvéért)
    return Math.floor(totalAmount * 100) / 100;
  };

  // --- Alap betöltések app induláskor ---
  useEffect(()=>{
    fetchUser();
    fetchSeller();
    fetchProducts();
  },[]);

  // --- Kosár szinkron a backenddel (ha be van jelentkezve a user) ---
  useEffect(()=>{
    const updateCart = async ()=>{
      try {
        const { data } = await axios.post('/api/cart/update', {cartItems});
        if (!data.success){
          toast.error(data.message);
        }
      } catch (error) {
        toast.error(error.message);
      }
    };
    if(user){
      updateCart();
    }
  },[cartItems]); // szándékosan csak cartItems-re figyel

  // --- Context value: minden, amit a komponensek használnak ---
  const value = {
    navigate,
    user, setUser,
    isSeller, setIsSeller,
    showUserLogin, setShowUserLogin,
    products, fetchProducts,
    currency,
    cartItems, setCartItems,
    addToCart, updateCartItem, removeFromCart,
    getCartAmount, getCartCount,
    searchQuery, setSearchQuery,
    axios
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = ()=>{
  return useContext(AppContext);
};
