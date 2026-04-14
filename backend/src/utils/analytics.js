const https = require('https');
const { randomUUID } = require('crypto');

const GA_MEASUREMENT_ID = process.env.GA_MEASUREMENT_ID || process.env.VITE_GA_MEASUREMENT_ID;
const GA_API_SECRET = process.env.GA_API_SECRET;
const GA_HOST = 'www.google-analytics.com';
const GA_PATH = '/mp/collect';

const isConfigured = Boolean(GA_MEASUREMENT_ID && GA_API_SECRET);

const buildUserProperties = (userProperties = {}) => {
  if (!userProperties || typeof userProperties !== 'object') {
    return undefined;
  }

  return Object.entries(userProperties).reduce((acc, [key, value]) => {
    if (value === undefined || value === null) {
      return acc;
    }

    acc[key] = { value };
    return acc;
  }, {});
};

const postToMeasurementProtocol = (payload) =>
  new Promise((resolve, reject) => {
    if (!isConfigured) {
      return reject(new Error('Google Analytics Measurement Protocol not configured'));
    }

    const query = `measurement_id=${encodeURIComponent(GA_MEASUREMENT_ID)}&api_secret=${encodeURIComponent(GA_API_SECRET)}`;
    const stringified = JSON.stringify(payload);

    const request = https.request(
      {
        method: 'POST',
        host: GA_HOST,
        path: `${GA_PATH}?${query}`,
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(stringified),
        },
      },
      (response) => {
        const statusCode = response.statusCode || 0;
        const chunks = [];

        response.on('data', (chunk) => chunks.push(chunk));
        response.on('end', () => {
          const body = Buffer.concat(chunks).toString('utf8');

          if (statusCode >= 200 && statusCode < 300) {
            resolve({ statusCode, body });
          } else {
            const error = new Error(`GA Measurement Protocol error (${statusCode}): ${body}`);
            error.statusCode = statusCode;
            reject(error);
          }
        });
      }
    );

    request.on('error', reject);
    request.write(stringified);
    request.end();
  });

const ensureClientId = (clientId) => {
  if (clientId && typeof clientId === 'string') {
    return clientId;
  }
  return `srv_${randomUUID()}`;
};

const defaultEventParams = (params = {}) => ({
  engagement_time_msec: 1,
  ...params,
});

const forwardAnalyticsEvent = async ({
  eventName,
  params = {},
  clientId,
  userId,
  nonPersonalizedAds,
  userProperties,
  timestampMicros,
}) => {
  if (!eventName) {
    throw new Error('eventName is required');
  }

  const payload = {
    client_id: ensureClientId(clientId),
    user_id: userId,
    non_personalized_ads: nonPersonalizedAds,
    timestamp_micros: timestampMicros,
    user_properties: buildUserProperties(userProperties),
    events: [
      {
        name: eventName,
        params: defaultEventParams(params),
      },
    ],
  };

  return postToMeasurementProtocol(payload);
};

module.exports = {
  forwardAnalyticsEvent,
  isAnalyticsConfigured: isConfigured,
};
