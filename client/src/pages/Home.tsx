import Hero from "@/components/sections/Hero";
import FeaturedCourses from "@/components/sections/FeaturedCourses";
import FAQ from "@/components/sections/FAQ";
import CallToAction from "@/components/sections/CallToAction";

export default function Home() {
  return (
    <div className="bg-white text-secondary">
      <Hero />
      <FeaturedCourses />
      <FAQ />
      <CallToAction />
    </div>
  );
}
