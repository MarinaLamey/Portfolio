import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Work } from "@/components/Work";
import { About, Approach, Contact, Experience, Stack } from "@/components/Stops";
import { Certificates } from "@/components/Certificates";
import { Glide } from "@/components/Glide";
import { Universe } from "@/components/Universe";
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
      <Universe />
      <Glide />
      <main id="main">
        <Hero />
        <Work />
        <About />
        <Stack />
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
