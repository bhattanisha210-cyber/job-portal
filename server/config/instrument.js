// Import with `import * as Sentry from "@sentry/node"` if you are using ESM
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: "https://d411f7f531c1b2b7e971a0a163dbb960@o4509938780405760.ingest.us.sentry.io/4509938785386496",
  integrations: [Sentry.mongoIntegration()],
  // Setting this option to true will send default PII data to Sentry.
  // For example, automatic IP address collection on events
  sendDefaultPii: true,
});
