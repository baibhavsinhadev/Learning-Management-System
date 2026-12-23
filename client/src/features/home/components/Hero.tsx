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
    <section className="bg-[url(/images/bg-with-grid.png)] bg-cover bg-center bg-no-repeat pb-32 text-sm text-slate-800 md:pb-4">
      <div className="mt-12 flex flex-col-reverse gap-10 px-4 md:mt-32 md:flex-row md:px-16 lg:px-24 xl:px-32">
        <div className="max-md:text-center">
          <h5 className="max-w-xl bg-linear-to-r from-slate-900 to-[#6D8FE4] bg-clip-text text-4xl font-semibold text-transparent md:text-6xl/[76px]">
            Build Skills That Get You Hired
          </h5>

          <p className="mt-6 max-w-lg text-sm text-slate-600 max-md:px-2 md:text-base">
            Join a world-class, personalized learning journey built to turn you
            into a high-performing tech professional — and get hired by top
            product companies.
          </p>

          <div className="mt-6 flex items-center gap-4 max-md:justify-center">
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

          <div className="mt-9 flex items-center max-md:justify-center">
            <div className="flex -space-x-3.5 pr-3">
              {REVIEWS_IMAGES.map((src, index) => (
                <img
                  key={src}
                  src={src}
                  alt="User"
                  className="size-10 rounded-full border-2 border-white transition hover:-translate-y-px"
                  style={{ zIndex: index + 1 }}
                />
              ))}
            </div>

            <div>
              <div className="flex items-center gap-px">
                {[1, 2, 3, 4, 5].map((star) => (
                  <StarIcon
                    key={star}
                    size={13}
                    fill="#FF8F20"
                    color="#FF8F20"
                  />
                ))}
              </div>

              <p className="text-sm text-slate-500">Used by 1,000+ people</p>
            </div>
          </div>
        </div>

        <div className="w-full md:max-w-xs lg:max-w-lg">
          <img className="h-auto w-full" src="/images/users-group.png" alt="" />
        </div>
      </div>
    </section>
  );
}
