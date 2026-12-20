import type { Metadata, Viewport } from "next";
import { Host_Grotesk } from "next/font/google";
import { person, site } from "@/content/profile";
import "./globals.css";

const host = Host_Grotesk({ subsets: ["latin"], variable: "--font-host", display: "swap" });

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
  themeColor: "#000000",
  colorScheme: "dark",
};

// The opening animation plays once per visit. Coming back in the same tab, or
// arriving on a #link, shows the finished page at once.
const introFlag = `try{if(location.hash||sessionStorage.opened)document.documentElement.classList.add('opened');sessionStorage.opened=1}catch{}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={host.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introFlag }} />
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
