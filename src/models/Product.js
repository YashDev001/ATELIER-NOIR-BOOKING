import mongoose from "mongoose";

const VariantSchema = new mongoose.Schema({
  size: { type: String, required: true },
  colorName: { type: String, required: true },
  colorHex: { type: String, required: true },
  sku: { type: String, required: true },
  stock: { type: Number, default: 0 },
});

const ProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },
    fabric: { type: String, default: "" },
    careInstructions: { type: String, default: "" },
    category: {
      type: String,
      enum: ["MEN", "WOMEN", "STREETWEAR", "ACCESSORIES"],
      required: true,
      index: true,
    },
    price: { type: Number, required: true, index: true },
    compareAtPrice: { type: Number, default: null },
    images: [{ type: String }],
    status: {
      type: String,
      enum: ["ACTIVE", "DRAFT"],
      default: "ACTIVE",
      index: true,
    },
    isTrending: { type: Boolean, default: false, index: true },
    isFeatured: { type: Boolean, default: false },
    variants: [VariantSchema],
  },
  { timestamps: true }
);

ProductSchema.set("toJSON", {
  virtuals: true,
  transform: (_, ret) => {
    ret.id = ret._id.toString();
    if (Array.isArray(ret.variants)) {
      ret.variants = ret.variants.map((v) => ({ ...v, id: v._id.toString() }));
    }
    delete ret.__v;
    return ret;
  },
});

export default mongoose.models.Product || mongoose.model("Product", ProductSchema);
