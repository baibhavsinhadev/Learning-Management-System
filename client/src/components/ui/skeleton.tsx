import type { ComponentPropsWithoutRef } from "react";

type SkeletonProps = ComponentPropsWithoutRef<"div">;

export default function Skeleton({ className = "", ...props }: SkeletonProps) {
  return (
    <div {...props} aria-hidden="true" className={`skeleton ${className}`} />
  );
}
