import GlobalGravityField from './components/GlobalGravityField';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Projects from './components/Projects';
import Skills from './components/Skills';
import Tools from './components/Tools';
import Education from './components/Education';
import Experience from './components/Experience';
import Contact from './components/Contact';
import Footer from './components/Footer';

export default function App() {
  return (
    <div className="min-h-screen bg-[#07050D] text-[#F5F0FA]">
      <GlobalGravityField />
      <Navbar />
      <main>
        <Hero />
        <About />
        <Projects />
        <Skills />
        <Tools />
        <Education />
        <Experience />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
