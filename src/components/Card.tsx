"use client";

import { useEffect, useState } from "react";
import { useCartStore } from "@/store/cart";
import Image from "next/image";
import Link from "next/link";

export type BadgeTone = "red" | "green" | "orange";

export interface CardProps {
  title: string;
  description?: string;
  subtitle?: string;
  meta?: string | string[];
  imageSrc: string;
  imageAlt?: string;
  price?: string | number;
  href?: string;
  badge?: { label: string; tone?: BadgeTone };
  className?: string;
}

const FALLBACK_IMAGE = "/shoes/shoe-1.jpg";

const toneToBg: Record<BadgeTone, string> = {
  red: "text-red-500 dark:text-red-400",
  green: "text-green-500 dark:text-green-400",
  orange: "text-orange-500 dark:text-orange-400",
};

export default function Card({
  title,
  description,
  subtitle,
  meta,
  imageSrc,
  imageAlt = title,
  price,
  href,
  badge,
  className = "",
}: CardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const [displayImage, setDisplayImage] = useState(imageSrc || FALLBACK_IMAGE);

  useEffect(() => {
    setDisplayImage(imageSrc || FALLBACK_IMAGE);
  }, [imageSrc]);

  const displayPrice =
    price === undefined
      ? undefined
      : typeof price === "number"
        ? `$${price.toFixed(2)}`
        : price;

  const content = (
    <article className={`group overflow-hidden rounded-xl ${className}`}>
      <div className="relative aspect-square overflow-hidden bg-light-200">
        <Image
          src={displayImage}
          alt={imageAlt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          onError={() => {
            if (displayImage !== FALLBACK_IMAGE) {
              setDisplayImage(FALLBACK_IMAGE);
            }
          }}
        />

        {badge && (
          <span className={`absolute left-3 top-3 z-10 text-sm font-medium ${toneToBg[badge.tone ?? "red"]}`}>
            {badge.label}
          </span>
        )}
      </div>

      <div className="space-y-2 p-4">
        <h3 className="text-body-medium text-dark-900">{title}</h3>

        {description && (
          <p className="text-body text-dark-700">{description}</p>
        )}

        {subtitle && (
          <p className="text-caption text-dark-700">{subtitle}</p>
        )}

        {meta && (
          <p className="text-caption text-dark-700">
            {Array.isArray(meta) ? meta.join(" · ") : meta}
          </p>
        )}

        {displayPrice && (
          <p className="text-body-medium text-dark-900">{displayPrice}</p>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();

            addItem({
              id: title,
              name: title,
              price: typeof price === "number" ? price : Number(price) || 0,
              image: displayImage,
            });
          }}
          className="mt-2 w-full rounded-full bg-dark-900 px-4 py-3 text-body-medium text-light-100 transition hover:opacity-90"
        >
          Add to Cart
        </button>
      </div>
    </article>
  );

  return href ? <Link href={href}>{content}</Link> : content;
}
