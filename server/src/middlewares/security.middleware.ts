import helmet from "helmet";

import { isProduction } from "#app/config/env";

export const securityMiddleware = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'none'"],
      baseUri: ["'none'"],
      frameAncestors: ["'none'"],
      formAction: ["'none'"],
      upgradeInsecureRequests: isProduction ? [] : null,
    },
  },

  strictTransportSecurity: isProduction
    ? {
        maxAge: 31536000,
        includeSubDomains: false,
        preload: false,
      }
    : false,

  crossOriginResourcePolicy: {
    policy: "same-origin",
  },

  referrerPolicy: {
    policy: "no-referrer",
  },

  xFrameOptions: {
    action: "deny",
  },

  xContentTypeOptions: true,
  xPoweredBy: true,
});
