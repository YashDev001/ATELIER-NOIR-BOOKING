import mongoose from "mongoose";

const GalleryCategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, default: "" },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

GalleryCategorySchema.index({ isActive: 1, displayOrder: 1 });

GalleryCategorySchema.set("toJSON", {
  virtuals: true,
  transform: (_, ret) => {
    ret.id = ret._id.toString();
    delete ret.__v;
    return ret;
  },
});

export default mongoose.models.GalleryCategory ||
  mongoose.model("GalleryCategory", GalleryCategorySchema);
