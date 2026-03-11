# NS1 Signal — Setup Guide

## You need (all free, no credit card):
1. GitHub account → github.com/signup
2. Vercel account → vercel.com (sign up WITH GitHub)

---

## Step 1 — Put this folder on GitHub

1. Go to **github.com** and sign in
2. Click the **+** button (top right) → **New repository**
3. Name it `ns1-signal`, keep everything default, click **Create repository**
4. On the next page click **uploading an existing file**
5. Drag the entire `ns1-signal` folder contents (index.html, vercel.json, and the api folder) into the upload area
6. Click **Commit changes**

---

## Step 2 — Deploy to Vercel

1. Go to **vercel.com** and click **Sign up with GitHub**
2. Click **Add New Project**
3. Find `ns1-signal` in the list and click **Import**
4. Click **Deploy** (no settings to change)
5. Wait ~30 seconds → Vercel gives you a live URL like `ns1-signal.vercel.app`

---

## Step 3 — Open your live URL

That's it. Open the Vercel URL, paste your Groq key, and everything works.

The Intel tab fetches directly from competitor websites through the Vercel backend — no CORS issues.
