import { Header } from "@/components/Header";
import { Opening } from "@/components/Opening";
import { About } from "@/components/About";
import { Work } from "@/components/Work";
import { Stack } from "@/components/Stack";
import { Experience } from "@/components/Experience";
import { Certificates } from "@/components/Certificates";
import { Contact } from "@/components/Contact";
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
      <Header />
      <main id="main">
        <Opening />
        <About />
        <Work />
        <Stack />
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
