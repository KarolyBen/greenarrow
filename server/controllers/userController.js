// controllers/userController.js
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

/* ==========================================================
   Register User : POST /api/user/register
   - bemenet validálás
   - email egyediség
   - jelszó hash (bcrypt)
   - JWT kiadása HTTP-only sütiben
   ========================================================== */
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // alap ellenőrzés
    if (!name || !email || !password) {
      return res.json({ success: false, message: "Hiányzó adatok" });
    }

    // létező fiók?
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.json({ success: false, message: "Fiók már létezik" });
    }

    // jelszó hashelés
    const hashedPassword = await bcrypt.hash(password, 10);

    // új user
    const user = await User.create({ name, email, password: hashedPassword });

    // aláírt JWT (7 nap)
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    // HTTP-only süti beállítás (JS nem éri el)
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",        // prod: csak https-en
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // soha ne küldj jelszót vissza
    return res.json({
      success: true,
      user: { email: user.email, name: user.name },
    });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

/* ==========================================================
   Login User : POST /api/user/login
   - felhasználó keresése email alapján
   - jelszó összevetése (bcrypt.compare)
   - JWT-süti beállítása (7 nap)
   ========================================================== */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // input ellenőrzés
    if (!email || !password) {
      return res.json({
        success: false,
        message: "Email és jelszó szükséges",
      });
    }

    // user keresés
    const user = await User.findOne({ email });
    if (!user) {
      return res.json({ success: false, message: "Hibás email vagy jelszó" });
    }

    // jelszó validálás
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.json({ success: false, message: "Hibás email vagy jelszó" });
    }

    // JWT generálás + süti
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.json({
      success: true,
      user: { email: user.email, name: user.name },
    });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

/* ==========================================================
   Check Auth : GET /api/user/is-auth
   - feltételezi, hogy egy auth middleware már kitöltötte req.userId-t
   - visszaadjuk a usert (jelszó nélkül)
   ========================================================== */
export const isAuth = async (req, res) => {
  try {
    // req.userId-t egy JWT-ellenőrző middleware-nek kell beállítania
    const user = await User.findById(req.userId).select("-password");
    if (!user) {
      return res.json({ success: false, message: "Fiók nem található" });
    }
    return res.json({ success: true, user });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

/* ==========================================================
   Logout User : GET /api/user/logout
   - JWT süti törlése
   ========================================================== */
export const logout = async (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
    });
    return res.json({ success: true, message: "Kijelentkezve" });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};
