import Hero from "@/features/home/components/Hero";
import FeaturedCourses from "@/features/home/components/FeaturedCourses";
import FAQ from "@/features/home/components/FAQ";
import CallToAction from "@/features/home/components/CallToAction";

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
