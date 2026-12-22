import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  ClipboardDocumentCheckIcon,
  InboxArrowDownIcon,
  MagnifyingGlassIcon,
  PaperAirplaneIcon,
  PhotoIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";
import api, { getErrorMessage } from "../../api/axios";
import AllPropertiesCards from "../user/AllPropertiesCards";
import useToast from "./Toast";
import { useTheme } from "../../context/ThemeContext";
import livingRoom from "../../assets/photos/living-room.jpg";

// Three.js is large, so the 3D scene is loaded in its own chunk after the page shows.
const HouseScene = lazy(() => import("../../components/HouseScene"));

const RENTING = [
  { icon: MagnifyingGlassIcon, title: "Search by area and budget", text: "Filter listings by address, property type and price." },
  { icon: PaperAirplaneIcon, title: "Send a booking request", text: "Share your name and phone number with the owner." },
  { icon: ClipboardDocumentCheckIcon, title: "Follow the status", text: "See the moment the owner marks your booking as booked." },
];

const LISTING = [
  { icon: ShieldCheckIcon, title: "Get approved", text: "An admin checks every new owner account before it can list." },
  { icon: PhotoIcon, title: "Add photos and a price", text: "Up to six photos per property, editable at any time." },
  { icon: InboxArrowDownIcon, title: "Answer requests", text: "Mark each booking request as booked or pending." },
];

const StepList = ({ heading, items }) => (
  <div>
    <h3 className="text-sm font-medium text-zinc-400">{heading}</h3>
    <ul className="mt-5 space-y-6">
      {items.map(({ icon: Icon, title, text }) => (
        <li key={title} className="flex gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-fg/10 bg-zinc-900">
            <Icon className="h-5 w-5 text-brand-400" aria-hidden="true" />
          </span>
          <div>
            <p className="font-medium text-zinc-100">{title}</p>
            <p className="mt-1 text-sm leading-relaxed text-zinc-400">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  </div>
);

const Home = () => {
  const toast = useToast();
  const { resolved } = useTheme();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/user/properties/public")
      .then(({ data }) => setProperties(data.data))
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Figures for the strip under the hero, computed from the real listings
  const facts = useMemo(() => {
    const available = properties.filter((p) => p.isAvailable === "Available").length;
    const forRent = properties.filter((p) => p.propertyAdType === "rent").length;
    return [
      { value: properties.length, label: properties.length === 1 ? "listing on Ashbourne" : "listings on Ashbourne" },
      { value: available, label: "available right now" },
      { value: forRent, label: forRent === 1 ? "home or space for rent" : "homes and spaces for rent" },
    ];
  }, [properties]);

  return (
    <div>
      {/* Hero: copy on the left, 3D house on the right */}
      <section className="relative">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 pt-10 pb-12 md:px-6 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-4 lg:py-8">
          <div className="max-w-xl">
            <h1
              className="reveal text-4xl leading-[1.05] font-semibold tracking-tight text-zinc-50 md:text-5xl lg:text-6xl"
              style={{ "--i": 0 }}
            >
              Find a home. Skip the broker.
            </h1>
            <p className="reveal mt-6 max-w-md text-lg leading-relaxed text-zinc-400" style={{ "--i": 1 }}>
              Browse listings from approved owners, send a booking request in a minute, and follow its status online.
            </p>
            <div className="reveal mt-9 flex flex-wrap items-center gap-3" style={{ "--i": 2 }}>
              <a href="#listings" className="btn-primary px-5 py-2.5 text-base">
                Browse homes
                <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link to="/register?type=Owner" className="btn-outline px-5 py-2.5 text-base">
                List a property
              </Link>
            </div>
          </div>

          <div className="reveal relative" style={{ "--i": 1 }}>
            <div
              className="pointer-events-none absolute inset-x-[8%] top-[18%] bottom-[8%] rounded-full bg-[radial-gradient(closest-side,rgba(217,101,47,0.16),transparent)]"
              aria-hidden="true"
            />
            <div className="relative aspect-[5/4] w-full lg:aspect-auto lg:h-[min(620px,calc(100dvh-9rem))]">
              <Suspense fallback={<div className="h-full w-full animate-pulse rounded-2xl bg-zinc-900/60" />}>
                <HouseScene className="h-full w-full" theme={resolved} />
              </Suspense>
            </div>
            <p className="mt-2 text-center text-xs text-zinc-500">Drag to turn the house</p>
          </div>
        </div>
      </section>

      {/* Live figures */}
      <section className="border-y border-fg/[0.08] bg-zinc-900/40">
        <dl className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 sm:grid-cols-3 md:px-6">
          {facts.map(({ value, label }) => (
            <div key={label} className="flex items-baseline gap-3">
              <dt className="sr-only">{label}</dt>
              <dd className="text-3xl font-semibold tracking-tight text-zinc-50 tabular-nums">{loading ? "-" : value}</dd>
              <span className="text-sm text-zinc-400" aria-hidden="true">{label}</span>
            </div>
          ))}
        </dl>
      </section>

      {/* Listings */}
      <section id="listings" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 md:px-6">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight text-zinc-50 md:text-4xl">Homes and spaces in Padang</h2>
          <p className="mt-3 text-zinc-400">Prices and owner contacts are shown once you sign in.</p>
        </div>
        <AllPropertiesCards properties={properties} loading={loading} mode="public" />
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 pb-24 md:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
          <div className="overflow-hidden rounded-2xl bg-zinc-900">
            <img
              src={livingRoom}
              alt="Bright living room with a large sofa and floor-to-ceiling window"
              loading="lazy"
              className="aspect-[4/5] w-full object-cover sm:aspect-[16/10] lg:aspect-[4/5]"
            />
          </div>
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-zinc-50 md:text-4xl">How Ashbourne works</h2>
            <p className="mt-3 max-w-[60ch] text-zinc-400">
              Renters and owners deal with each other directly. Ashbourne keeps the listings, requests and statuses in one place.
            </p>
            <div className="mt-10 grid gap-10 sm:grid-cols-2">
              <StepList heading="Renting" items={RENTING} />
              <StepList heading="Listing" items={LISTING} />
            </div>
            <Link to="/register?type=Owner" className="btn-primary mt-10">
              List a property
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
