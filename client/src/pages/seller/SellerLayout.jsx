// src/pages/seller/SellerLayout.jsx
import { Link, NavLink, Outlet } from "react-router-dom";
import { assets } from "../../assets/assets";
import { useAppContext } from "../../context/AppContext";
import toast from "react-hot-toast";

const SellerLayout = () => {
  const { axios, navigate } = useAppContext();

  // Bal oldali menü elemek (útvonal + ikon + cím)
  const sidebarLinks = [
    { name: "Termék hozzáadása", path: "/seller", icon: assets.add_icon },
    { name: "Termék lista", path: "/seller/product-list", icon: assets.product_list_icon },
    { name: "Rendelések", path: "/seller/orders", icon: assets.order_icon },
  ];

  // Eladói kijelentkezés: backend hívás, majd főoldalra navigálás
  const logout = async () => {
    try {
      const { data } = await axios.get("/api/seller/logout");
      if (data.success) {
        toast.success(data.message);
        navigate("/");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <>
      {/* Fejléc: logó + üdvözlő szöveg + kijelentkezés */}
      <div className="flex items-center justify-between px-4 md:px-8 border-b border-gray-300 py-3 bg-white">
        <Link to="/">
          <img src={assets.logo} alt="logo" className="cursor-pointer w-34 md:w-38" />
        </Link>

        <div className="flex items-center gap-5 text-gray-500">
          <p>Üdv! Admin</p>
          <button onClick={logout} className="border rounded-full text-sm px-4 py-1">
            Kijelentkezés
          </button>
        </div>
      </div>

      {/* Oldal felosztás: bal oldalt a menü, jobb oldalt a dinamikus tartalom */}
      <div className="flex">
        {/* Oldalsáv (sidebar): xs-n keskeny ikon-sáv, md-től teljes szélesség + feliratok */}
        <div className="md:w-64 w-16 border-r h-[95vh] text-base border-gray-300 pt-4 flex flex-col">
          {sidebarLinks.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.path === "/seller"} // az index route pontos egyezése
              className={({ isActive }) =>
                `flex items-center py-3 px-4 gap-3 ${
                  isActive
                    ? "border-r-4 md:border-r-[6px] bg-primary/10 border-primary text-primary"
                    : "hover:bg-gray-100/90 border-white"
                }`
              }
            >
              <img src={item.icon} alt="" className="w-7 h-7" />
              {/* Kis képernyőn csak ikon, md-től látszik a menüpont neve */}
              <p className="md:block hidden text-center">{item.name}</p>
            </NavLink>
          ))}
        </div>

        {/* Tartalom helye: az aktuális /seller alútvonal komponense ide renderelődik */}
        <Outlet />
      </div>
    </>
  );
};

export default SellerLayout;
