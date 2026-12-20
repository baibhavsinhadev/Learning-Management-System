import { GraduationCapIcon, PresentationIcon } from "lucide-react";

const ROLE_OPTIONS = [
  {
    value: "student",
    label: "Student",
    icon: GraduationCapIcon,
    description: "Explore courses and develop new skills.",
  },
  {
    value: "instructor",
    label: "Instructor",
    icon: PresentationIcon,
    description: "Create courses and share your knowledge.",
  },
] as const;

export default ROLE_OPTIONS;
