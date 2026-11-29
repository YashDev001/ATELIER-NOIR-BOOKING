"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ShieldCheck, CreditCard, Banknote, Lock } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { calculateTotals, formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { REGEX } from "@/lib/validators";

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { items, coupon, discount, clearCart } = useCart();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("NEW");
  const [newAddress, setNewAddress] = useState({
    fullName: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
  });

  const [gstRequested, setGstRequested] = useState(false);
  const [gstNumber, setGstNumber] = useState("");
  const [saveAddress, setSaveAddress] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState("RAZORPAY");
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    fetch("/api/account/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.user?.addresses?.length > 0) {
          setAddresses(data.user.addresses);
          setSelectedAddressId(data.user.addresses[0].id);
        }
      });
  }, []);

  const totals = calculateTotals(items, discount);

  const getActiveAddress = () => {
    if (selectedAddressId !== "NEW") {
      return addresses.find((a) => a.id === selectedAddressId);
    }
    return newAddress;
  };

  const validateForm = () => {
    const errs = {};
    const address = getActiveAddress();
    if (!REGEX.NAME.test((address?.fullName || "").trim())) {
      errs.fullName = "Enter a valid full name (letters only, 2–60 chars)";
    }
    if (!REGEX.PHONE.test((address?.phone || "").trim())) {
      errs.phone = "Enter a valid 10–13 digit phone number";
    }
    if (!REGEX.ADDRESS_LINE.test((address?.line1 || "").trim())) {
      errs.line1 = "Enter a valid street address (min 4 characters)";
    }
    if (!REGEX.CITY_STATE.test((address?.city || "").trim())) {
      errs.city = "Enter a valid city name";
    }
    if (!REGEX.CITY_STATE.test((address?.state || "").trim())) {
      errs.state = "Enter a valid state name";
    }
    if (!REGEX.PIN_CODE.test((address?.postalCode || "").trim())) {
      errs.postalCode = "PIN code must be exactly 6 digits";
    }
    if (gstRequested && !REGEX.GSTIN.test((gstNumber || "").trim().toUpperCase())) {
      errs.gstNumber = "Enter a valid 15-character GSTIN (e.g. 27ABCDE1234F1Z5)";
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const finalizeOrder = async (paymentPayload = {}) => {
    const address = getActiveAddress();
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items,
        address,
        saveAddress: selectedAddressId === "NEW" ? saveAddress : false,
        couponCode: coupon?.code || null,
        paymentMethod,
        gstRequested,
        gstNumber,
        ...paymentPayload,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Order placement failed.");
    }
    clearCart();
    router.push(`/order-success/${data.order.id}`);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (!validateForm()) {
      setError("Please fix the highlighted fields before continuing.");
      return;
    }

    const address = getActiveAddress();
    setPlacing(true);
    setError("");

    try {
      if (paymentMethod === "COD") {
        await finalizeOrder();
        return;
      }

      const rpRes = await fetch("/api/checkout/razorpay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: totals.total }),
      });
      const rpData = await rpRes.json();
      if (!rpRes.ok) {
        throw new Error(rpData.error || "Could not start Razorpay checkout.");
      }

      if (typeof window === "undefined" || !window.Razorpay) {
        throw new Error("Razorpay SDK failed to load. Please refresh or use COD.");
      }

      const options = {
        key: rpData.keyId,
        amount: rpData.amount,
        currency: rpData.currency,
        name: "ATELIER NOIR",
        description: "Luxury Apparel Order",
        order_id: rpData.orderId,
        prefill: {
          name: address.fullName,
          email: session?.user?.email || "",
          contact: address.phone,
        },
        theme: { color: "#111111" },
        handler: async function (response) {
          try {
            await finalizeOrder({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
          } catch (err) {
            setError(err.message);
            setPlacing(false);
          }
        },
        modal: {
          ondismiss: () => setPlacing(false),
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err) {
      setError(err.message);
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-24 text-center">
        <h1 className="text-2xl font-bold text-[#111827]">Your Bag is Empty</h1>
        <p className="mt-2 text-sm text-[#6B7280]">
          Add items to your bag before proceeding to checkout.
        </p>
        <Button variant="brand" onClick={() => router.push("/shop")} className="mt-6">
          Return to Shop
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <div className="mb-8 flex items-center justify-between border-b border-[#E5E1DA] pb-6">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#777777]">
            Secure Checkout
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold text-[#111111] sm:text-4xl">
            Complete Your Order
          </h1>
        </div>
        <div className="hidden items-center gap-1.5 text-xs font-medium text-[#777777] sm:flex">
          <Lock className="h-4 w-4 text-[#111111]" /> Encrypted SSL Checkout
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]">
          {error}
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Shipping Address */}
          <section className="rounded-xl border border-[#E5E7EB] bg-white p-6">
            <h2 className="mb-4 text-base font-semibold text-[#111827]">
              1. Shipping Address
            </h2>

            {addresses.length > 0 && (
              <div className="mb-4 space-y-3">
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-sm border p-4 text-sm transition ${
                      selectedAddressId === addr.id
                        ? "border-[#111111] bg-[#F5F1E9]/60"
                        : "border-[#E5E1DA] hover:border-[#111111]/40"
                    }`}
                  >
                    <input
                      type="radio"
                      name="savedAddress"
                      checked={selectedAddressId === addr.id}
                      onChange={() => setSelectedAddressId(addr.id)}
                      className="mt-1 accent-[#111111]"
                    />
                    <div>
                      <p className="font-semibold text-[#111827]">{addr.fullName}</p>
                      <p className="text-[#4B5563]">
                        {addr.line1}, {addr.line2 ? `${addr.line2}, ` : ""}
                        {addr.city}, {addr.state} - {addr.postalCode}
                      </p>
                      <p className="mt-0.5 text-xs text-[#6B7280]">Phone: {addr.phone}</p>
                    </div>
                  </label>
                ))}

                <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-[#111827]">
                  <input
                    type="radio"
                    name="savedAddress"
                    checked={selectedAddressId === "NEW"}
                    onChange={() => setSelectedAddressId("NEW")}
                    className="accent-[#111111]"
                  />
                  Deliver to a new address
                </label>
              </div>
            )}

            {selectedAddressId === "NEW" && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Input
                    placeholder="Full Name"
                    value={newAddress.fullName}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, fullName: e.target.value })
                    }
                  />
                  {fieldErrors.fullName && (
                    <p className="mt-1 text-xs text-[#DC2626]">{fieldErrors.fullName}</p>
                  )}
                </div>
                <div>
                  <Input
                    placeholder="Phone Number"
                    value={newAddress.phone}
                    onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                  />
                  {fieldErrors.phone && (
                    <p className="mt-1 text-xs text-[#DC2626]">{fieldErrors.phone}</p>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <Input
                    placeholder="Address Line 1"
                    value={newAddress.line1}
                    onChange={(e) => setNewAddress({ ...newAddress, line1: e.target.value })}
                  />
                  {fieldErrors.line1 && (
                    <p className="mt-1 text-xs text-[#DC2626]">{fieldErrors.line1}</p>
                  )}
                </div>
                <Input
                  placeholder="Apartment / Landmark (Optional)"
                  className="sm:col-span-2"
                  value={newAddress.line2}
                  onChange={(e) => setNewAddress({ ...newAddress, line2: e.target.value })}
                />
                <div>
                  <Input
                    placeholder="City"
                    value={newAddress.city}
                    onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                  />
                  {fieldErrors.city && (
                    <p className="mt-1 text-xs text-[#DC2626]">{fieldErrors.city}</p>
                  )}
                </div>
                <div>
                  <Input
                    placeholder="State"
                    value={newAddress.state}
                    onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                  />
                  {fieldErrors.state && (
                    <p className="mt-1 text-xs text-[#DC2626]">{fieldErrors.state}</p>
                  )}
                </div>
                <div>
                  <Input
                    placeholder="Postal Code (PIN)"
                    value={newAddress.postalCode}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, postalCode: e.target.value })
                    }
                  />
                  {fieldErrors.postalCode && (
                    <p className="mt-1 text-xs text-[#DC2626]">{fieldErrors.postalCode}</p>
                  )}
                </div>
                <div className="sm:col-span-2 pt-1">
                  <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#374151]">
                    <input
                      type="checkbox"
                      checked={saveAddress}
                      onChange={(e) => setSaveAddress(e.target.checked)}
                      className="h-4 w-4 rounded-sm accent-[#111111]"
                    />
                    Save this address to my account for future orders
                  </label>
                </div>
              </div>
            )}
          </section>

          {/* GST Invoice */}
          <section className="rounded-xl border border-[#E5E7EB] bg-white p-6">
            <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-[#111827]">
              <input
                type="checkbox"
                checked={gstRequested}
                onChange={(e) => setGstRequested(e.target.checked)}
                className="h-4 w-4 rounded-sm accent-[#111111]"
              />
              Request Business GST Invoice
            </label>
            {gstRequested && (
              <div className="mt-4">
                <Input
                  placeholder="Enter 15-digit GSTIN (e.g. 27ABCDE1234F1Z5)"
                  value={gstNumber}
                  onChange={(e) => setGstNumber(e.target.value.toUpperCase())}
                />
                {fieldErrors.gstNumber && (
                  <p className="mt-1 text-xs text-[#DC2626]">{fieldErrors.gstNumber}</p>
                )}
              </div>
            )}
          </section>

          {/* Payment Method */}
          <section className="rounded-xl border border-[#E5E7EB] bg-white p-6">
            <h2 className="mb-4 text-base font-semibold text-[#111827]">
              2. Payment Method
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMethod("RAZORPAY")}
                className={`flex items-center gap-3 rounded-sm border p-4 text-left transition ${
                  paymentMethod === "RAZORPAY"
                    ? "border-[#111111] bg-[#F5F1E9]/60 ring-1 ring-[#111111]"
                    : "border-[#E5E1DA] hover:border-[#111111]/40"
                }`}
              >
                <CreditCard className="h-5 w-5 text-[#111111]" />
                <div>
                  <p className="text-sm font-medium text-[#111111]">Razorpay Secure</p>
                  <p className="text-xs text-[#777777]">UPI, Cards, Netbanking</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("COD")}
                className={`flex items-center gap-3 rounded-sm border p-4 text-left transition ${
                  paymentMethod === "COD"
                    ? "border-[#111111] bg-[#F5F1E9]/60 ring-1 ring-[#111111]"
                    : "border-[#E5E1DA] hover:border-[#111111]/40"
                }`}
              >
                <Banknote className="h-5 w-5 text-[#111111]" />
                <div>
                  <p className="text-sm font-medium text-[#111111]">Cash on Delivery</p>
                  <p className="text-xs text-[#777777]">Pay upon arrival</p>
                </div>
              </button>
            </div>
          </section>
        </div>

        {/* Sticky Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-sm border border-[#E5E1DA] bg-white p-6">
            <h2 className="mb-4 border-b border-[#E5E7EB] pb-3 text-base font-semibold text-[#111827]">
              Order Summary
            </h2>
            <div className="max-h-72 divide-y divide-[#E5E7EB] overflow-y-auto">
              {items.map((item) => (
                <div key={item.variantId} className="flex justify-between py-3 text-sm">
                  <div>
                    <p className="font-medium text-[#111827]">{item.productName}</p>
                    <p className="text-xs text-[#6B7280]">
                      {item.size} / {item.colorName} &times;{" "}
                      <span className="tabular-nums">{item.quantity}</span>
                    </p>
                  </div>
                  <span className="tabular-nums font-semibold text-[#111827]">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2 border-t border-[#E5E7EB] pt-4 text-sm">
              <div className="flex justify-between text-[#6B7280]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatPrice(totals.subtotal)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-[#047857]">
                  <span>Discount ({coupon?.code})</span>
                  <span className="tabular-nums">-{formatPrice(totals.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6B7280]">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {totals.shippingFee === 0 ? "FREE" : formatPrice(totals.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-[#6B7280]">
                <span>Estimated GST (12%)</span>
                <span className="tabular-nums">{formatPrice(totals.tax)}</span>
              </div>
              <div className="flex justify-between border-t border-[#E5E7EB] pt-3 text-base font-bold text-[#111827]">
                <span>Total Payable</span>
                <span className="tabular-nums">{formatPrice(totals.total)}</span>
              </div>
            </div>

            <Button
              type="submit"
              variant="brand"
              size="lg"
              className="mt-6 w-full"
              disabled={placing}
            >
              {placing
                ? "Processing..."
                : paymentMethod === "COD"
                ? `Place COD Order (${formatPrice(totals.total)})`
                : `Pay Now (${formatPrice(totals.total)})`}
            </Button>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-[#6B7280]">
              <ShieldCheck className="h-4 w-4 text-[#047857]" /> 256-bit Encrypted Checkout
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
