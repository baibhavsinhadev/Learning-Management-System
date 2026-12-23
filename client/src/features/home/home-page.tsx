import CallToAction from "./components/call-to-action";
import FAQ from "./components/faq";
import FeaturedCourses from "./components/featured-courses";
import Hero from "./components/hero";

export default function HomePage() {
  return (
    <div className="bg-white text-secondary">
      <Hero />
      <FeaturedCourses />
      <FAQ />
      <CallToAction />
    </div>
  );
}
