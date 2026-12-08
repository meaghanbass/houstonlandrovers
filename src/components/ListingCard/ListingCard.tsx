"use client";

import mixpanel from "mixpanel-browser";
import type { Listing, ListingStatus } from "@/data/listings";

const statusLabel: Record<Exclude<ListingStatus, "available">, string> = {
  pending: "Pending",
  sold: "Sold",
};

const ListingCard = ({
  title,
  price,
  status = "available",
  condition,
  location,
  description,
  image,
  url,
}: Listing) => {
  const badge = status === "available" ? null : statusLabel[status];

  return (
    <article className="flex h-full flex-col border border-gray-300">
      <div className="relative aspect-4/3 bg-neutral-200">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt=""
            sizes="(min-width: 768px) 24rem, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <p className="text-sm text-neutral-500">No photo</p>
          </div>
        )}
        {badge && (
          <span className="absolute top-3 left-3 bg-black px-2 py-1 text-xs font-bold uppercase tracking-wide text-white">
            {badge}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <h5 className="text-lg font-bold text-black">{title}</h5>
          <p className="shrink-0 text-lg font-bold text-black!">{price}</p>
        </div>

        {condition && (
          <p className="mt-2 text-sm text-gray-500">
            <b>Condition</b>: {condition}
          </p>
        )}

        {location && (
          <p className="text-sm text-gray-500">
            <b>Location</b>: {location}
          </p>
        )}

        {description && (
          <p
            className="mt-2 text-sm text-gray-500"
            dangerouslySetInnerHTML={{ __html: description }}
          />
        )}

        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="link mt-4 inline-block text-sm font-semibold"
          onClick={() =>
            mixpanel.track("Marketplace Listing Click", {
              "Listing Title": title,
              "Listing Price": price,
              "Listing URL": url,
            })
          }
        >
          View on Facebook Marketplace
        </a>
      </div>
    </article>
  );
};

export default ListingCard;
