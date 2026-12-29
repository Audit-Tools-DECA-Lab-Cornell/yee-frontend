// Sentry edge-runtime SDK initialisation. Loaded via instrumentation.ts.
// A no-op when SENTRY_DSN / NEXT_PUBLIC_SENTRY_DSN is unset.
import * as Sentry from "@sentry/nextjs";

Sentry.init({
	dsn: process.env.SENTRY_DSN ?? process.env.NEXT_PUBLIC_SENTRY_DSN,
	tracesSampleRate: process.env.NODE_ENV === "development" ? 1.0 : 0.2,

	// Turns off collection of data that could identify users. Keep in sync with sentry.server.config.ts.
	dataCollection: {
		userInfo: false,
		graphQL: { document: false, variables: false },
		genAI: { inputs: false, outputs: false },
		databaseQueryData: false,
		queues: false,
		httpBodies: [],
		httpHeaders: { deny: ["forwarded", "-ip", "remote-", "via", "-user"] },
		cookies: { deny: ["forwarded", "-ip", "remote-", "via", "-user"] },
		urlQueryParams: { deny: ["forwarded", "-ip", "remote-", "via", "-user"] }
	}
});
