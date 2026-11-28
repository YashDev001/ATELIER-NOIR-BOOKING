"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import ProductCard from "@/components/store/ProductCard";
import { Button } from "@/components/ui/Button";

export default function WishlistPage() {
  const { data: session, status } = useSession();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      setLoading(false);
      return;
    }
    if (status === "authenticated") {
      fetch("/api/wishlist")
        .then((r) => r.json())
        .then((d) => setItems(d.items || []))
        .finally(() => setLoading(false));
    }
  }, [status]);

  if (status === "unauthenticated") {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1 className="font-display text-3xl font-medium">Your Wishlist</h1>
        <p className="mt-3 text-sm text-neutral-600">
          Sign in to save your favorite pieces across devices.
        </p>
        <Link href="/login" className="mt-6 inline-block">
          <Button>Sign In</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="mb-10 border-b pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-neutral-500">
          Saved Pieces
        </p>
        <h1 className="mt-1 font-display text-3xl font-medium">Wishlist</h1>
      </div>

      {loading ? (
        <p className="text-sm text-neutral-500">Loading saved items...</p>
      ) : items.length === 0 ? (
        <div className="border border-dashed py-20 text-center">
          <p className="text-sm text-neutral-600">Your wishlist is currently empty.</p>
          <Link href="/shop" className="mt-4 inline-block">
            <Button variant="outline">Explore Collection</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((w) => (
            <ProductCard key={w.id} product={w.product} initialWishlisted={true} />
          ))}
        </div>
      )}
    </div>
  );
}
