import type { Metadata } from "next";
import ListingCard from "@/components/ListingCard/ListingCard";
import { listings, type ListingStatus } from "@/data/listings";

export const metadata: Metadata = {
  title: "Shop | Houston Land Rovers",
  description: "Parts and accessories for sale.",
};

const statusOrder: Record<ListingStatus, number> = {
  available: 0,
  pending: 1,
  sold: 2,
};

export default function ShopPage() {
  const sortedListings = [...listings].sort(
    (a, b) =>
      statusOrder[a.status ?? "available"] -
      statusOrder[b.status ?? "available"]
  );

  return (
    <div className="mx-auto max-w-6xl px-6 pb-16 pt-24 md:px-10 md:pt-48">
      <h1>Shop</h1>

      {sortedListings.length === 0 ? (
        <p className="mt-10">Nothing is listed right now. Check back soon.</p>
      ) : (
        <ul className="mt-10 grid gap-6 sm:grid-cols-2">
          {sortedListings.map((listing) => (
            <li key={listing.id}>
              <ListingCard {...listing} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
