import Hero from "./components/hero";
import FeaturedCourses from "./components/featured-courses";
import FAQ from "./components/faq";
import CallToAction from "./components/call-to-action";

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
