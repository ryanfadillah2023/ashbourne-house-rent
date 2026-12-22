# Ashbourne: House Rent Web Application (MERN)

Ashbourne connects **renters** looking for a house with **owners** who list properties, while an **admin** approves owners and oversees the platform.

Built with **MongoDB, Express, React and Node.js** for the SmartBridge *House Rent Web Application* capstone.

Full project documentation: [PDF](docs/Ashbourne-Project-Documentation.pdf) or [Word](docs/Ashbourne-Project-Documentation.docx). Screenshots of every page are in [docs/screenshots](docs/screenshots).

## Features

| Role | What they can do |
|---|---|
| **Visitor** | Browse properties on the landing page (address, type, photos) and filter them; prices and contact details are shown after login |
| **Renter** | Register / log in, search and filter properties (address, ad type, property type, price range, availability, amenities), view full details, send a booking request, follow its status in *Booking History* |
| **Owner** | Register, wait for admin approval, then add / edit / delete properties with up to 6 photos and a list of amenities, mark a property available or unavailable, and mark booking requests *booked* or *pending* |
| **Admin** | See all users, grant or revoke owner accounts, and view all properties and bookings with summary statistics |

Also: forgot / reset password, role-based dashboards, toasts for every action, a responsive UI with light and dark themes, and an animated 3D house on the landing page (see below).

### Amenities

Owners tick the amenities a property has: furnished, air conditioning, Wi-Fi, parking, water heater, kitchen, 24-hour security and piped water (PDAM). Renters filter listings by them (a property must have every amenity selected). The backend only accepts these eight values and answers `400` for anything else.

### Themes and accessibility

- **Light, dark or system theme.** Pick it from the sun/moon button in the navbar; the choice is saved in the browser. `public/theme-init.js` applies it before the page draws, so there is no flash of the wrong theme.
- **Colour-blind safe statuses.** Status colours come from the Okabe-Ito palette (blue for OK, amber for waiting) instead of green/red, and every status and action button also has its own icon and word (a tick for Booked, a clock for Pending, a cross for Ungrant). The pages were checked with Chrome's protanopia, deuteranopia, tritanopia and achromatopsia (full greyscale) simulations.
- **High contrast.** A switch in the same menu (also turned on automatically when the operating system asks for more contrast) strengthens text and borders. Windows High Contrast (forced colours) keeps outlines on chips, tags and cards.
- **Text contrast** meets WCAG AA (4.5:1) in both themes. Keyboard users get a visible focus ring everywhere and a *Skip to content* link.
- **Reduced motion** is respected: entry animations, the theme fade and the 3D animation are turned off.
- **Browser translation.** Google Translate rewrites page text in a way that can crash React apps ([facebook/react#11538](https://github.com/facebook/react/issues/11538)). Addresses, prices, names and phone numbers are marked `translate="no"`, changing labels are kept in their own elements, and an error boundary shows a *Reload page* screen instead of a blank page if a crash still happens.

### 3D house (Three.js)

The landing page shows a small house on a garden island. Every texture (clay roof tiles, plaster, grass, stone pavers, wood) is painted at runtime on a `<canvas>`, so no model or texture file is downloaded. It is lit with image-based lighting (`RoomEnvironment`) and soft shadows. In the light theme it is a sunny day; in the dark theme it is dusk with the windows and street lamp lit, and switching theme blends between the two. It assembles itself on load, turns slowly, can be dragged, pauses when off screen, and stays still for visitors who prefer reduced motion. By the path stands a name sign with the Ashbourne mark in brass, extruded from the same drawing as the logo; at dusk a small ground light washes over it.

## Tech stack

- **Frontend:** React 19, Vite, React Router, Tailwind CSS v4, Ant Design, Three.js (3D house on the landing page), Axios, Heroicons, Geist font
- **Backend:** Node.js, Express 5, Mongoose, JSON Web Token (httpOnly cookie), bcryptjs, Multer, Helmet, CORS, express-rate-limit, dotenv
- **Database:** MongoDB (local `mongodb://localhost:27017/HouseRent` or MongoDB Atlas)

## Project structure

```
backend/
  config/connect.js          MongoDB connection
  controllers/               userController, ownerController, adminController
  middlewares/               authMiddleware (JWT + role checks), errorMiddleware
  models/                    UserSchema, PropertySchema, BookingSchema
  routes/                    userRoutes, ownerRoutes, adminRoutes
  scripts/                   seedAdmin.js, seedDemo.js, demo-images/
  utils/                     upload.js (Multer image upload), amenities.js
  uploads/                   uploaded property images
  index.js                   server entry point
frontend/
  src/api/                   Axios instance and helpers
  src/components/            Navbar, DisplayMenu (theme), HouseScene (3D), StatusTag, route guards, ErrorBoundary
  src/context/               AuthContext (current user), ThemeContext (theme and contrast)
  src/constants/             amenity list shared by forms and filters
  src/modules/common/        Home, Login, Register, ForgotPassword, ResetPassword, Toast
  src/modules/user/renter/   RenterHome, AllProperties, BookingHistory
  src/modules/user/owner/    OwnerHome, AddProperty, AllProperties, AllBookings
  src/modules/admin/         AdminHome, AllUsers, AllProperty, AllBookings
```

The backend follows MVC: **models** define the data, **controllers** hold the logic, **routes** map HTTP endpoints to controllers.

## Getting started

**Requirements:** Node.js 18+ (tested on Node 26), npm, MongoDB 6+ running locally (or an Atlas connection string).

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
```

Edit `.env`:

| Variable | Meaning |
|---|---|
| `PORT` | API port (default `8000`) |
| `MONGO_URI` | e.g. `mongodb://localhost:27017/HouseRent` |
| `JWT_KEY` | a long random secret |
| `CLIENT_URL` | frontend URL for CORS (default `http://localhost:5173`) |
| `NODE_ENV` | `development` or `production` |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | the admin account created by `npm run seed:admin` |

```bash
npm run seed:admin          # create the admin account (admins cannot self-register)
npm run seed:demo           # optional: demo owner, renter and 4 properties with photos
npm run dev                 # start with nodemon  (or: npm start)
```

The API runs on `http://localhost:8000` (health check: `/api/health`).

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` and `/uploads` to the backend, so no extra configuration is needed.

### Demo accounts (after the seed scripts, development only)

| Role | Email | Password |
|---|---|---|
| Admin | value of `ADMIN_EMAIL` in `.env` | value of `ADMIN_PASSWORD` |
| Owner (approved) | `owner@ashbourne.test` | `Owner@12345` |
| Renter | `renter@ashbourne.test` | `Renter@12345` |

Change these before deploying anywhere public. `seed:demo` refuses to run when `NODE_ENV=production`.

## API reference

All routes are prefixed with `/api`. Authentication uses an httpOnly `token` cookie set at login.

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/user/register` | public | Register as Renter or Owner |
| POST | `/user/login` | public | Log in |
| POST | `/user/logout` | public | Log out |
| GET | `/user/me` | logged in | Current user |
| POST | `/user/forgotpassword` | public | Request a password reset link |
| POST | `/user/resetpassword` | public | Set a new password with the reset token |
| GET | `/user/properties/public` | public | Property list without price/contact |
| GET | `/user/properties` | Renter | Full property list |
| POST | `/user/bookings/:propertyid` | Renter | Send a booking request |
| GET | `/user/bookings` | Renter | My bookings |
| POST | `/owner/properties` | approved Owner | Add a property (multipart, field `propertyImages`) |
| GET | `/owner/properties` | approved Owner | My properties |
| PATCH | `/owner/properties/:propertyid` | approved Owner | Edit my property |
| DELETE | `/owner/properties/:propertyid` | approved Owner | Delete my property |
| GET | `/owner/bookings` | approved Owner | Bookings on my properties |
| PATCH | `/owner/bookings/:bookingid/status` | approved Owner | Set booking `pending` / `booked` |
| GET | `/admin/users` | Admin | All users |
| PATCH | `/admin/users/:userid/grant` | Admin | Grant / ungrant an owner |
| GET | `/admin/properties` | Admin | All properties |
| GET | `/admin/bookings` | Admin | All bookings |

## Security

- Passwords hashed with bcrypt; JWT stored in an httpOnly, `sameSite=strict` cookie (`secure` in production).
- Role-based authorization on every protected route; owners must be approved by an admin before they can manage properties.
- Ownership checks: an owner can only change their own properties and the bookings on them.
- Only whitelisted fields are accepted from requests, so users cannot set their own role, approval status or owner ID.
- Admin accounts are created only through `npm run seed:admin`, never through the public register form.
- Password reset uses a random single-use token, stored hashed and valid for 15 minutes; resetting signs out existing sessions.
- Image uploads: JPG/PNG/WEBP only, max 5 MB, max 6 files, random server-side filenames; files are deleted together with their property.
- Helmet security headers, CORS limited to the frontend URL, rate limiting on authentication routes, a 100 kB JSON body limit, and generic error messages.

> In development the reset link is shown on screen and in the server log, because no email service is configured. In production it is never returned; connect an email provider to send it.

## Production build

```bash
cd frontend && npm run build    # output in frontend/dist
```

Serve `frontend/dist` with any static host and point `/api` and `/uploads` to the backend. Set `NODE_ENV=production`, a strong `JWT_KEY`, and the real `CLIENT_URL` on the server.

## Photo credits

All photos are from [Unsplash](https://unsplash.com) and used under the [Unsplash License](https://unsplash.com/license).

| File | Photographer | Unsplash photo |
|---|---|---|
| `backend/scripts/demo-images/hamka-house.jpg` | Naksha Banwao | [3ddHcjHmiGw](https://unsplash.com/photos/3ddHcjHmiGw) |
| `backend/scripts/demo-images/hamka-living.jpg` | Minh Pham | [OtXADkUh3-I](https://unsplash.com/photos/OtXADkUh3-I) |
| `backend/scripts/demo-images/khatib-sulaiman-house.jpg` | Naksha Banwao | [QSXDXnYE8WQ](https://unsplash.com/photos/QSXDXnYE8WQ) |
| `backend/scripts/demo-images/khatib-sulaiman-living.jpg`, `frontend/src/assets/photos/living-room.jpg` | Aalo Lens | [yxO8YG082v8](https://unsplash.com/photos/yxO8YG082v8) |
| `backend/scripts/demo-images/permindo-office.jpg` | Aalo Lens | [QVVHV24DA_o](https://unsplash.com/photos/QVVHV24DA_o) |
| `backend/scripts/demo-images/permindo-office-2.jpg` | Musemind | [Mgm6aq1UYpI](https://unsplash.com/photos/Mgm6aq1UYpI) |
| `backend/scripts/demo-images/sudirman-building.jpg` | Sanjan Shetty | [uclB_-gBnNk](https://unsplash.com/photos/uclB_-gBnNk) |
| `backend/scripts/demo-images/sudirman-office.jpg` | Declan Sun | [fftMS_6sRHo](https://unsplash.com/photos/fftMS_6sRHo) |
| `frontend/src/assets/photos/auth-dusk-house.jpg` | Michael Brown | [cUoXTLVFQ9M](https://unsplash.com/photos/cUoXTLVFQ9M) |
| `frontend/src/assets/photos/auth-lit-house.jpg` | Arthur Baudry | [4vioYQ9Nn9Y](https://unsplash.com/photos/4vioYQ9Nn9Y) |
