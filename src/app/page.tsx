import About from "@/components/About";
import AppsGrid from "@/components/AppsGrid";
import Hero from "@/components/Hero";

export default function Home() {
  return (
    <main id="main">
      <Hero />
      <AppsGrid />
      <About />
    </main>
  );
}
