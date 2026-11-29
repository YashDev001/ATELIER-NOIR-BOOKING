"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, MapPin, User, FileText, RotateCcw, Trash2 } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { REGEX } from "@/lib/validators";
import { Input, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";

const TRACKING_STEPS = ["PLACED", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"];

export default function AccountPage() {
  const [tab, setTab] = useState("orders");
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [profileForm, setProfileForm] = useState({ name: "", phone: "" });
  const [addressForm, setAddressForm] = useState({
    fullName: "",
    phone: "",
    line1: "",
    city: "",
    state: "",
    postalCode: "",
    isDefault: true,
  });
  const [returnModalOrder, setReturnModalOrder] = useState(null);
  const [returnReason, setReturnReason] = useState("");
  const [message, setMessage] = useState("");

  const loadData = async () => {
    const [pRes, oRes] = await Promise.all([
      fetch("/api/account/profile"),
      fetch("/api/orders"),
    ]);
    if (pRes.ok) {
      const pData = await pRes.json();
      setUser(pData.user);
      setProfileForm({ name: pData.user?.name || "", phone: pData.user?.phone || "" });
    }
    if (oRes.ok) {
      const oData = await oRes.json();
      setOrders(oData.orders || []);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    const res = await fetch("/api/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profileForm),
    });
    if (res.ok) {
      setMessage("Profile updated.");
      loadData();
    }
  };

  const addAddress = async (e) => {
    e.preventDefault();
    if (
      !REGEX.NAME.test(addressForm.fullName.trim()) ||
      !REGEX.PHONE.test(addressForm.phone.trim()) ||
      !REGEX.PIN_CODE.test(addressForm.postalCode.trim())
    ) {
      setMessage("Please enter a valid name, 10–13 digit phone, and 6-digit PIN code.");
      return;
    }
    const res = await fetch("/api/account/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(addressForm),
    });
    if (res.ok) {
      setAddressForm({
        fullName: "",
        phone: "",
        line1: "",
        city: "",
        state: "",
        postalCode: "",
        isDefault: false,
      });
      loadData();
    }
  };

  const deleteAddress = async (id) => {
    await fetch(`/api/account/profile?id=${id}`, { method: "DELETE" });
    loadData();
  };

  const submitReturn = async (e) => {
    e.preventDefault();
    if (!returnModalOrder) return;
    const res = await fetch(`/api/orders/${returnModalOrder.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "REQUEST_RETURN", returnReason }),
    });
    if (res.ok) {
      setReturnModalOrder(null);
      setReturnReason("");
      loadData();
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-10 border-b pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-neutral-500">
          Client Dashboard
        </p>
        <h1 className="mt-1 font-display text-3xl font-medium">
          Welcome, {user?.name || "Member"}
        </h1>
      </div>

      {/* Tabs */}
      <div className="mb-8 flex flex-wrap gap-3 border-b pb-4">
        <Button
          variant={tab === "orders" ? "default" : "outline"}
          size="sm"
          onClick={() => setTab("orders")}
        >
          <Package className="h-3.5 w-3.5" /> Orders ({orders.length})
        </Button>
        <Button
          variant={tab === "addresses" ? "default" : "outline"}
          size="sm"
          onClick={() => setTab("addresses")}
        >
          <MapPin className="h-3.5 w-3.5" /> Addresses
        </Button>
        <Button
          variant={tab === "profile" ? "default" : "outline"}
          size="sm"
          onClick={() => setTab("profile")}
        >
          <User className="h-3.5 w-3.5" /> Profile
        </Button>
      </div>

      {/* Orders Tab */}
      {tab === "orders" && (
        <div className="space-y-6">
          {orders.length === 0 ? (
            <div className="border border-dashed py-16 text-center text-sm text-neutral-600">
              You have not placed any orders yet.
            </div>
          ) : (
            orders.map((order) => {
              const stepIdx = TRACKING_STEPS.indexOf(order.orderStatus);
              return (
                <div key={order.id} className="border bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider">
                        Order #{order.orderNumber}
                      </p>
                      <p className="text-xs text-neutral-500">
                        Placed on {new Date(order.createdAt).toLocaleDateString("en-IN")} &middot;{" "}
                        {order.paymentMethod} ({order.paymentStatus})
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge>{order.orderStatus.replace(/_/g, " ")}</Badge>
                      {order.returnStatus !== "NONE" && (
                        <Badge variant="warning">Return: {order.returnStatus}</Badge>
                      )}
                      <span className="text-sm font-bold">{formatPrice(order.total)}</span>
                    </div>
                  </div>

                  {/* Live Order Tracking Timeline */}
                  {order.orderStatus !== "CANCELLED" && (
                    <div className="my-6">
                      <div className="flex flex-col gap-2.5 sm:grid sm:grid-cols-5 sm:gap-2">
                        {TRACKING_STEPS.map((step, i) => {
                          const completed = i <= stepIdx;
                          return (
                            <div
                              key={step}
                              className="flex items-center gap-3 sm:flex-col sm:items-center sm:gap-0 sm:text-center"
                            >
                              <div
                                className={`h-2.5 w-2.5 shrink-0 rounded-full sm:h-2 sm:w-full sm:rounded-none ${
                                  completed ? "bg-[#4F46E5]" : "bg-[#E5E7EB]"
                                }`}
                              />
                              <span
                                className={`text-xs font-medium uppercase tracking-wider sm:mt-2 sm:text-[10px] ${
                                  completed ? "font-semibold text-[#111827]" : "text-[#9CA3AF]"
                                }`}
                              >
                                {step.replace(/_/g, " ")}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                      {order.trackingId && (
                        <p className="mt-3 text-xs text-neutral-600">
                          Courier: <strong>{order.courierName}</strong> &middot; Tracking ID:{" "}
                          <strong>{order.trackingId}</strong>
                        </p>
                      )}
                    </div>
                  )}

                  {/* Items */}
                  <div className="divide-y">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between py-3 text-xs">
                        <div className="flex items-center gap-3">
                          {item.productImage && (
                            <img
                              src={item.productImage}
                              alt=""
                              className="h-12 w-10 object-cover bg-neutral-100"
                            />
                          )}
                          <div>
                            <p className="font-medium">{item.productName}</p>
                            <p className="text-neutral-500">
                              Size: {item.size} &middot; {item.colorName} &times; {item.quantity}
                            </p>
                          </div>
                        </div>
                        <span className="font-semibold">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-3 border-t pt-4">
                    <Link href={`/order-success/${order.id}`}>
                      <Button variant="outline" size="sm">
                        <FileText className="h-3.5 w-3.5" /> Invoice / Receipt
                      </Button>
                    </Link>
                    {order.orderStatus === "DELIVERED" && order.returnStatus === "NONE" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setReturnModalOrder(order)}
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Request Return / Exchange
                      </Button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Addresses Tab */}
      {tab === "addresses" && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            {user?.addresses?.map((addr) => (
              <div key={addr.id} className="flex justify-between border bg-white p-5 text-xs">
                <div>
                  <p className="font-semibold">{addr.fullName}</p>
                  <p className="mt-1 text-neutral-600">
                    {addr.line1}, {addr.city}, {addr.state} - {addr.postalCode}
                  </p>
                  <p className="mt-1 text-neutral-500">{addr.phone}</p>
                </div>
                <button
                  onClick={() => deleteAddress(addr.id)}
                  className="text-neutral-400 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={addAddress} className="space-y-4 border bg-white p-6 lg:col-span-6">
            <h3 className="text-xs font-semibold uppercase tracking-widest">
              Add New Address
            </h3>
            <Input
              placeholder="Full Name"
              value={addressForm.fullName}
              onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
              required
            />
            <Input
              placeholder="Phone"
              value={addressForm.phone}
              onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
              required
            />
            <Input
              placeholder="Address Line 1"
              value={addressForm.line1}
              onChange={(e) => setAddressForm({ ...addressForm, line1: e.target.value })}
              required
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Input
                placeholder="City"
                value={addressForm.city}
                onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                required
              />
              <Input
                placeholder="State"
                value={addressForm.state}
                onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                required
              />
              <Input
                placeholder="PIN Code"
                value={addressForm.postalCode}
                onChange={(e) =>
                  setAddressForm({ ...addressForm, postalCode: e.target.value })
                }
                required
              />
            </div>
            <Button type="submit" className="w-full">
              Save Address
            </Button>
          </form>
        </div>
      )}

      {/* Profile Tab */}
      {tab === "profile" && (
        <form onSubmit={saveProfile} className="max-w-md space-y-4 border bg-white p-6">
          <Input
            placeholder="Full Name"
            value={profileForm.name}
            onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
            required
          />
          <Input value={user?.email || ""} disabled />
          <Input
            placeholder="Phone"
            value={profileForm.phone}
            onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
          />
          <Button type="submit">Update Profile</Button>
          {message && <p className="text-xs text-emerald-700">{message}</p>}
        </form>
      )}

      {/* Return Modal */}
      <Modal
        open={Boolean(returnModalOrder)}
        onClose={() => setReturnModalOrder(null)}
        title={`Return / Exchange — #${returnModalOrder?.orderNumber}`}
      >
        <form onSubmit={submitReturn} className="space-y-4">
          <Textarea
            value={returnReason}
            onChange={(e) => setReturnReason(e.target.value)}
            placeholder="Reason for return or size exchange..."
            required
          />
          <Button type="submit" className="w-full">
            Submit Return Request
          </Button>
        </form>
      </Modal>
    </div>
  );
}
