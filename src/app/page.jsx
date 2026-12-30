import About from "@/components/About";
import Faq from "@/components/Faq";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Journey from "@/components/Journey";
import Navbar from "@/components/Navbar";
import SceneDirector from "@/components/SceneDirector";
import Scene3D from "@/components/Scene3D";
import Projects from "@/components/Projects";
import ResumeContact from "@/components/ResumeContact";
import Services from "@/components/Services";
import Skills from "@/components/Skills";
import Testimonials from "@/components/Testimonials";

export default function Home() {
  return (
    <>
      <Navbar />
      <SceneDirector />
      <main id="main">
        <Hero />
        <About />
        <Services />
        <Skills />
        <Projects />
        <Journey />
        <Testimonials />
        <Faq />
        <ResumeContact />
      </main>
      <Footer />
      <Scene3D />
    </>
  );
}
