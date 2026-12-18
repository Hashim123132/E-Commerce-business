"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion"; // npm install framer-motion

interface Banner {
  id: number;
  title: string;
  subtitle?: string;
  imageUrl: string;
  link?: string;
}

interface Product {
  id: number;
  name: string;
  price: number;
  imageUrl: string;
}

export default function HeroCarousel() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/banners");
        if (!res.ok) throw new Error("Failed to load banners/products");
        const { banners, products } = await res.json();
        setBanners(banners);
        setProducts(products);
      } catch (error) {
        console.error(error);
      }
    }
    fetchData();
  }, []);

  // ⏱ Auto-slide banners
  useEffect(() => {
    if (banners.length === 0) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % banners.length), 5000);
    return () => clearInterval(timer);
  }, [banners]);

  // 🟩 CASE 1: Show banners (main carousel)
  if (banners.length > 0) {
    
    const banner = banners[index];
    
    return (
<section className="relative w-full h-[300px] md:h-[500px] overflow-hidden rounded-2xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={banner.id}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0"
          >
            <Image
              src={banner.imageUrl}
              alt={banner.title}
              fill
              priority
              className="object-cover"
            />
            <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-center px-4">
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-3">{banner.title}</h2>
              {banner.subtitle && (
                <p className="text-lg text-gray-200 mb-6">{banner.subtitle}</p>
              )}
              {banner.link && (
                <Link
                  href={banner.link}
                  className="px-6 py-3 bg-white text-gray-900 rounded-full font-semibold hover:bg-gray-200 transition"
                >
                  Shop Now
                </Link>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </section>
    );
  }

  // 🟦 CASE 2: Fallback — show featured products
  if (products.length > 0) {
    return (
      <section className="max-w-7xl mx-auto px-4 py-12">
        <h2 className="text-2xl md:text-3xl font-bold mb-6 text-center">
          Featured Products
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((p) => (
            <div
              key={p.id}
              className="group bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden shadow hover:shadow-lg transition"
            >
              <div className="relative h-56 w-full">
                <Image
                  src={p.imageUrl}
                  alt={p.name}
                  fill
                  className="object-contain group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-4">
                <h3 className="font-semibold mb-1">{p.name}</h3>
                <p className="text-gray-500 dark:text-gray-400">${p.price}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  // 🟥 CASE 3: Nothing available
  return (
    <section className="h-[400px] flex items-center justify-center bg-gray-100 dark:bg-zinc-900">
      <p className="text-gray-700 dark:text-gray-300">No banners or featured products yet</p>
    </section>
  );
}