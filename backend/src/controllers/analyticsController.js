const { forwardAnalyticsEvent, isAnalyticsConfigured } = require('../utils/analytics');

const sanitizeParams = (params = {}) => {
  if (typeof params !== 'object' || Array.isArray(params)) {
    return {};
  }
  return Object.entries(params).reduce((acc, [key, value]) => {
    if (value === undefined) {
      return acc;
    }
    acc[key] = value;
    return acc;
  }, {});
};

exports.sendEvent = async (req, res, next) => {
  try {
    if (!isAnalyticsConfigured) {
      return res.status(503).json({ message: 'Analytics is not configured on the server.' });
    }

    const { eventName, params, clientId, userId, nonPersonalizedAds, userProperties, timestampMicros } = req.body || {};

    if (!eventName || typeof eventName !== 'string') {
      return res.status(400).json({ message: 'eventName is required.' });
    }

    await forwardAnalyticsEvent({
      eventName,
      params: sanitizeParams(params),
      clientId,
      userId,
      nonPersonalizedAds,
      userProperties,
      timestampMicros,
    });

    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};
