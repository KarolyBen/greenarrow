import logo from "./greenarrow_logo.svg";
import search_icon from "./search_icon.svg";
import remove_icon from "./remove_icon.svg";
import arrow_right_icon_colored from "./arrow_right_icon_colored.svg";
import star_icon from "./star_icon.svg";
import star_dull_icon from "./star_dull_icon.svg";
import cart_icon from "./cart_icon.svg";
import nav_cart_icon from "./nav_cart_icon.svg";
import add_icon from "./add_icon.svg";
import refresh_icon from "./refresh_icon.svg";
import product_list_icon from "./product_list_icon.svg";
import order_icon from "./order_icon.svg";
import upload_area from "./upload_area.png";
import profile_icon from "./profile_icon.png";
import menu_icon from "./menu_icon.svg";
import delivery_truck_icon from "./delivery_truck_icon.svg";
import leaf_icon from "./leaf_icon.svg";
import coin_icon from "./coin_icon.svg";
import box_icon from "./box_icon.svg";
import trust_icon from "./trust_icon.svg";
import black_arrow_icon from "./black_arrow_icon.svg";
import white_arrow_icon from "./white_arrow_icon.svg";
import main_banner_bg from "./shop2.png";
import main_banner_bg_sm from "./shop2.png";
import bottom_banner_image from "./bottombanner.png";
import bottom_banner_image_sm from "./bottombanner.png";
import add_address_iamge from "./add_address_image.svg";
import Íjak from "./csiga1.png";
import felszerelesek from "./alkar1.png";
import tartozekok from "./irányzék.png";
import tegezek from "./tegez1.png";
import vesszok from "./vessző2.png";
import szamszer_image from "./számszer1.png";
import egyebek from "./lap2.png";


export const assets = {
  logo,
  search_icon,
  remove_icon,
  arrow_right_icon_colored,
  star_icon,
  star_dull_icon,
  cart_icon,
  nav_cart_icon,
  add_icon,
  refresh_icon,
  product_list_icon,
  order_icon,
  upload_area,
  profile_icon,
  menu_icon,
  delivery_truck_icon,
  leaf_icon,
  coin_icon,
  trust_icon,
  black_arrow_icon,
  white_arrow_icon,
  main_banner_bg,
  main_banner_bg_sm,
  bottom_banner_image,
  bottom_banner_image_sm,
  add_address_iamge,
  box_icon,
};

export const categories = [
  {
    text: "Íjak",
    path: "Íjak",
    image: Íjak,
    bgColor: "#FEF6DA",
  },
  {
    text: "Felszerelések",
    path: "Felszerelések",
    image: felszerelesek,
    bgColor: "#FEE0E0",
  },
  {
    text: "Tartozékok",
    path: "Tartozékok",
    image: tartozekok,
    bgColor: "#F0F5DE",
  },
  {
    text: "Tegezek",
    path: "Tegezek",
    image: tegezek,
    bgColor: "#E1F5EC",
  },
  {
    text: "Vesszők",
    path: "Vesszők",
    image: vesszok,
    bgColor: "#FEE6CD",
  },
  {
    text: "Vadászat",
    path: "Vadászat",
    image: szamszer_image,
    bgColor: "#E0F6FE",
  },
  {
    text: "Egyebek",
    path: "Egyebek",
    image: egyebek,
    bgColor: "#F1E3F9",
  },
];

export const footerLinks = [
  {
    title: "Gyors linkek",
    links: [
      { text: "Főoldal", url: "#" },
      { text: "Legkelendőbbek", url: "#" },
      { text: "Ajánlataink", url: "#" },
      { text: "Kapcsolat", url: "#" },
      { text: "GY.I.K.", url: "#" },
    ],
  },
  {
    title: "Segítség kell?",
    links: [
      { text: "Információ a szállításról", url: "#" },
      { text: "Visszaküldés", url: "#" },
      { text: "Fizetési lehetőségek", url: "#" },
      { text: "Szállítás nyomonkövetése", url: "#" },
      { text: "Kapcsolat", url: "#" },
    ],
  },
  {
    title: "Kövess Minket",
    links: [
      { text: "Instagram", url: "#" },
      { text: "TikTok", url: "#" },
      { text: "Facebook", url: "#" },
      { text: "YouTube", url: "#" },
    ],
  },
];

export const features = [
  {
    icon: delivery_truck_icon,
    title: "Gyors kiszállítás",
    description: "Akár 24 órán belül.",
  },
  {
    icon: leaf_icon,
    title: "Természetbarát anyagok",
    description: "Termékeink természetbarát módon készülnek.",
  },
  {
    icon: coin_icon,
    title: "Megfizethető árak",
    description: "Minőségi termékek megfizethető áron.",
  },
  {
    icon: trust_icon,
    title: "Mások ajánlásával",
    description: "Több, mint 10000 elégedett vásárló.",
  },
];
