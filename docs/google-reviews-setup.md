# Connecting Google Business reviews

The website shows the reviews from the JapLan Tours Google Business Profile
next to its own reviews, with one combined star rating. New Google reviews
appear on the site automatically (within about 6 hours).

How it works: `api/google-reviews.ts` runs on Vercel, signs in to Google with
the keys below, reads the reviews and returns them to the website. Until the
keys are set, the site simply shows its own reviews, as before.

You do the steps below once. You need the Google account that **owns** the
JapLan Tours Business Profile.

---

## 1. Ask Google for API access (takes the longest)

Google keeps the Business Profile APIs closed until it approves a project.

1. Go to https://console.cloud.google.com and create a project, for example
   `japlan-tours-reviews`. Note its **project number** (Dashboard → Project info).
2. Open https://developers.google.com/my-business/content/prereqs and submit the
   **access request form** linked there, with the project number and the
   owner's email. Google lists its current requirements on that page (a
   verified Business Profile, a website, and so on).
3. Wait for Google's approval email. Before approval, the API quota shows
   **0 requests per minute** (APIs & Services → the API → Quotas), and nothing
   below will work yet.

## 2. Turn on the APIs

In the same Cloud project, open **APIs & Services → Library** and enable:

- Google My Business API (this one reads the reviews)
- My Business Account Management API
- My Business Business Information API

## 3. Create the sign-in keys

1. **Google Auth Platform** (or "OAuth consent screen"):
   - User type: **External**. Fill in the app name (JapLan Tours) and the
     support email.
   - Add the scope `https://www.googleapis.com/auth/business.manage`.
   - Set the publishing status to **In production**. While it says *Testing*,
     Google stops the connection after 7 days.
2. **Clients → Create client**: application type **Desktop app**.
   Copy the **Client ID** and **Client secret**.

## 4. Get the remaining keys

On a computer with this project and Node.js:

```bash
GOOGLE_CLIENT_ID=xxx GOOGLE_CLIENT_SECRET=yyy node scripts/google-auth.mjs
```

A browser window opens. Sign in with the account that owns the Business
Profile and allow access. If Google warns that it "hasn't verified this app",
choose **Advanced → Go to JapLan Tours**: it is your own app.

The terminal then prints five lines:

```
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_REFRESH_TOKEN=...
GOOGLE_ACCOUNT_ID=...
GOOGLE_LOCATION_ID=...
```

Keep them private. They give read and reply access to the Business Profile.

Tip: with the client ID and secret already in `.env.local`, run
`node scripts/google-auth.mjs --save` instead. It writes the refresh token and
both IDs straight into `.env.local`, so the token never appears on screen.

## 5. Add the keys to Vercel

1. Vercel → the JapLan Tours project → **Settings → Environment Variables**.
2. Add the five values, ticking **Production** and **Preview**.
3. **Redeploy** the latest deployment (Deployments → ⋯ → Redeploy). New keys
   only apply to new deployments.

## 6. Check it

- Open https://www.japlantours.com/api/google-reviews. You should see
  `"configured": true` and the reviews.
- On the admin page, the **Reviews** tab shows a status box. It turns green
  with the number of Google reviews, or explains what is wrong.

To try it on your own computer first, put the five lines in `.env.local`
(never commit this file) and run `npm run dev`.

---

## Good to know

- **Refresh:** Vercel keeps the Google answer for 6 hours, so a new Google
  review can take up to about 6 hours to appear.
- **Shown exactly as written:** reviews keep the reviewer's own words. Google's
  automatic translation is removed, and replies from JapLan Tours are shown
  under the review.
- **Star-only reviews** (no text) count toward the combined rating but are not
  shown as cards.
- **Deleting or replying:** do it in Google Business Profile. The website
  follows on the next refresh.
- **If the status box says the sign-in was rejected**, for example after the
  owner removed access or changed security settings, run step 4 again and
  update `GOOGLE_REFRESH_TOKEN` in Vercel.
