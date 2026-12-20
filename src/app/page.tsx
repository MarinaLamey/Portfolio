import { Header } from "@/components/Header";
import { Projects } from "@/components/Projects";
import { About, Approach, Contact, Experience, Intro, Stack } from "@/components/Stops";
import { Certificates } from "@/components/Certificates";
import { Glide } from "@/components/Glide";
import { World } from "@/components/World";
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
      <World />
      <Glide />
      <main id="main">
        <Intro />
        <Projects />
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
