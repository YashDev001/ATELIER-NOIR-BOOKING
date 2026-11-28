import mongoose from "mongoose";

const OtpTokenSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    purpose: { type: String, enum: ["REGISTER", "LOGIN"], required: true },
    otpHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

OtpTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
OtpTokenSchema.index({ email: 1, purpose: 1 }, { unique: true });

export default mongoose.models.OtpToken || mongoose.model("OtpToken", OtpTokenSchema);
