import type { Metadata, Viewport } from "next";
import { Host_Grotesk, JetBrains_Mono, Unbounded } from "next/font/google";
import { person, site } from "@/content/profile";
import "./globals.css";

const host = Host_Grotesk({ subsets: ["latin"], variable: "--font-host", display: "swap" });
const unbounded = Unbounded({ subsets: ["latin"], variable: "--font-unbounded", display: "swap", weight: ["600"] });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap", weight: ["400"] });

const description =
  "Senior Full Stack Engineer building web products with React, Next.js and Node.js, and the NestJS, Kafka and PostgreSQL systems behind them.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${person.name} · ${person.title}`,
    template: `%s · ${person.shortName}`,
  },
  description,
  applicationName: person.name,
  authors: [{ name: person.name, url: person.links.linkedin }],
  creator: person.name,
  keywords: [
    "Senior Full Stack Engineer",
    "Senior Frontend Engineer",
    "Next.js",
    "React",
    "TypeScript",
    "NestJS",
    "Kafka",
    "PostgreSQL",
    "Cairo",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: "/",
    siteName: person.name,
    title: `${person.name}, ${person.title}`,
    description,
    locale: "en_US",
    firstName: "Marina",
    lastName: "Lamey Gendey",
  },
  twitter: {
    card: "summary_large_image",
    title: `${person.name}, ${person.title}`,
    description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#05060c",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${host.variable} ${unbounded.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
