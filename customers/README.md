
  # Luxury Jewelry E-commerce Website (Copy) (Community)

  This is a code bundle for Luxury Jewelry E-commerce Website (Copy) (Community). The original project is available at https://www.figma.com/design/BlDwqlKTeZfgF2RKGA010r/Luxury-Jewelry-E-commerce-Website--Copy---Community-.

  ## Running the code

  Run `npm i` to install the dependencies.

  Run `npm run dev` to start the development server.

  ## Google Analytics

  Analytics is proxied through the Node backend via the GA4 Measurement Protocol, so storefront visits show up in real time even if the browser blocks `gtag.js`.

  1. In GA4, open **Admin → Data Streams**, select your web stream, and copy the **Measurement ID** (`G-XXXXXXX`).
  2. Still on the stream page, create an **API secret** under *Measurement Protocol API secrets* and copy it.
  3. Add both values to `backend/.env` (or `backend/.env.local`):
    ```
    GA_MEASUREMENT_ID=G-XXXXXXX
    GA_API_SECRET=YOUR_SECRET
    ```
  4. Restart the backend server. The storefront JS automatically posts page views to `/api/analytics/event`; no storefront-specific env var is needed.
  