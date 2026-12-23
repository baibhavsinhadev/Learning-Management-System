import type { CourseFormValues } from "@/types";
import type { SelectOption } from "@/components/ui/floating-select";

import { createElement } from "react";

import { SignalLowIcon, SignalMediumIcon, SignalIcon } from "lucide-react";

export const COURSE_LEVELS: SelectOption<CourseFormValues["level"]>[] = [
  {
    label: "Beginner",
    value: "Beginner",
    icon: createElement(SignalLowIcon),
    description: "No prior experience required",
  },
  {
    label: "Intermediate",
    value: "Intermediate",
    icon: createElement(SignalMediumIcon),
    description: "Basic knowledge recommended",
  },
  {
    label: "Advanced",
    value: "Advanced",
    icon: createElement(SignalIcon),
    description: "For experienced learners",
  },
];
