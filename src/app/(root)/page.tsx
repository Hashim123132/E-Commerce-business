import Image from "next/image";

const shoes = [
  { name: "Shoe 1", image: "/shoes/shoe-1.jpg" },
  { name: "Shoe 2", image: "/shoes/shoe-2.webp" },
  { name: "Shoe 3", image: "/shoes/shoe-3.webp" },
  { name: "Shoe 4", image: "/shoes/shoe-4.webp" },
  { name: "Shoe 5", image: "/shoes/shoe-5.avif" },
  { name: "Shoe 6", image: "/shoes/shoe-6.avif" },
  { name: "Shoe 7", image: "/shoes/shoe-7.avif" },
  { name: "Shoe 8", image: "/shoes/shoe-8.avif" },
  { name: "Shoe 9", image: "/shoes/shoe-9.avif" },
  { name: "Shoe 10", image: "/shoes/shoe-10.avif" },
  { name: "Shoe 11", image: "/shoes/shoe-11.avif" },
  { name: "Shoe 12", image: "/shoes/shoe-12.avif" },
  { name: "Shoe 13", image: "/shoes/shoe-13.avif" },
  { name: "Shoe 14", image: "/shoes/shoe-14.avif" },
  { name: "Shoe 15", image: "/shoes/shoe-15.avif" },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="relative mb-12 flex min-h-[300px] items-center overflow-hidden rounded-2xl bg-light-200 md:min-h-[450px]">
        <Image
          src="/hero-shoe.png"
          alt="Shoe collection"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative z-10 max-w-xl px-8 py-12 text-white md:px-16">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest">
            Explore our collection
          </p>
          <h1 className="text-4xl font-bold md:text-6xl">
            Find Your Next Pair
          </h1>
          <p className="mt-4 text-base text-white/90 md:text-lg">
            Discover our shoe collection.
          </p>
        </div>
      </section>

      <section aria-labelledby="latest-shoes" className="pb-12">
        <div className="mb-8">
          <h2
            id="latest-shoes"
            className="text-2xl font-bold text-dark-900 md:text-3xl"
          >
            Our Shoe Collection
          </h2>
          <p className="mt-2 text-body text-dark-700">
            Explore all available styles.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {shoes.map((shoe) => (
            <article
              key={shoe.name}
              className="overflow-hidden rounded-xl border border-light-300 bg-white"
            >
              <div className="relative aspect-square bg-light-200">
                <Image
                  src={shoe.image}
                  alt={shoe.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-contain p-3 transition-transform duration-300 hover:scale-105"
                />
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-dark-900">
                  {shoe.name}
                </h3>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
