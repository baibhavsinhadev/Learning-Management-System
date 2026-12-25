import { createPortal } from "react-dom";

interface PageLoaderProps {
  message?: string;
  fullscreen?: boolean;
}

export default function PageLoader({
  message = "Loading your experience...",
  fullscreen = false,
}: PageLoaderProps) {
  const loader = (
    <div
      className={`page-loader ${fullscreen ? "page-loader-fullscreen" : ""}`}
    >
      <div className="page-loader-content">
        <div className="page-loader-spinner" aria-hidden="true">
          <span className="page-loader-ring" />

          <div className="page-loader-logo">
            <img src="/logo.svg" alt="" className="size-4" />
          </div>
        </div>

        <h2 className="page-loader-brand">GreatSkills</h2>

        <output className="page-loader-message block">{message}</output>
      </div>
    </div>
  );

  return fullscreen ? createPortal(loader, document.body) : loader;
}
