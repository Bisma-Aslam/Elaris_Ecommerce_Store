# Backend Service

Express + MongoDB API powering products, orders, Stripe checkout, and the new AI-assisted product copy workflow.

## Environment Variables

Copy `.env.example` (if present) or configure the following keys in your `.env`:

| Variable | Description |
| --- | --- |
| `MONGODB_URI` | Existing connection string for MongoDB. |
| `STRIPE_SECRET_KEY` | Existing Stripe server key. |
| `CLIENT_URLS` | CSV of allowed frontend origins. |
| `OPENROUTER_API_KEY` | **New.** Required for AI product copy. Create a key at [openrouter.ai](https://openrouter.ai/) with access to the free *Mistral 7B Instruct* model. |
| `OPENROUTER_MODEL` | Optional. Override the default `mistralai/mistral-7b-instruct:free`. |
| `OPENROUTER_SITE_URL` | Optional. Sent as `HTTP-Referer` to OpenRouter for analytics. |
| `OPENROUTER_APP_NAME` | Optional. Sent as `X-Title` to identify your app. |
| `AI_TIMEOUT_MS` | Optional. Milliseconds before AI requests are aborted (defaults to `20000`). |
| `GA_MEASUREMENT_ID` | New. GA4 measurement ID (format `G-XXXXXXX`) used by the Measurement Protocol relay. |
| `GA_API_SECRET` | New. API secret generated from the GA4 data stream page. Required for analytics forwarding. |

Restart the backend after adding new keys so the inference client can pick them up.

## AI Enhancement Endpoint

`POST /api/products/ai/enhance`

Body:
```json
{
  "name": "Celeste Diamond Ring",
  "category": "rings",
  "description": "Plain text description...",
  "keywords": ["diamond ring", "celeste"],
  "tags": ["fine-jewelry"],
  "highlights": ["rose gold", "VS diamonds"]
}
```

Successful responses return:
```json
{
  "prompt": "…full prompt sent to the model…",
  "raw": "…raw text from Hugging Face…",
  "suggestions": {
    "metaTitle": "…",
    "metaDescription": "…",
    "description": "…",
    "keywords": ["…"],
    "tags": ["…"]
  }
}
```

The admin dashboard consumes `suggestions` to hydrate SEO title, meta description, focus keywords, tags, and long-form copy.
