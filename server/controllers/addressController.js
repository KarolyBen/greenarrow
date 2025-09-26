// controllers/addressController.js
import Address from "../models/Address.js"

/**
 * POST /api/address/add
 * Bejelentkezett user címének mentése.
 * Elvárás: auth middleware töltse a req.userId-t (JWT stb.).
 */
export const addAddress = async (req, res) => {
  try {
    // Body: { address: { ...címMezők } }
    const { address } = req.body
    const userId = req.userId              // ← auth middleware tölti

    // Minimális védelem: ha nincs address vagy üres
    if (!address || typeof address !== 'object') {
      return res.status(400).json({ success: false, message: "Hiányzó cím adatok" })
    }

    // Mentés userId-vel kapcsolva
    await Address.create({ ...address, userId })

    // 201 Created a helyes státusz kód válaszként
    res.status(201).json({ success: true, message: "Cím sikeresen hozzáadva" })
  } catch (error) {
    console.error(error)
    // 500 – szerverhiba
    res.status(500).json({ success: false, message: error.message })
  }
}

/**
 * GET /api/address/get
 * Bejelentkezett user összes címe.
 */
export const getAddress = async (req, res) => {
  try {
    const userId = req.userId              // ← auth middleware tölti

    // Visszaadás rendezve (legutóbbi elöl), lean() a gyorsabb olvasáshoz
    const addresses = await Address.find({ userId })
      .sort({ createdAt: -1 })
      .lean()

    res.json({ success: true, addresses })
  } catch (error) {
    console.error(error)
    res.status(500).json({ success: false, message: error.message })
  }
}
