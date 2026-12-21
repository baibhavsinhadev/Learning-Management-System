import { ArrowRightIcon, ArrowUpRightIcon } from "lucide-react";
import { Link } from "react-router-dom";

import useAuth from "@/hooks/use-auth";

export default function CallToAction() {
  const { user, openAuthModal } = useAuth();

  return (
    <section className="cta-section">
      <div className="cta-container">
        <h2 className="cta-title">Your next skill starts here.</h2>

        <p className="cta-description">
          Explore courses, build practical skills, and take the next step in
          your learning journey with GreatSkills.
        </p>

        <div className="cta-actions">
          <Link to="/courses" className="btn-cta-primary group">
            Explore Courses
            <ArrowUpRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
          </Link>

          {!user && (
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className="btn-cta-outline group"
            >
              Sign In
              <ArrowRightIcon className="size-4 transition-transform duration-300   group-hover:translate-x-0.5 motion-reduce:transition-none" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
