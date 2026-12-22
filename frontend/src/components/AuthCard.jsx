import duskHouse from "../assets/photos/auth-dusk-house.jpg";

// Split layout for the login, register and password pages: form on the left, a house photo on the right
// (the photo is hidden on small screens).
const AuthCard = ({ title, subtitle, children, image = duskHouse, imageAlt = "Modern house with lit windows at dusk" }) => (
  <div className="mx-auto grid min-h-[calc(100dvh-7.5rem)] max-w-6xl gap-8 px-4 py-8 md:px-6 lg:grid-cols-[minmax(0,420px)_1fr] lg:gap-12 lg:py-10">
    <div className="flex flex-col justify-center">
      <div className="reveal mx-auto w-full max-w-sm lg:mx-0">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-50">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-zinc-400">{subtitle}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </div>
    <div className="relative hidden overflow-hidden rounded-2xl bg-zinc-900 lg:block">
      <img src={image} alt={imageAlt} className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-linear-to-t from-zinc-950/50 to-transparent" />
    </div>
  </div>
);

export default AuthCard;
