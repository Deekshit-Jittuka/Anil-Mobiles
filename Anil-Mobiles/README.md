# YOUR SHOP NAME — Online Catalogue & Offers Website

A production-ready online catalogue and offers website for a physical mobile
& electronics shop. **This is not an e-commerce site.** There is no cart,
checkout, online payment, or delivery. Customers browse products and offers
online, then visit the physical shop to inspect and purchase.

Customer flow: **See → Compare → Check Price → Check Offer → Visit Shop → Purchase**

---

## 1. What's inside

- **Public website**: Home, Products (search + category filter), Product
  Details, Offers (auto expiry), About, Contact
- **Owner Admin Dashboard**: secure login, live stats, full product CRUD,
  full offer CRUD, shop settings — all changes save to the cloud instantly
  and are visible from any device
- **Cloud backend**: Firebase Authentication (owner login) + Firestore
  (database) + Cloudinary (product images)
- Responsive on phones, tablets and desktops; accessible; SEO basics

## 2. Why this architecture (and being honest about costs)

The brief asked for a genuinely free-to-run architecture with no artificial
product limits, cloud-backed data, and no forced billing. Here's what was
chosen and why:

| Need | Service | Free tier | Requires a card? |
|---|---|---|---|
| Owner login | Firebase Authentication | Generous free quota (way more than one shop owner will ever use) | No |
| Product/offer/settings database | Firebase Firestore | 1 GiB storage, 50k reads/20k writes per day on Spark plan | No |
| Product images | **Cloudinary** | ~25 GB/month combined storage+bandwidth "credits" | No |
| Hosting | Firebase Hosting | 10 GB storage, 360 MB/day transfer on Spark plan | No |

**Important honesty note about Firebase Storage:** as of late 2024, Google
requires a Firebase project to be upgraded to the "Blaze" (pay-as-you-go)
billing plan before Firebase *Cloud Storage* can be used at all — even if
your actual usage stays at ₹0 inside the free quota. That directly
conflicts with the "no forced billing" requirement, so this project uses
**Cloudinary** for images instead. Firebase Auth, Firestore and Hosting all
remain on the free "Spark" plan with no billing account required.

**What happens if you exceed a free tier?**
- *Firestore*: reads/writes beyond the daily free quota are billed per the
  Blaze plan (fractions of a rupee per 100k operations) — for one shop's
  catalogue and a handful of daily visitors, this is extremely unlikely.
- *Cloudinary*: once you exceed ~25 monthly credits, uploads/delivery pause
  until the next billing cycle unless you add a paid plan.
- *Firebase Hosting*: beyond 360MB/day transfer, you'd need Blaze.

None of these limits are artificial restrictions built into this app —
they are the underlying cloud providers' own free-tier ceilings, and this
app itself never limits the number of products or offers you can add.

**Monitoring usage**: Firebase Console has a "Usage" tab per service;
Cloudinary Console has a "Usage" dashboard. Check monthly if you have a
large catalogue.

**Migrating later**: if you outgrow free tiers, Firestore data can be
exported/imported to any other database, and Cloudinary images can be
bulk-downloaded — you are never locked in.

## 3. Project structure

```
src/
  components/     Reusable UI (Navbar, Footer, ProductCard, etc.)
  context/        React context: auth session, toast notifications
  data/           Editable categories list + sample seed data
  firebase/       All Firebase/Cloudinary service functions (the only
                  files that talk to the backend)
  hooks/          Small reusable data hooks
  pages/          One file per public page
  pages/admin/    Admin Dashboard pages (product/offer/settings CRUD)
  utils/          Formatting, validation, offer-status calculations
scripts/
  seedSampleData.mjs   Optional one-time sample data loader
firestore.rules   Database security rules (real enforcement)
storage.rules     Optional Firebase Storage rules (see section 2)
firebase.json     Hosting + rules deployment config
```

## 4. Local setup

### 4.1 Prerequisites
- Node.js 18+ and npm
- A free Google account (for Firebase)
- A free Cloudinary account (for images)

### 4.2 Install dependencies
```bash
npm install
```

### 4.3 Create the Firebase project
1. Go to https://console.firebase.google.com → **Add project** → follow the
   wizard (Google Analytics is optional, you can skip it).
2. In your new project: **Build → Authentication → Get started** → enable
   the **Email/Password** sign-in method only. Do **not** enable any
   public sign-up flow — this app never exposes one.
3. **Build → Firestore Database → Create database** → start in
   **production mode** (rules from this repo will lock it down properly)
   → choose a region close to your shop.
4. **Project settings (gear icon) → General → Your apps → Add app → Web**
   → register the app → copy the `firebaseConfig` values into your `.env`
   (see 4.5).

### 4.4 Create the Cloudinary account (image storage)
1. Sign up free at https://cloudinary.com
2. Dashboard → copy your **Cloud name**.
3. Settings (gear icon) → **Upload** → **Upload presets** → **Add upload
   preset** → set **Signing Mode** to **Unsigned** → Save. Copy the preset
   name.
4. Put both values into `.env` (see below).

### 4.5 Configure environment variables
```bash
cp .env.example .env
```
Fill in every `VITE_FIREBASE_*` value from step 4.3 and the two
`VITE_CLOUDINARY_*` values from step 4.4.

### 4.6 Create the owner account
1. Firebase Console → **Authentication → Users → Add user** → enter the
   owner's email and a strong password. This is the *only* way an owner
   account can be created — there is no sign-up screen in the app itself.
2. Copy the new user's **User UID**.
3. Open `firestore.rules` (and `storage.rules` if you plan to use Firebase
   Storage later) and replace `REPLACE_WITH_OWNER_UID` with that UID.

### 4.7 Apply security rules
Install the Firebase CLI once, globally:
```bash
npm install -g firebase-tools
firebase login
```
Link this folder to your project and deploy the rules:
```bash
firebase use --add        # pick your project, alias it "default"
firebase deploy --only firestore:rules
```
(You can skip `storage:rules` unless you switch to Firebase Storage later.)

### 4.8 Run locally
```bash
npm run dev
```
Visit the printed local URL. Go to **Owner Login**, sign in with the
account from 4.6, and you'll land on `/admin`.

### 4.9 (Optional) Load sample products
```bash
# add these two lines to your .env first:
# SEED_OWNER_EMAIL=owner@example.com
# SEED_OWNER_PASSWORD=the-owner-password
npm run seed
```
This adds a handful of products clearly named "(Sample Product)" so the
site isn't empty on first look. Delete them anytime from the Admin
Dashboard.

## 5. Building & deploying (free hosting)

### 5.1 Build for production
```bash
npm run build
```
This creates an optimized `dist/` folder.

### 5.2 Deploy to Firebase Hosting (recommended, free HTTPS subdomain)
```bash
firebase deploy --only hosting
```
Your site is now live at `https://YOUR-PROJECT-ID.web.app`.

### 5.3 Custom domain (optional)
Firebase Console → **Hosting → Add custom domain** → follow the DNS
instructions. This step is entirely optional — the free `.web.app`
subdomain works permanently on its own.

### 5.4 Alternative hosts
Netlify or Vercel also host the `dist/` folder for free and work
identically — just remember to add the same environment variables in
their dashboard's build settings if you deploy from Git.

## 6. Security model (what actually protects the data)

- Visiting `/admin` while signed out redirects to Owner Login — but this
  is only a convenience. **Real enforcement happens in `firestore.rules`**:
  anyone (signed in or not) can read products/offers/settings, but only
  the request whose `auth.uid` matches the owner's UID can write anything.
- No password or secret is ever stored in the code or in the rules file —
  only the owner's public UID, which is not sensitive.
- There is no public registration endpoint anywhere in this app.

## 7. Editing shop details for the real owner

- **Shop name, address, phone, hours, map link, about text**: Admin
  Dashboard → Shop Settings (no code changes needed).
- **Categories**: edit `src/data/categories.js` and redeploy (`npm run
  build && firebase deploy --only hosting`) if you want to add/rename
  categories — this only needs a developer once in a while, not for
  everyday product management.
- **Splash screen shop name**: currently reads "YOUR SHOP NAME" from
  `src/components/SplashScreen.jsx` — replace the `SHOP_NAME` constant
  with the real shop name and redeploy.

## 8. Owner handover checklist

Before handing this project to the shop owner, make sure they receive:

- [ ] The full source code (this repository/folder)
- [ ] Access to the Firebase project (add their Google account as an
      **Owner** under Project settings → Users and permissions, then you
      can remove your own access)
- [ ] Access to the Cloudinary account (or create a fresh one under their
      email and migrate the upload preset)
- [ ] The deployed website URL
- [ ] Their Owner Login email + a password they've changed themselves
- [ ] This README
- [ ] Confirmation the owner can, unassisted: Login → Add Product → Upload
      Image → Enter Price → Save, and see it live on the public site
      immediately

Once handover is complete, the owner does not need to contact the
developer to add, edit or remove products and offers ever again.

## 9. Final quality checklist

**Public site**: Home / Products / search / category filter / Product
Details / Offers / automatic expiry / About / Contact / navigation /
browser back-forward / mobile menu / responsive layout — all working
against live Firestore data, no mock data.

**Owner side**: Login / protected `/admin` route / product CRUD / image
upload / offer CRUD / shop settings / changes visible instantly from any
device.

**Security**: visitors cannot write to any collection (enforced by
Firestore rules, not just hidden UI) / no hard-coded credentials.

**Business model**: no cart, no checkout, no online payment, no online
ordering — every product page tells the visitor to purchase in-store.