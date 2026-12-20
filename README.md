# BidiBooks

An online ebook store: readers browse a catalog, buy books with Stripe and read them in the browser, picking up where they left off on any device. Admins manage books, authors and genres, and upload covers and ePub files to Backblaze B2.

> The interface is in Spanish and prices are in bolivianos (Bs). Code, commits and documentation are in English.

<!-- Live demo: add the URL here once deployed. -->
<!-- Screenshots: add docs/catalog.png, docs/book.png, docs/reader.png and docs/admin.png here. -->

## Features

**For readers**
- Catalog grouped by genre, and search by title or author.
- Checkout with Stripe (test mode). The book unlocks only after Stripe confirms the payment.
- In-browser ePub reader with adjustable text size. The reading position is saved automatically and restored next time.
- "Mis libros": the reader's library, with *continue reading* and *start again*.

**For admins**
- Upload books (ePub + cover) to Backblaze B2; each book is created as a Stripe product with a price.
- Create, edit and delete authors and genres; delete books; preview any book in the reader.

## Tech stack

| Area | Choice |
|---|---|
| Framework | Next.js 13 (pages router), React 18 |
| Data | MongoDB with Mongoose 6 |
| Auth | NextAuth 4 (credentials, JWT sessions), passwords hashed with bcrypt |
| Payments | Stripe Checkout |
| File storage | Backblaze B2 |
| UI | Semantic UI React, react-query, react-reader (epub.js) |

## How it works

```
pages/            UI pages (getServerSideProps loads data on the server)
  api/            REST endpoints used by the browser
lib/
  data.js         server-side data access shared by pages and API routes
  auth.js         NextAuth config + requireAuth / requirePageAuth helpers
  api.js          request helpers: field allowlists, error responses
models/           Mongoose schemas (Book, Author, Category, User, Compra = purchase)
components/       shared UI; components/admin/ holds the admin forms and tables
middleware.js     redirects non-admins away from /admin pages
```

**Purchase flow**

1. On a book page, the browser sends only the book id to `POST /api/stripe/sessions`.
2. The server takes the user from the session and the price from the database, creates a Stripe Checkout session and returns its URL.
3. After paying, Stripe redirects to `/checkout/success?session_id=…`. The server retrieves that session from Stripe, checks that it is **paid** and belongs to the signed-in user, and only then records the purchase (idempotently, so reloading the page is safe).

**Access rules**
- Every write API (books, authors, genres, users) requires an admin session; catalog reads are public.
- Sign-up only accepts username, email and password, so nobody can register as an admin.
- The ePub file URL is never returned by public endpoints (`select: false` on the schema). The reader page checks the purchase on the server before sending it.
- A user can only read and update their own purchases.

## Running it locally

**Requirements:** Node.js 18+, a MongoDB database (local or Atlas), a Stripe account in test mode, and a Backblaze B2 bucket (only needed to upload books).

```bash
git clone https://github.com/marianits/bidibooks.git
cd bidibooks
npm install
cp .env.example .env    # then fill in the values (see the comments in the file)
npm run dev             # http://localhost:3000
```

**Make yourself an admin:** sign up at `/signup`, then set your role in MongoDB:

```js
db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
```

Sign out and back in, then go to `/admin` to add genres, authors and books.

**Test a purchase:** use Stripe's test card `4242 4242 4242 4242`, any future expiry date and any CVC.

Other scripts: `npm run lint`, `npm run build`, `npm start`.

## What I'd improve

- **Stripe webhook.** Purchases are confirmed when the buyer returns to the success page. A `checkout.session.completed` webhook would also record payments when the buyer closes the tab before the redirect.
- **Private file storage.** ePub links are hidden from the API, but the bucket is public. A private bucket with short-lived download URLs would protect the files even if a link leaks.
- **Per-book prices.** Every book is created in Stripe at the same price; the admin form should set it.
- **Editing books.** Admins can create and delete books but not edit them yet.
- **Tests and CI.** Add API tests for the auth rules and the purchase flow, and a GitHub Action that runs lint and build on every push.
- **Upgrade Next.js.** 13.0.5 is old (it has a known middleware bypass, CVE-2025-29927). Admin data is protected by server-side checks, but the framework should still be upgraded.
- **Rate limiting** on sign-in and sign-up.
