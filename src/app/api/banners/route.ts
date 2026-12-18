import { db } from "@/lib/db";
import { banners } from "@/lib/db/schema/banners";
import { products, productImages, productVariants } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";

export async function GET() {
  try {
    const activeBanners = await db
      .select()
      .from(banners)
      .where(eq(banners.isActive, true))
      .orderBy(banners.displayOrder);

    if (activeBanners.length > 0) {
      return Response.json({ banners: activeBanners, products: [] });
    }

    const featuredProducts = await db
      .select({
        id: products.id,
        name: products.name,
        price: sql<string | null>`min(${productVariants.price}::numeric)::text`,
        imageUrl: sql<string | null>`max(${productImages.url})`,
      })
      .from(products)
      .leftJoin(
        productVariants,
        eq(products.id, productVariants.productId),
      )
      .leftJoin(
        productImages,
        eq(products.id, productImages.productId),
      )
      .where(eq(products.isfeatured, true))
      .groupBy(products.id, products.name)
      .limit(6);

    return Response.json({ banners: [], products: featuredProducts });
  } catch (error) {
    console.error("Error fetching banners/products:", error);
    return new Response("Failed to fetch banners/products", { status: 500 });
  }
}