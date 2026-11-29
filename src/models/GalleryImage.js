import mongoose from "mongoose";

const GalleryImageSchema = new mongoose.Schema(
  {
    title: { type: String, default: "", trim: true },
    description: { type: String, default: "" },
    imageUrl: { type: String, required: true },
    publicId: { type: String, default: "" },
    altText: { type: String, default: "" },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GalleryCategory",
      default: null,
      index: true,
    },
    isFeatured: { type: Boolean, default: false, index: true },
    displayOrder: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["PUBLISHED", "DRAFT"],
      default: "PUBLISHED",
      index: true,
    },
    sourceType: {
      type: String,
      enum: ["ADMIN", "CUSTOMER_REVIEW"],
      default: "ADMIN",
    },
    sourceReviewId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Review",
      default: null,
    },
  },
  { timestamps: true }
);

GalleryImageSchema.index({ status: 1, displayOrder: 1, createdAt: -1 });
GalleryImageSchema.index({ categoryId: 1, status: 1 });

GalleryImageSchema.set("toJSON", {
  virtuals: true,
  transform: (_, ret) => {
    ret.id = ret._id.toString();
    delete ret.__v;
    return ret;
  },
});

export default mongoose.models.GalleryImage ||
  mongoose.model("GalleryImage", GalleryImageSchema);
