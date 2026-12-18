"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCartStore } from "@/store/cart";
import { ThemeToggle } from "@/components/theme-toggle";

const NAV_LINKS = [
  { label: "Men", href: "/products?gender=men" },
  { label: "Women", href: "/products?gender=women" },
  { label: "Kids", href: "/products?gender=unisex" },
  { label: "Collections", href: "/collections" },
  { label: "Contact", href: "/contact" },
] as const;

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const cartCount = useCartStore((state) =>
    state.items.reduce((total, item) => total + item.quantity, 0)
  );

  return (
    <header className="sticky top-0 z-50 transition-all duration-300">
      <nav
        className="mx-auto flex h-16  items-center justify-between px-4 sm:px-6 lg:px-8
        bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md
        text-black dark:text-white border-gray-200 dark:border-zinc-700
        transition-colors duration-300 rounded-2xl "
      >
        <Link href="/" aria-label="Nike Home" className="flex items-center">
          <Image
            src="/logo.svg"
            alt="Nike"
            width={28}
            height={28}
            priority
            className="invert dark:invert-0 transition-all duration-300"
          />
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="text-body text-black dark:text-gray-300 hover:text-gray-700 dark:hover:text-white transition-colors"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-6 md:flex">
          <button className="text-body text-black dark:text-gray-300 hover:text-gray-700 dark:hover:text-white transition-colors">
            Search
          </button>
          <Link
            href="/cart"
            className="text-body text-black dark:text-gray-300 hover:text-gray-700 dark:hover:text-white transition-colors"
          >
            My Cart ({cartCount})
          </Link>
          <ThemeToggle />
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-md p-2 md:hidden text-black dark:text-white"
          aria-controls="mobile-menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">Toggle navigation</span>
          <div className="space-y-1">
            <span className="block h-0.5 w-6 bg-current"></span>
            <span className="block h-0.5 w-6 bg-current"></span>
            <span className="block h-0.5 w-6 bg-current"></span>
          </div>
        </button>
      </nav>

      <div
        id="mobile-menu"
        className={`border-t border-gray-200 dark:border-zinc-700 md:hidden 
        bg-white dark:bg-zinc-900 transition-all duration-300 ${open ? "block" : "hidden"}`}
      >
        <ul className="space-y-2 px-4 py-3">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="block py-2 text-body text-black dark:text-gray-300 hover:text-gray-700 dark:hover:text-white transition-colors"
                onClick={() => setOpen(false)}
              >
                {l.label}
              </Link>
            </li>
          ))}
          <li className="flex items-center justify-between pt-2">
            <button className="text-body text-black dark:text-gray-300 hover:text-gray-700 dark:hover:text-white transition-colors">
              Search
            </button>
            <Link
              href="/cart"
              className="text-body text-black dark:text-gray-300 hover:text-gray-700 dark:hover:text-white transition-colors"
              onClick={() => setOpen(false)}
            >
              My Cart ({cartCount})
            </Link>
          </li>
          <li>
            <ThemeToggle />
          </li>
        </ul>
      </div>
    </header>
  );
}
