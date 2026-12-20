import { SparklesIcon, StarIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";

const REVIEWS_IMAGES = [
  "/images/people/person_1.jpg",
  "/images/people/person_2.jpg",
  "/images/people/person_3.jpg",
  "/images/people/person_4.jpg",
  "/images/people/person_5.jpg",
];

export default function Hero() {
  const navigate = useNavigate();

  return (
    <section className="pb-32 md:pb-4 bg-[url(/images/bg-with-grid.png)] bg-cover bg-center bg-no-repeat text-slate-800 text-sm">
      <div className="flex flex-col-reverse gap-10 md:flex-row px-4 md:px-16 lg:px-24 xl:px-32 mt-12 md:mt-32">
        <div className="max-md:text-center">
          <h5 className="text-4xl md:text-6xl/[76px] font-semibold max-w-xl bg-linear-to-r from-slate-900 to-[#6D8FE4] text-transparent bg-clip-text">
            Build Skills That Get You Hired
          </h5>

          <p className="text-sm md:text-base max-w-lg mt-6 max-md:px-2 text-slate-600">
            Join a world-class, personalized learning journey built to turn you
            into a high-performing tech professional — and get hired by top
            product companies.
          </p>

          <div className="flex items-center gap-4 mt-6 max-md:justify-center">
            <button
              onClick={() => navigate("/")}
              className="btn-hero-primary"
              type="button"
            >
              Get Started
            </button>

            <button
              onClick={() => navigate("/courses")}
              className="btn-hero-outline"
              type="button"
            >
              <SparklesIcon size={16} />
              <span>Our courses</span>
            </button>
          </div>

          <div className="flex items-center mt-9 max-md:justify-center">
            <div className="flex -space-x-3.5 pr-3">
              {REVIEWS_IMAGES.map((src, index) => (
                <img
                  key={src}
                  src={src}
                  alt="User"
                  className="size-10 border-2 border-white rounded-full hover:-translate-y-px transition"
                  style={{ zIndex: index + 1 }}
                />
              ))}
            </div>

            <div>
              <div className="flex items-center gap-px">
                {[1, 2, 3, 4, 5].map((star) => (
                  <StarIcon key={star} size={13} fill="#FF8F20" color="#FF8F20" />
                ))}
              </div>

              <p className="text-sm text-slate-500">Used by 1,000+ people</p>
            </div>
          </div>
        </div>

        <div className="w-full md:max-w-xs lg:max-w-lg">
          <img className="w-full h-auto" src="/images/users-group.png" alt="" />
        </div>
      </div>
    </section>
  );
}
