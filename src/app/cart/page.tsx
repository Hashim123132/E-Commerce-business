"use client";

import Image from "next/image";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { Navbar } from "@/components";

export default function CartPage() {
  const { items, total, updateQuantity, removeItem } = useCartStore();

  const safeTotal = total ?? 0;
  const subtotal = safeTotal.toFixed(2);
  const delivery = 2.0;
  const grandTotal = (safeTotal + delivery).toFixed(2);

  return (
    <div className="flex flex-col min-h-screen bg-[#f9f9f9]">
      {/* ✅ Navbar at top */}
      <Navbar />

      {/* ✅ Main grows to fill space */}
      <main className="flex-1 max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-3 gap-10">
        <section className="lg:col-span-2">
          <h1 className="text-2xl font-semibold mb-6">Cart</h1>

          {items.length === 0 ? (
            <p className="text-gray-600">Your cart is empty.</p>
          ) : (
            <div className="space-y-6">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row bg-white p-5 rounded-2xl shadow-sm justify-between items-start sm:items-center"
                >
                  <div className="flex items-center gap-5">
                    <div className="relative w-28 h-28 rounded-xl overflow-hidden">
                      <Image
                        src={
                          item.image.startsWith("http")
                            ? item.image
                            : item.image.startsWith("/")
                            ? item.image
                            : `/${item.image}`
                        }
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Men&apos;s Shoes</p>
                      <h3 className="text-lg font-semibold">{item.name}</h3>
                      {item.size && (
                        <p className="text-sm text-gray-500 mt-1">
                          Size {item.size}
                        </p>
                      )}
                      <div className="flex items-center mt-3 border rounded-lg">
                        <button
                          className="px-3 py-1 text-lg"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                        >
                          −
                        </button>
                        <span className="px-3 py-1 text-sm font-medium">
                          {item.quantity}
                        </span>
                        <button
                          className="px-3 py-1 text-lg"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-5 mt-4 sm:mt-0">
                    <p className="text-lg font-semibold text-gray-800">
                      ${(item.price ?? 0).toFixed(2)}
                    </p>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-red-500 hover:text-red-600"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Summary */}
        <aside className="bg-white p-6 rounded-2xl shadow-sm h-fit">
          <h2 className="text-xl font-semibold mb-6">Summary</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>${subtotal}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Estimated Delivery & Handling</span>
              <span>${delivery.toFixed(2)}</span>
            </div>
            <hr className="my-3" />
            <div className="flex justify-between text-base font-semibold">
              <span>Total</span>
              <span>${grandTotal}</span>
            </div>
          </div>

          <Link
            href="/checkout"
            className="block mt-6 text-center bg-black text-white py-3 rounded-full hover:bg-gray-900 transition"
          >
            Proceed to Checkout
          </Link>
        </aside>
      </main>

      {/* ✅ Footer sticks at bottom */}
      <footer className="bg-black text-white text-sm py-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center px-6 gap-3">
          <p>© 2025 Nike, Inc. All Rights Reserved</p>
          <div className="flex gap-6">
            <Link href="#">Guides</Link>
            <Link href="#">Terms of Sale</Link>
            <Link href="#">Terms of Use</Link>
            <Link href="#">Nike Privacy Policy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
