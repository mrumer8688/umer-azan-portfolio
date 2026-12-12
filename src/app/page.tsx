import About from "@/components/About";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Journey from "@/components/Journey";
import Navbar from "@/components/Navbar";
import Projects from "@/components/Projects";
import ResumeContact from "@/components/ResumeContact";
import Services from "@/components/Services";
import Skills from "@/components/Skills";
import Testimonials from "@/components/Testimonials";

export default function Home() {
  return (
    <>
      <Navbar />
      <main id="main">
        <Hero />
        <About />
        <Services />
        <Skills />
        <Projects />
        <Journey />
        <Testimonials />
        <ResumeContact />
      </main>
      <Footer />
    </>
  );
}
