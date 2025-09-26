import mongoose from "mongoose";

const newsletterSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    consent: { type: Boolean, required: true, default: false },
  },
  { timestamps: true }
);

const Newsletter =
  mongoose.models.newsletter || mongoose.model("newsletter", newsletterSchema);

export default Newsletter;
