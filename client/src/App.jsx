// src/App.jsx
import React, { Suspense } from 'react'
import Navbar from './components/Navbar'
import { Route, Routes, useLocation } from 'react-router-dom'
import Home from './pages/Home'
import { Toaster } from "react-hot-toast";
import Footer from './components/Footer';
import { useAppContext } from './context/AppContext';
import Login from './components/Login';
import AllProducts from './pages/AllProducts';
import ProductCategory from './pages/ProductCategory';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import AddAddress from './pages/AddAddress';
import MyOrders from './pages/MyOrders';
import SellerLogin from './components/seller/SellerLogin';
import SellerLayout from './pages/seller/SellerLayout';
import AddProduct from './pages/seller/AddProduct';
import ProductList from './pages/seller/ProductList';
import Orders from './pages/seller/Orders';
import Loading from './components/Loading';

// Nagyobb/másodlagos modulok lazy betöltése a gyorsabb első renderért
const PrivacyPolicy = React.lazy(() => import('./pages/PrivacyPolicy'));
const Chatbot = React.lazy(() => import('./components/Chatbot'));

// Minimal ErrorBoundary – lokálisan elkapja a gyermek komponensek hibáit
class ErrorBoundary extends React.Component {
  constructor(props){ super(props); this.state = { hasError:false, err:null }; }
  static getDerivedStateFromError(err){ return { hasError:true, err }; }
  componentDidCatch(err, info){ console.error('ErrorBoundary:', err, info); }
  render(){
    if(this.state.hasError){
      return (
        <div className="p-4 text-red-600">
          Valami hiba történt ezen a részen. Nézd meg a konzolt.
        </div>
      );
    }
    return this.props.children;
  }
}

const App = () => {
  // Globális állapotok (auth, UI) és router helyzet
  const { showUserLogin, isSeller } = useAppContext();
  const location = useLocation();

  // Seller útvonalon külön elrendezést használunk (pl. nincs publikus Navbar/Footer)
  const isSellerPath = location.pathname.includes("seller");

  // /products/:category(/:id)? → kategória kivétele a Chatbotnak (későbbi ajánlókhoz is jó)
  const match = location.pathname.match(/^\/products\/([^/]+)/);
  const currentCategory = match ? decodeURIComponent(match[1]) : null;

  return (
    <div className='text-default min-h-screen text-gray-700 bg-white'>
      {/* Publikus fejléc a nem-seller oldalakon */}
      {!isSellerPath && <Navbar/>}

      {/* Auth modal – globális állapotból nyílik */}
      {showUserLogin && <Login/>}

      {/* Globális toast stack */}
      <Toaster />

      {/* Oldal tartalom – publikus oldalakon felelős padding breakpointra */}
      <div className={isSellerPath ? "" : "px-4 sm:px-6 md:px-16 lg:px-24 xl:px-32"}>
        <Routes>
          {/* ——— Public oldalak ——— */}
          <Route path='/' element={<Home/>} />
          <Route path='/products' element={<AllProducts/>} />
          <Route path='/products/:category' element={<ProductCategory/>} />
          <Route path='/products/:category/:id' element={<ProductDetails/>} />
          <Route path='/cart' element={<Cart/>} />
          <Route path='/add-address' element={<AddAddress/>} />
          <Route path='/my-orders' element={<MyOrders/>} />
          <Route path='/loader' element={<Loading/>} />

          {/* Adatkezelési tájékoztató – lazy + hibatűrés külön blokkban */}
          <Route
            path='/privacy-policy'
            element={
              <ErrorBoundary>
                <Suspense fallback={<div className="p-4">Betöltés…</div>}>
                  <PrivacyPolicy />
                </Suspense>
              </ErrorBoundary>
            }
          />

          {/* ——— Seller (admin) rész ———
              A layout egy nested route; az index a „Termék hozzáadása” oldal */}
          <Route path='/seller' element={isSeller ? <SellerLayout/> : <SellerLogin/>}>
            <Route index element={isSeller ? <AddProduct/> : null} />
            <Route path='product-list' element={<ProductList/>} />
            <Route path='orders' element={<Orders/>} />
          </Route>
        </Routes>
      </div>

      {/* Publikus lábléc csak a nem-seller oldalakon */}
      {!isSellerPath && <Footer/>}

      {/* Chatbot lazy + boundary – ha bármi elhasal, ne borítsa az egész appot */}
      {!isSellerPath && (
        <ErrorBoundary>
          <Suspense fallback={null}>
            <Chatbot currentCategory={currentCategory} />
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  )
}

export default App
