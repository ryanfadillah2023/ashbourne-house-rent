import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Empty, Skeleton } from "antd";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { CheckIcon } from "@heroicons/react/20/solid";
import { AMENITIES, amenityLabel } from "../../constants/amenities";
import PropertyImage from "../../components/PropertyImage";
import { formatPrice } from "../../api/axios";
import NoTranslate from "../../components/NoTranslate";
import StatusTag from "../../components/StatusTag";

// Property cards with search and filters, shared by the public home page and the renter dashboard.
// mode "public": no prices or contacts, asks the visitor to log in.
// mode "renter": full details and a "Get Info / Book" button.
const AllPropertiesCards = ({ properties = [], loading = false, mode = "public", onBook }) => {
  const [search, setSearch] = useState("");
  const [adType, setAdType] = useState("all");
  const [propertyType, setPropertyType] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [wanted, setWanted] = useState([]);
  const toggleWanted = (key) =>
    setWanted((list) => (list.includes(key) ? list.filter((k) => k !== key) : [...list, key]));

  const isRenter = mode === "renter";

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return properties.filter((p) => {
      if (query && !p.propertyAddress?.toLowerCase().includes(query)) return false;
      if (adType !== "all" && p.propertyAdType !== adType) return false;
      if (propertyType !== "all" && p.propertyType !== propertyType) return false;
      if (onlyAvailable && p.isAvailable !== "Available") return false;
      if (wanted.length && !wanted.every((key) => p.amenities?.includes(key))) return false;
      if (isRenter && minPrice !== "" && p.propertyAmt < Number(minPrice)) return false;
      if (isRenter && maxPrice !== "" && p.propertyAmt > Number(maxPrice)) return false;
      return true;
    });
  }, [properties, search, adType, propertyType, onlyAvailable, wanted, minPrice, maxPrice, isRenter]);

  return (
    <div>
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto]">
        <label className="relative">
          <MagnifyingGlassIcon className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-zinc-500" />
          <input
            className="input pl-9"
            placeholder="Search by address or area"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <select className="input" value={adType} onChange={(e) => setAdType(e.target.value)} aria-label="Ad type">
          <option value="all">All Ad Types</option>
          <option value="rent">Rent</option>
          <option value="sale">Sale</option>
        </select>
        <select
          className="input"
          value={propertyType}
          onChange={(e) => setPropertyType(e.target.value)}
          aria-label="Property type"
        >
          <option value="all">All Types</option>
          <option value="residential">Residential</option>
          <option value="commercial">Commercial</option>
        </select>
        <label className="flex items-center gap-2 text-sm whitespace-nowrap text-zinc-400">
          <input
            type="checkbox"
            className="h-4 w-4 accent-brand-600"
            checked={onlyAvailable}
            onChange={(e) => setOnlyAvailable(e.target.checked)}
          />
          Available only
        </label>
        {isRenter && (
          <div className="flex gap-3 sm:col-span-2 lg:col-span-2">
            <input
              className="input"
              type="number"
              min="0"
              placeholder="Min price (Rp)"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
            <input
              className="input"
              type="number"
              min="0"
              placeholder="Max price (Rp)"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>
        )}
      </div>

      <div className="-mt-2 mb-6 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by amenities">
        <span className="mr-1 text-sm text-zinc-400">Amenities</span>
        {AMENITIES.map(({ key, label }) => {
          const on = wanted.includes(key);
          return (
            <button key={key} type="button" aria-pressed={on} onClick={() => toggleWanted(key)}
              className={`amenity-chip ${on ? "is-on" : ""}`}>
              {/* The icon is always rendered and only hidden, and the label has its own span: inserting a
                  node next to text that Google Translate has replaced crashes React (react#11538). */}
              <CheckIcon className={`h-3.5 w-3.5 ${on ? "" : "hidden"}`} aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
        {wanted.length > 0 && (
          <button type="button" className="link ml-1 text-sm" onClick={() => setWanted([])}>Clear</button>
        )}
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card overflow-hidden">
              <div className="aspect-[4/3] animate-pulse bg-zinc-800/70" />
              <div className="p-5">
                <Skeleton active paragraph={{ rows: 2 }} title={false} />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card py-10">
          <Empty description={<span className="text-zinc-400">No properties match your search</span>} />
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((property) => {
            const available = property.isAvailable === "Available";
            return (
              <article
                key={property._id}
                className="group card flex flex-col overflow-hidden transition duration-300 hover:border-fg/20"
              >
                <div className="overflow-hidden">
                  <PropertyImage
                    property={property}
                    className="aspect-[4/3] transition duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs text-zinc-400">
                    {`${property.propertyType === "commercial" ? "Commercial" : "Residential"} for ${property.propertyAdType === "sale" ? "sale" : "rent"}`}
                  </p>
                  <h3 className="mt-1.5 leading-snug font-medium text-zinc-50" translate="no">{property.propertyAddress}</h3>
                  {property.amenities?.length > 0 && (
                    <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Amenities">
                      {property.amenities.slice(0, 4).map((key) => (
                        <li key={key} className="amenity-tag">{amenityLabel(key)}</li>
                      ))}
                      {property.amenities.length > 4 && (
                        <li className="amenity-tag">{`+${property.amenities.length - 4} more`}</li>
                      )}
                    </ul>
                  )}

                  {isRenter && (
                    <>
                      <p className="mt-3 text-xl font-semibold tracking-tight text-zinc-50">
                        <NoTranslate>{formatPrice(property.propertyAmt)}</NoTranslate>
                        {property.propertyAdType === "rent" && (
                          <span className="text-sm font-normal text-zinc-400"> / year</span>
                        )}
                      </p>
                      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                        <dt className="text-zinc-500">Owner</dt>
                        <dd className="text-right text-zinc-300" translate="no">{property.ownerContact}</dd>
                        <dt className="text-zinc-500">Availability</dt>
                        <dd className="text-right">
                          <StatusTag status={property.isAvailable} />
                        </dd>
                      </dl>
                    </>
                  )}

                  <div className="mt-auto pt-5">
                    {!available ? (
                      <span className="text-sm font-medium text-zinc-500">Not available right now</span>
                    ) : isRenter ? (
                      <button className="btn-primary w-full" onClick={() => onBook?.(property)}>
                        Get Info / Book
                      </button>
                    ) : (
                      <Link to="/login" className="link text-sm font-medium">
                        Sign in to see price and contact
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AllPropertiesCards;
