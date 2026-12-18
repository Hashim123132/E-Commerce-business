"use server";

import {
  and, asc, count, desc, eq, ilike, inArray, isNull, or, sql,
  type SQL,
} from "drizzle-orm";
import { db } from "@/lib/db";
import {
  brands, categories, productImages, productVariants, products,
  colors, users, reviews,
} from "@/lib/db/schema";
import type { NormalizedProductFilters } from "@/lib/utils/query";

type SelectProduct = typeof products.$inferSelect;
type SelectVariant = typeof productVariants.$inferSelect;
type SelectProductImage = typeof productImages.$inferSelect;
type SelectBrand = typeof brands.$inferSelect;
type SelectCategory = typeof categories.$inferSelect;
type SelectColor = typeof colors.$inferSelect;

type ProductListItem = {
  id: string;
  name: string;
  imageUrl: string | null;
  minPrice: number | null;
  maxPrice: number | null;
  createdAt: Date;
  subtitle?: string | null;
};

export type GetAllProductsResult = {
  products: ProductListItem[];
  totalCount: number;
};

export async function getAllProducts(
  filters: NormalizedProductFilters,
): Promise<GetAllProductsResult> {
  const conds: SQL[] = [eq(products.isPublished, true)];

  if (filters.search) {
    const pattern = `%${filters.search}%`;
    conds.push(
      or(
        ilike(products.name, pattern),
        ilike(products.description, pattern),
      )!,
    );
  }

  if (filters.brandSlugs.length) {
    conds.push(inArray(brands.slug, filters.brandSlugs));
  }

  if (filters.categorySlugs.length) {
    conds.push(inArray(categories.slug, filters.categorySlugs));
  }

  const hasColor = filters.colorSlugs.length > 0;
  const hasPrice =
    filters.priceMin !== undefined ||
    filters.priceMax !== undefined ||
    filters.priceRanges.length > 0;

  const variantConds: SQL[] = [];

  if (hasColor) {
    variantConds.push(
      inArray(
        productVariants.colorId,
        db.select({ id: colors.id })
          .from(colors)
          .where(inArray(colors.slug, filters.colorSlugs)),
      ),
    );
  }

  if (hasPrice) {
    const priceBounds: SQL[] = [];

    for (const [min, max] of filters.priceRanges) {
      const conditions: SQL[] = [];
      if (min !== undefined) {
        conditions.push(sql`${productVariants.price}::numeric >= ${min}`);
      }
      if (max !== undefined) {
        conditions.push(sql`${productVariants.price}::numeric <= ${max}`);
      }
      if (conditions.length) priceBounds.push(and(...conditions)!);
    }

    const conditions: SQL[] = [];
    if (filters.priceMin !== undefined) {
      conditions.push(sql`${productVariants.price}::numeric >= ${filters.priceMin}`);
    }
    if (filters.priceMax !== undefined) {
      conditions.push(sql`${productVariants.price}::numeric <= ${filters.priceMax}`);
    }
    if (conditions.length) priceBounds.push(and(...conditions)!);

    if (priceBounds.length) variantConds.push(or(...priceBounds)!);
  }

  const variantJoin = db
    .select({
      productId: productVariants.productId,
      price: sql<number>`${productVariants.price}::numeric`.as("price"),
    })
    .from(productVariants)
    .where(variantConds.length ? and(...variantConds) : undefined)
    .as("v");

  const imagesJoin = db
    .select({
      productId: productImages.productId,
      url: productImages.url,
      rn: sql<number>`
        row_number() over (
          partition by ${productImages.productId}
          order by ${productImages.isPrimary} desc, ${productImages.sortOrder} asc
        )
      `.as("rn"),
    })
    .from(productImages)
    .as("pi");

  const baseWhere = and(...conds);

  const primaryOrder =
    filters.sort === "price_asc"
      ? asc(sql`min("v"."price")`)
      : filters.sort === "price_desc"
        ? desc(sql`max("v"."price")`)
        : desc(products.createdAt);

  const page = Math.max(1, filters.page);
  const limit = Math.max(1, Math.min(filters.limit, 60));

  const rows = await db
    .select({
      id: products.id,
      name: products.name,
      createdAt: products.createdAt,
      minPrice: sql<number | null>`min("v"."price")`,
      maxPrice: sql<number | null>`max("v"."price")`,
      imageUrl: sql<string | null>`
        max(case when "pi"."rn" = 1 then "pi"."url" else null end)
      `,
    })
    .from(products)
    .leftJoin(variantJoin, eq(variantJoin.productId, products.id))
    .leftJoin(imagesJoin, eq(imagesJoin.productId, products.id))
    .leftJoin(brands, eq(brands.id, products.brandId))
    .leftJoin(categories, eq(categories.id, products.categoryId))
    .where(baseWhere)
    .groupBy(products.id, products.name, products.createdAt)
    .orderBy(primaryOrder, desc(products.createdAt), asc(products.id))
    .limit(limit)
    .offset((page - 1) * limit);

  const countRows = await db
    .select({ cnt: count(sql<number>`distinct ${products.id}`) })
    .from(products)
    .leftJoin(brands, eq(brands.id, products.brandId))
    .leftJoin(categories, eq(categories.id, products.categoryId))
    .where(baseWhere);

  return {
    products: rows.map((r) => ({
      id: r.id,
      name: r.name,
      imageUrl: r.imageUrl,
      minPrice: r.minPrice === null ? null : Number(r.minPrice),
      maxPrice: r.maxPrice === null ? null : Number(r.maxPrice),
      createdAt: r.createdAt,
      subtitle: null,
    })),
    totalCount: countRows[0]?.cnt ?? 0,
  };
}

export type FullProduct = {
  product: SelectProduct & {
    brand: SelectBrand | null;
    category: SelectCategory | null;
  };
  variants: Array<SelectVariant & {
    color: SelectColor | null;
  }>;
  images: SelectProductImage[];
};

export async function getProduct(productId: string): Promise<FullProduct | null> {
  const rows = await db
    .select({
      productId: products.id,
      productName: products.name,
      productDescription: products.description,
      productBrandId: products.brandId,
      productCategoryId: products.categoryId,
      isPublished: products.isPublished,
      isFeatured: products.isfeatured,
      isActive: products.isactive,
      defaultVariantId: products.defaultVariantId,
      productCreatedAt: products.createdAt,
      productUpdatedAt: products.updatedAt,

      brandId: brands.id,
      brandName: brands.name,
      brandSlug: brands.slug,
      brandLogoUrl: brands.logoUrl,

      categoryId: categories.id,
      categoryName: categories.name,
      categorySlug: categories.slug,
      categoryParentId: categories.parentId,

      variantId: productVariants.id,
      variantSku: productVariants.sku,
      variantPrice: productVariants.price,
      variantSalePrice: productVariants.salePrice,
      variantColorId: productVariants.colorId,
      variantInStock: productVariants.inStock,
      variantWeight: productVariants.weight,
      variantDimensions: productVariants.dimensions,
      variantCreatedAt: productVariants.createdAt,
      variantIsActive: productVariants.isActive,

      colorId: colors.id,
      colorName: colors.name,
      colorSlug: colors.slug,
      colorHex: colors.hexCode,

      imageId: productImages.id,
      imageUrl: productImages.url,
      imageIsPrimary: productImages.isPrimary,
      imageSortOrder: productImages.sortOrder,
      imageVariantId: productImages.variantId,
    })
    .from(products)
    .leftJoin(brands, eq(brands.id, products.brandId))
    .leftJoin(categories, eq(categories.id, products.categoryId))
    .leftJoin(productVariants, eq(productVariants.productId, products.id))
    .leftJoin(colors, eq(colors.id, productVariants.colorId))
    .leftJoin(productImages, eq(productImages.productId, products.id))
    .where(eq(products.id, productId));

  if (!rows.length) return null;

  const head = rows[0];

  const product: FullProduct["product"] = {
    id: head.productId,
    name: head.productName,
    description: head.productDescription,
    brandId: head.productBrandId,
    categoryId: head.productCategoryId,
    isPublished: head.isPublished,
    isfeatured: head.isFeatured,
    isactive: head.isActive,
    defaultVariantId: head.defaultVariantId,
    createdAt: head.productCreatedAt,
    updatedAt: head.productUpdatedAt,
    brand: head.brandId
      ? {
          id: head.brandId,
          name: head.brandName!,
          slug: head.brandSlug!,
          logoUrl: head.brandLogoUrl,
        }
      : null,
    category: head.categoryId
      ? {
          id: head.categoryId,
          name: head.categoryName!,
          slug: head.categorySlug!,
          parentId: head.categoryParentId,
        }
      : null,
  };

  const variantsMap = new Map<string, FullProduct["variants"][number]>();
  const imagesMap = new Map<string, SelectProductImage>();

  for (const r of rows) {
    if (r.variantId && !variantsMap.has(r.variantId)) {
      variantsMap.set(r.variantId, {
        id: r.variantId,
        productId: head.productId,
        sku: r.variantSku!,
        price: r.variantPrice ?? "0",

        salePrice: r.variantSalePrice,
        colorId: r.variantColorId,
        inStock: r.variantInStock!,
        weight: r.variantWeight,
        dimensions: r.variantDimensions,
        createdAt: r.variantCreatedAt!,
        isActive: r.variantIsActive ?? true,
        color: r.colorId
          ? {
              id: r.colorId,
              name: r.colorName!,
              slug: r.colorSlug!,
              hexCode: r.colorHex!,
            }
          : null,
      });
    }

    if (r.imageId && !imagesMap.has(r.imageId)) {
      imagesMap.set(r.imageId, {
        id: r.imageId,
        productId: head.productId,
        variantId: r.imageVariantId,
        url: r.imageUrl!,
        sortOrder: r.imageSortOrder ?? 0,
        isPrimary: r.imageIsPrimary ?? false,
      });
    }
  }

  return {
    product,
    variants: Array.from(variantsMap.values()),
    images: Array.from(imagesMap.values()),
  };
}

export type Review = {
  id: string;
  author: string;
  rating: number;
  title?: string;
  content: string;
  createdAt: string;
};

export type RecommendedProduct = {
  id: string;
  title: string;
  price: number | null;
  imageUrl: string;
};

export async function getProductReviews(productId: string): Promise<Review[]> {
  const rows = await db
    .select({
      id: reviews.id,
      rating: reviews.rating,
      comment: reviews.comment,
      createdAt: reviews.createdAt,
      authorName: users.name,
      authorEmail: users.email,
    })
    .from(reviews)
    .innerJoin(users, eq(users.id, reviews.userId))
    .where(eq(reviews.productId, productId))
    .orderBy(desc(reviews.createdAt))
    .limit(10);

  return rows.map((r) => ({
    id: r.id,
    author: r.authorName?.trim() || r.authorEmail || "Anonymous",
    rating: r.rating,
    content: r.comment || "",
    createdAt: r.createdAt.toISOString(),
  }));
}

export async function getRecommendedProducts(productId: string): Promise<RecommendedProduct[]> {
  const base = await db
    .select({
      categoryId: products.categoryId,
      brandId: products.brandId,
    })
    .from(products)
    .where(eq(products.id, productId))
    .limit(1);

  if (!base.length) return [];

  const b = base[0];

  const v = db
    .select({
      productId: productVariants.productId,
      price: sql<number>`${productVariants.price}::numeric`.as("price"),
    })
    .from(productVariants)
    .as("v");

  const pi = db
    .select({
      productId: productImages.productId,
      url: productImages.url,
      rn: sql<number>`
        row_number() over (
          partition by ${productImages.productId}
          order by ${productImages.isPrimary} desc, ${productImages.sortOrder} asc
        )
      `.as("rn"),
    })
    .from(productImages)
    .as("pi");

  const priority = sql<number>`
    (case when ${products.categoryId} is not null
      and ${products.categoryId} = ${b.categoryId} then 1 else 0 end) * 3 +
    (case when ${products.brandId} is not null
      and ${products.brandId} = ${b.brandId} then 1 else 0 end) * 2
  `;

  const rows = await db
    .select({
      id: products.id,
      title: products.name,
      minPrice: sql<number | null>`min(${v.price})`,
      imageUrl: sql<string | null>`
        max(case when ${pi.rn} = 1 then ${pi.url} else null end)
      `,
    })
    .from(products)
    .leftJoin(v, eq(v.productId, products.id))
    .leftJoin(pi, eq(pi.productId, products.id))
    .where(and(eq(products.isPublished, true), sql`${products.id} <> ${productId}`))
    .groupBy(products.id, products.name)
    .orderBy(desc(priority), desc(products.createdAt), asc(products.id))
    .limit(8);

  return rows
    .filter((r) => !!r.imageUrl?.trim())
    .slice(0, 6)
    .map((r) => ({
      id: r.id,
      title: r.title,
      price: r.minPrice === null ? null : Number(r.minPrice),
      imageUrl: r.imageUrl!.trim(),
    }));
}