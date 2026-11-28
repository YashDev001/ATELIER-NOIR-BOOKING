import mongoose from "mongoose";

const HeroBannerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    subtitle: { type: String, required: true },
    ctaText: { type: String, default: "Explore Collection" },
    ctaLink: { type: String, default: "/shop" },
    imageUrl: { type: String, required: true },
    isActive: { type: Boolean, default: true, index: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

HeroBannerSchema.set("toJSON", {
  virtuals: true,
  transform: (_, ret) => {
    ret.id = ret._id.toString();
    delete ret.__v;
    return ret;
  },
});

export default mongoose.models.HeroBanner || mongoose.model("HeroBanner", HeroBannerSchema);
