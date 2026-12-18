import { SiteHeader } from "@/components/layout/SiteHeader";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Layers } from "@/components/sections/Layers";
import { Work } from "@/components/sections/Work";
import { Approach } from "@/components/sections/Approach";
import { Experience } from "@/components/sections/Experience";
import { Certificates } from "@/components/sections/Certificates";
import { Contact } from "@/components/sections/Contact";
import { person } from "@/content/profile";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: person.name,
  jobTitle: person.title,
  email: `mailto:${person.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Cairo", addressCountry: "EG" },
  sameAs: [person.links.linkedin, person.links.github],
  knowsAbout: ["Next.js", "React", "TypeScript", "Node.js", "NestJS", "Apache Kafka", "PostgreSQL", "Redis"],
};

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <Hero />
        <About />
        <Layers />
        <Work />
        <Approach />
        <Experience />
        <Certificates />
        <Contact />
      </main>
      {/* Escape "<" so no string in the data can close the script tag early. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
