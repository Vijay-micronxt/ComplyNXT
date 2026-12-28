import { Nav } from "@/components/landing/Nav";
import { Hero } from "@/components/landing/Hero";
import { Obligations } from "@/components/landing/Obligations";
import { ReadinessCheck } from "@/components/landing/ReadinessCheck";
import { Features } from "@/components/landing/Features";
import { Industries } from "@/components/landing/Industries";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Faq } from "@/components/landing/Faq";
import { Contact, Footer } from "@/components/landing/Contact";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Obligations />
        <ReadinessCheck />
        <Features />
        <Industries />
        <HowItWorks />
        <Faq />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
