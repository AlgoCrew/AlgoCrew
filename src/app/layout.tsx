import '@/styles/base.css'
import '@/resources/custom.css'
import '@/resources/tokens.css'
import '@/styles/motion.css'
import './global.scss'


import { SmoothScroll } from '@/components/SmoothScroll';
import { JsonLd, organizationSchema } from '@/components/seo/JsonLd';
// site-v2 shell (roadmap T3.11). The old Header/Footer stay in the repo until the cleanup release.
import { ConsentBanner, Footer, Header, MotionScope } from '@/components/layout';
import { baseURL, fontVariables } from '@/resources/base';
import { openGraph } from '@/resources/share';


// Site-wide defaults. Every page sets its own title and description; these apply only where one is missing.
const SITE_TITLE = "AlgoCrew | Cloud Engineering, DevSecOps & Compliance";
const SITE_DESCRIPTION =
  "Specialist cloud engineering partner: cloud consulting and migration, DevOps and DevSecOps, cloud security, compliance readiness and managed cloud services.";

export async function generateMetadata() {
  return {
    title: {
      default: SITE_TITLE,
      template: "%s | AlgoCrew",
    },
    description: SITE_DESCRIPTION,
    metadataBase: new URL(baseURL),
    alternates: {
      canonical: `${baseURL}/`,
    },
    authors: [{ name: "AlgoCrew", url: baseURL }],
    creator: "AlgoCrew",
    publisher: "AlgoCrew",
    openGraph: openGraph(SITE_TITLE, SITE_DESCRIPTION, `${baseURL}/`),
    // Title, description and image come from each page's Open Graph entry.
    twitter: { card: "summary_large_image", site: "@algocrew", creator: "@algocrew" },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/favicon.svg", type: "image/svg+xml" },
        { url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
        { url: "/favicon-16x16.png", type: "image/png", sizes: "16x16" },
      ],
      apple: { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    },
    manifest: "/manifest.json",
    // Search console ownership tokens, set in Vercel env vars (the HTML-tag method of each console).
    verification: {
      google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
      other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
        ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
        : undefined,
    },
  };
}


export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      suppressHydrationWarning
      lang="en"
      data-theme="light"
      className={`${fontVariables} body-overflow-overlay`}
    >
      <head>
        {/* Fonts are self-hosted via next/font/google — no Google Fonts CDN requests needed */}

        {/* In the head itself: a page's own `alternates` would replace a metadata entry. */}
        <link rel="alternate" type="application/rss+xml" title="AlgoCrew Insights" href={`${baseURL}/blog/rss.xml`} />
        <link rel="alternate" type="text/plain" title="LLM summary" href={`${baseURL}/llms.txt`} />

        {/* Organization (verified facts only, src/resources/site.ts) and WebSite */}
        <JsonLd data={organizationSchema()} />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "WebSite",
            "@id": baseURL + "/#website",
            url: baseURL,
            name: "AlgoCrew",
            publisher: { "@id": baseURL + "/#organization" },
          }}
        />

        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
      </head>

      <body suppressHydrationWarning className="body-overflow-overlay">
        {/* WCAG 2.4.1 (A) — skip repeated nav, jump to main content */}
        <a href="#main-content" className="skip-link">Skip to main content</a>
        <Header />
        <main id="main-content" tabIndex={-1}>{children}</main>
        <Footer />
        {/* Google Analytics loads only after consent (roadmap T3.08). */}
        <ConsentBanner />
        <MotionScope />
        <SmoothScroll />
      </body>
    </html>
  );
}
