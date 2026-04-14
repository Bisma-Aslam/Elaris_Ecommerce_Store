
  # SP22-BSE-087

  This is a code bundle for SP22-BSE-087. The original project is available at https://www.figma.com/design/oheeX6iPYXx5jh6pMu8KoA/SP22-BSE-087.

  ## Running the code

  Run `npm i` to install the dependencies.

  Run `npm run dev` to start the development server.

  ## Google Analytics

  The admin dashboard now sends analytics events through the backend using the GA4 Measurement Protocol. This guarantees real-time data even if the browser blocks `gtag.js`.

  1. In GA4, open **Admin → Data Streams → (your web stream)** and note the **Measurement ID** (`G-XXXXXXX`).
  2. In the same stream, scroll to **Measurement Protocol API secrets**, create a new secret, and copy its value.
  3. In `backend/.env` (or `backend/.env.local`) add:
    ```
    GA_MEASUREMENT_ID=G-XXXXXXX
    GA_API_SECRET=YOUR_SECRET
    ```
  4. Restart the backend server. The admin shell will automatically POST page views and events to `/api/analytics/event` which forwards them to GA.

  No frontend environment variable is required anymore; leave or remove `VITE_GA_MEASUREMENT_ID` if you previously added it.
  