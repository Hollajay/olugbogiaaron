import { Gallery } from "@/components/gallery/gallery";
import { Hero } from "@/components/hero/hero";
import { IntroBook } from "@/components/intro/intro-book";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { Milestones } from "@/components/milestones/milestones";
import { Story } from "@/components/story/story";
import { Wishes } from "@/components/wishes/wishes";

export default function Home() {
  return (
    <>
      <IntroBook />
      <div id="site">
        <a
          href="#story"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-60 focus:rounded-full focus:bg-wine-800 focus:px-5 focus:py-3 focus:text-ivory-50"
        >
          Skip to content
        </a>
        <Navbar />
        <main>
          <Hero />
          <Story />
          <Milestones />
          <Gallery />
          <Wishes />
        </main>
        <Footer />
      </div>
    </>
  );
}
