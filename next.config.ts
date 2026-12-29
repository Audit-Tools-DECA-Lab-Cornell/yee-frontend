import { withSentryConfig } from "@sentry/nextjs/config";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	cacheComponents: true,
	// PostHog reverse proxy - routes ingestion through the app origin to avoid ad blockers.
	async rewrites() {
		return [
			{
				source: "/ingest/static/:path*",
				destination: "https://us-assets.i.posthog.com/static/:path*"
			},
			{
				source: "/ingest/array/:path*",
				destination: "https://us-assets.i.posthog.com/array/:path*"
			},
			{
				source: "/ingest/:path*",
				destination: "https://us.i.posthog.com/:path*"
			}
		];
	},
	// Required to support PostHog trailing-slash API requests.
	skipTrailingSlashRedirect: true,
	images: {
		remotePatterns: [
			{
				protocol: "https",
				hostname: "maps.googleapis.com"
			},
			{
				protocol: "https",
				hostname: "staticmap.openstreetmap.de"
			},
			{
				protocol: "https",
				hostname: "maps.wikimedia.org"
			}
		]
	}
};

// Wrap with Sentry so source maps upload at build time (only when
// SENTRY_AUTH_TOKEN is present) and client requests can tunnel past ad blockers.
export default withSentryConfig(nextConfig, {
	// For all available options, see:
	// https://docs.sentry.io/platforms/javascript/guides/nextjs/sourcemaps/uploading/bundler-plugin-options/

	org: "deca-lab-cornell",

	project: "yee-frontend",
	authToken: process.env.SENTRY_AUTH_TOKEN,

	// Only print logs for uploading source maps in CI
	silent: !process.env.CI,

	// For all available options, see:
	// https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

	// Upload a larger set of source maps for prettier stack traces (increases build time)
	widenClientFileUpload: true,

	// Route browser requests to Sentry through the app origin to circumvent ad-blockers.
	// The src/proxy.ts matcher must not cover this path, or client-side error reports will fail.
	tunnelRoute: "/monitoring",

	webpack: {
		// Enables automatic instrumentation of Vercel Cron Monitors. (Does not yet work with App Router route handlers.)
		// See the following for more information:
		// https://docs.sentry.io/product/crons/
		// https://vercel.com/docs/cron-jobs
		automaticVercelMonitors: true,

		// Tree-shaking options for reducing bundle size
		treeshake: {
			// Automatically tree-shake Sentry logger statements to reduce bundle size
			removeDebugLogging: true
		}
	}
});
