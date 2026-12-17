import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { person, site } from "@/content/profile";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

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
  themeColor: "#070708",
  colorScheme: "dark",
};

// Marks the document as JS-enabled before first paint, so intro elements can
// start hidden without a flash. Without JS, nothing is hidden.
const jsFlag = `document.documentElement.classList.add('js')`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={archivo.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: jsFlag }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
