# ParkEZ: Hyperlocal Parking Marketplace (MVP)

ParkEZ connects people who have an unused parking space (**owners**) with people who need one (**users**), in a single pilot locality.

- **Users**: log in with OTP, search nearby spots (list + map), filter by vehicle and price, and book and pay in 3 steps.
- **Owners**: list a spot (location, price, hours, photos), pause or resume it, and see bookings and earnings.

Stack: Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS 4, MongoDB + Mongoose 9, Razorpay (or simulated payments), Google Maps JS API (optional).

---

## 1. Run it locally

### Prerequisites
- **64-bit Node.js 20.9+** (22 LTS recommended). Next.js 16 does not run on 32-bit Node.
  Check with `node -p process.arch`; it must print `x64` or `arm64`.
  On Windows, uninstall any Node under `C:\Program Files (x86)` and install the x64 build from nodejs.org.
- MongoDB is **optional** for local dev (see below).

### Steps
```bash
npm install
cp .env.example .env.local     # Windows: copy .env.example .env.local
npm run dev                    # http://localhost:3000
```

With `MONGODB_URI` left empty, dev mode starts a **throwaway in-memory MongoDB** (downloaded once, about 600 MB) and seeds demo data:

| Role  | Mobile       | OTP      |
|-------|--------------|----------|
| Owner | `9000000001` | `123456` |
| User  | `9000000002` | `123456` |

Any other 10-digit number signs up a new account. In mock OTP mode the code is always `123456` and is shown on the login screen.

### Optional integrations (all in `.env.local`)
| Feature | Variables | Without them |
|---|---|---|
| Real database | `MONGODB_URI` (e.g. free MongoDB Atlas M0), `SEED_DEMO_DATA=true` for demo rows | In-memory DB (dev only) |
| Google Maps | `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`, `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID` | Placeholder panel, GPS button and lat/lng inputs, "Open in Google Maps" links still work |
| Razorpay | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` (use `rzp_test_…` keys) | Simulated payment, clearly labelled "test mode" |
| Real SMS OTP | `OTP_MODE=sms` + implement `lib/sms.ts` | Fixed OTP `123456` |
| Pilot area | `NEXT_PUBLIC_DEFAULT_LAT/LNG` | Koramangala, Bengaluru |

### Production
```bash
npm run build && npm start
```
`MONGODB_URI` and `AUTH_SECRET` are **required** in production. The app refuses to start without them.
Photos are stored on local disk (`UPLOAD_DIR`), so run a **single server** (a small VPS is ideal). To use serverless hosting, swap `lib/uploads.ts` for S3 or Cloudinary first.

---

## 2. Folder structure

```
app/                              # Next.js App Router
├── layout.tsx, globals.css       # shell, navbar, Tailwind theme + .btn/.input/.card primitives
├── page.tsx                      # Landing
├── login/page.tsx                # OTP login / sign-up (role picker for new users)
├── search/page.tsx               # Home: nearby search, filters, list + map
├── parking/[id]/page.tsx         # Parking details: photos, price, hours, live free slots, owner
├── book/[id]/page.tsx            # Booking flow, steps 1–2 (time → review & pay)
├── bookings/page.tsx             # User: my bookings (upcoming / past)
├── bookings/[id]/page.tsx        # Step 3: confirmation / booking detail (user or owner)
├── dashboard/page.tsx            # Owner: earnings, bookings, listings (pause/resume)
├── dashboard/listings/new/       # Owner: add a parking spot
└── api/…                         # REST endpoints (see §4)
components/                       # UI: Navbar, ParkingCard, MapView, LocationPicker, SearchFilters,
                                  #     BookingFlow, PayButton, StepIndicator, Badges, AddParkingForm, …
lib/
├── services/                     # business logic shared by pages AND API routes
│   ├── parkings.ts               #   geo search, details, create, pause
│   ├── bookings.ts               #   create (capacity + hours checks), pay, cancel, status sweep
│   └── stats.ts                  #   owner earnings
├── auth.ts                       # JWT session cookie (jose), requireUser / requireApiUser
├── otp.ts, sms.ts                # OTP issue/verify (hashed, TTL, throttled, 5 attempts)
├── razorpay.ts                   # order creation + signature verification
├── availability.ts, pricing.ts   # pure rules, used on client (live preview) and server (enforced)
├── db.ts, seed.ts                # cached Mongoose connection, in-memory fallback, demo data
├── validators.ts, api.ts         # input parsing, error → JSON wrapper
└── time.ts, format.ts, maps.ts, uploads.ts, config.ts, types.ts
models/                           # Mongoose schemas: User, Parking, Booking, Otp
uploads/                          # listing photos (git-ignored)
```

---

## 3. Database schema

**User**: `phone` (unique, 10-digit), `name`, `role: "user" | "owner"`, `isVerified` (set by OTP; drives the "Verified" badge), timestamps.

**Parking**: `owner → User`, `title`, `description`, `address`,
`location: GeoJSON Point [lng, lat]` (**2dsphere index**), `vehicleTypes: ["car" | "bike"]`,
`pricePerHour`, `pricePerDay?` (cap for long stays), `totalSlots`,
`availability { is24x7, openTime "HH:mm", closeTime, days[0–6] }` (IST), `images[]`, `isActive`, timestamps.

**Booking**: `code` (unique, e.g. `PZ-7F3K2A`), `user → User`, `parking → Parking`, `owner → User` (denormalised for dashboard queries),
`vehicleType`, `vehicleNumber`, `startTime`, `endTime`, `amount` (₹),
`status: pending_payment | booked | completed | cancelled`, `cancelReason`,
`payment { provider: razorpay|mock, orderId, paymentId, paidAt }`, timestamps.
Indexes: `{parking, status, startTime, endTime}`, `{user, createdAt}`, `{owner, createdAt}`.

**Otp**: `phone`, `codeHash` (SHA-256), `attempts`, `expiresAt` (TTL index: Mongo deletes it automatically).

Reviews were optional and are left out of the MVP. Add a `Review { booking, user, parking, rating, text }` model once there are completed bookings to review.

### Booking lifecycle
```
create ──► pending_payment ──pay──► booked ──end time passes──► completed
                │                     │
                │ 15 min unpaid       │ user cancels before start
                ▼                     ▼
            cancelled (payment_timeout / cancelled_by_user[_refund_due])
```
A pending booking holds its slot for 15 minutes. Statuses are advanced lazily before reads (`sweepBookingStatuses`), so no cron job is needed. If a payment arrives after the hold expired and the slot has meanwhile been taken, the booking is cancelled with `slot_taken_refund_due` for a manual refund.

---

## 4. API

All responses are JSON; errors are `{ "error": "message" }` with a 4xx/5xx status. Auth uses an httpOnly session cookie.

| Method | Endpoint | Who | Body / query → response |
|---|---|---|---|
| POST | `/api/auth/send-otp` | public | `{phone}` → `{isNewUser, devOtp?}` (30 s resend throttle) |
| POST | `/api/auth/verify-otp` | public | `{phone, otp, name?, role?}` → `{user}` + sets cookie (name/role required for new users) |
| POST | `/api/auth/logout` | any | → `{ok}` |
| GET | `/api/auth/me` | any | → `{user \| null}` |
| GET | `/api/parkings` | public | `?lat&lng&radiusKm&vehicleType&maxPrice` → `{parkings[]}` nearest first, with `distanceKm` |
| POST | `/api/parkings` | owner | listing fields → `{parking}` |
| GET | `/api/parkings/mine` | owner | → `{parkings[]}` |
| GET | `/api/parkings/:id` | public | → `{parking, freeSlotsNow}` |
| PATCH | `/api/parkings/:id` | listing owner | `{isActive}` → `{parking}` |
| GET | `/api/bookings` | user | `?as=owner` for owners → `{bookings[]}` |
| POST | `/api/bookings` | user | `{parkingId, startTime (ISO), durationHours, vehicleType, vehicleNumber?}` → `{booking:{id, code, amount}}` |
| GET | `/api/bookings/:id` | customer or owner | → `{booking}` (owner phone only after payment; customer phone only to owner) |
| POST | `/api/bookings/:id/cancel` | customer | → `{ok}` |
| POST | `/api/payments/order` | customer | `{bookingId}` → `{mode:"mock"}` or `{mode:"razorpay", keyId, orderId, amount, …}` |
| POST | `/api/payments/verify` | customer | `{bookingId, razorpay_order_id, razorpay_payment_id, razorpay_signature}` → `{ok}` |
| GET | `/api/owner/stats` | owner | → `{stats:{totalEarnings, monthEarnings, totalBookings, upcomingBookings, activeListings}}` |
| POST | `/api/upload` | owner | multipart `file` (JPG/PNG/WebP ≤ 3 MB) → `{url}` |
| GET | `/api/uploads/:name` | public | image bytes |

Rules enforced on the server: valid vehicle type for the spot, start not in the past, 1 h–7 days, inside opening hours, **capacity** (overlapping paid + held bookings < `totalSlots`), no booking your own spot, owners-only listing actions, and Razorpay HMAC signature checks.

---

## 5. State management

Deliberately minimal, with no global store:
- **Server state**: pages are React Server Components that call `lib/services/*` directly, so there is no client-side fetching on page load. Mutations go through the API routes and then call `router.refresh()`.
- **URL state**: search filters (`lat`, `lng`, `vehicleType`, `maxPrice`, `radiusKm`) live in the query string, so results are shareable and back-button friendly.
- **Session**: a signed httpOnly cookie. The user is re-read from the DB on each request, so role changes apply immediately.
- **Local UI state**: `useState` inside forms (login steps, booking steps, add-listing form).

Pricing and opening-hours rules are pure functions shared by client and server: the client shows a live price or a "closed" warning, and the server enforces the same rules.

---

## 6. Before the real pilot (10–50 users)

- [ ] 64-bit Node, MongoDB Atlas (`MONGODB_URI`), random `AUTH_SECRET`, HTTPS
- [ ] `OTP_MODE=sms` and an SMS provider in `lib/sms.ts` (MSG91 / Twilio Verify). Mock OTP lets anyone log in as any number.
- [ ] Razorpay test keys first, then live keys. Optionally add the `payment.captured` webhook as a backup to client-side verification.
- [ ] Refunds (`*_refund_due` bookings) are handled manually from the Razorpay dashboard for now
- [ ] Google Maps key restricted to your domain (Maps JavaScript API)
- [ ] Back up the `uploads/` folder, or move photos to S3/Cloudinary

Known MVP trade-offs: the capacity check is not transactional (fine at pilot scale; use a Mongo transaction or per-slot locking later), times are IST-only, and there are no notifications beyond the on-screen confirmation.
