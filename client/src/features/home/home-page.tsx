import Hero from "@/features/home/components/hero";
import FeaturedCourses from "@/features/home/components/featured-courses";
import FAQ from "@/features/home/components/faq";
import CallToAction from "@/features/home/components/call-to-action";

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
