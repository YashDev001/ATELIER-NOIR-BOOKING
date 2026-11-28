import mongoose from "mongoose";

const WishlistItemSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  },
  { timestamps: true }
);

WishlistItemSchema.index({ userId: 1, productId: 1 }, { unique: true });

WishlistItemSchema.set("toJSON", {
  virtuals: true,
  transform: (_, ret) => {
    ret.id = ret._id.toString();
    delete ret.__v;
    return ret;
  },
});

export default mongoose.models.WishlistItem || mongoose.model("WishlistItem", WishlistItemSchema);
