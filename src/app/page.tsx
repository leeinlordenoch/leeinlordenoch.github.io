import { Hero } from "@/components/home/Hero";
import { About } from "@/components/home/About";
import { ProjectsIndex } from "@/components/home/ProjectsIndex";
import { Research } from "@/components/home/Research";
import { Skills } from "@/components/home/Skills";
import { Experience } from "@/components/home/Experience";
import { Contact } from "@/components/home/Contact";

export default function HomePage() {
  return (
    <>
      <Hero />
      <ProjectsIndex />
      <About />
      <Research />
      <Skills />
      <Experience />
      <Contact />
    </>
  );
}
