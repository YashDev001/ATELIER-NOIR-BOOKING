"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Printer } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

export default function OrderSuccessPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    if (id) {
      fetch(`/api/orders/${id}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => setOrder(d?.order || null));
    }
  }, [id]);

  if (!order) {
    return <div className="mx-auto max-w-3xl px-6 py-20 text-sm">Loading receipt...</div>;
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-14">
      <div className="no-print mb-8 flex flex-col items-center text-center">
        <CheckCircle2 className="h-12 w-12 text-emerald-700" />
        <h1 className="mt-4 font-display text-3xl font-medium">Order Confirmed</h1>
        <p className="mt-2 text-sm text-neutral-600">
          Thank you for shopping with Atelier Noir. A confirmation email has been sent to{" "}
          {order.user?.email}.
        </p>
      </div>

      {/* Printable Invoice */}
      <div className="border bg-white p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-6">
          <div>
            <p className="font-display text-xl font-semibold tracking-[0.2em]">
              ATELIER NOIR
            </p>
            <p className="mt-1 text-xs text-neutral-500">Tax Invoice / Order Receipt</p>
          </div>
          <div className="text-right text-xs">
            <p className="font-semibold">Order #{order.orderNumber}</p>
            <p className="text-neutral-500">
              {new Date(order.createdAt).toLocaleDateString("en-IN")}
            </p>
            <p className="mt-1 uppercase">
              {order.paymentMethod} &middot; {order.paymentStatus}
            </p>
          </div>
        </div>

        <div className="my-6 grid grid-cols-1 gap-6 text-xs sm:grid-cols-2">
          <div>
            <p className="mb-1 font-semibold uppercase tracking-wider">Billed & Shipped To</p>
            <p>{order.addressSnapshot?.fullName}</p>
            <p className="text-neutral-600">{order.addressSnapshot?.line1}</p>
            <p className="text-neutral-600">
              {order.addressSnapshot?.city}, {order.addressSnapshot?.state} -{" "}
              {order.addressSnapshot?.postalCode}
            </p>
            <p className="text-neutral-600">Phone: {order.addressSnapshot?.phone}</p>
          </div>
          {order.gstRequested && (
            <div>
              <p className="mb-1 font-semibold uppercase tracking-wider">GST Details</p>
              <p>GSTIN: {order.gstNumber}</p>
            </div>
          )}
        </div>

        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-y bg-neutral-50 uppercase tracking-wider">
              <th className="py-2.5 px-2">Item</th>
              <th className="py-2.5 px-2">Variant</th>
              <th className="py-2.5 px-2">Qty</th>
              <th className="py-2.5 px-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {order.items.map((item) => (
              <tr key={item.id}>
                <td className="py-3 px-2 font-medium">{item.productName}</td>
                <td className="py-3 px-2 text-neutral-600">
                  {item.size} / {item.colorName}
                </td>
                <td className="py-3 px-2">{item.quantity}</td>
                <td className="py-3 px-2 text-right">
                  {formatPrice(item.price * item.quantity)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-6 ml-auto max-w-xs space-y-1.5 text-xs">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Discount</span>
              <span>-{formatPrice(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Shipping</span>
            <span>{order.shippingFee === 0 ? "FREE" : formatPrice(order.shippingFee)}</span>
          </div>
          <div className="flex justify-between">
            <span>GST (12%)</span>
            <span>{formatPrice(order.tax)}</span>
          </div>
          <div className="flex justify-between border-t pt-2 text-sm font-bold">
            <span>Total Paid</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>
      </div>

      <div className="no-print mt-8 flex flex-wrap justify-center gap-4">
        <Button variant="outline" onClick={() => window.print()}>
          <Printer className="h-4 w-4" /> Download / Print PDF Invoice
        </Button>
        <Link href="/account">
          <Button>Track Order in Account</Button>
        </Link>
      </div>
    </div>
  );
}
