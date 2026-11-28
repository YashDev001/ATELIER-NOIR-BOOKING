import mongoose from "mongoose";

const OrderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  variantId: { type: String },
  productName: { type: String, required: true },
  productImage: { type: String, default: "" },
  size: { type: String, required: true },
  colorName: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true },
});

const OrderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    addressSnapshot: { type: mongoose.Schema.Types.Mixed, required: true },
    gstRequested: { type: Boolean, default: false },
    gstNumber: { type: String, default: null },
    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    shippingFee: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    total: { type: Number, required: true },
    couponCode: { type: String, default: null },
    paymentMethod: { type: String, enum: ["RAZORPAY", "COD"], required: true },
    paymentStatus: {
      type: String,
      enum: ["PENDING", "PAID", "FAILED", "REFUNDED"],
      default: "PENDING",
    },
    razorpayOrderId: { type: String, default: null },
    razorpayPaymentId: { type: String, default: null },
    orderStatus: {
      type: String,
      enum: ["PLACED", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"],
      default: "PLACED",
      index: true,
    },
    courierName: { type: String, default: null },
    trackingId: { type: String, default: null },
    returnStatus: {
      type: String,
      enum: ["NONE", "REQUESTED", "APPROVED", "REJECTED", "REFUNDED"],
      default: "NONE",
    },
    returnReason: { type: String, default: null },
    items: [OrderItemSchema],
  },
  { timestamps: true }
);

OrderSchema.index({ createdAt: -1 });

OrderSchema.set("toJSON", {
  virtuals: true,
  transform: (_, ret) => {
    ret.id = ret._id.toString();
    if (Array.isArray(ret.items)) {
      ret.items = ret.items.map((i) => ({ ...i, id: i._id.toString() }));
    }
    delete ret.__v;
    return ret;
  },
});

export default mongoose.models.Order || mongoose.model("Order", OrderSchema);
