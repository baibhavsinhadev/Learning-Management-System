import { FilePenLineIcon, GlobeIcon, LayersIcon } from "lucide-react";

import type { CourseStatus } from "@/types";

import CustomSelect from "@/components/ui/custom-select";

import type { SelectOption } from "@/components/ui/floating-select";

export type InstructorStatusFilter = "all" | CourseStatus;

interface CourseStatusFilterProps {
  value: InstructorStatusFilter;
  onChange: (value: InstructorStatusFilter) => void;
}

const STATUS_OPTIONS: SelectOption<InstructorStatusFilter>[] = [
  {
    label: "All statuses",
    value: "all",
    icon: <LayersIcon />,
  },
  {
    label: "Published",
    value: "published",
    icon: <GlobeIcon />,
  },
  {
    label: "Draft",
    value: "draft",
    icon: <FilePenLineIcon />,
  },
];

export default function CourseStatusFilter({
  value,
  onChange,
}: CourseStatusFilterProps) {
  return (
    <CustomSelect
      label="Filter courses by status"
      value={value}
      options={STATUS_OPTIONS}
      onChange={onChange}
      icon={<LayersIcon />}
      align="end"
      className="w-full sm:w-40"
    />
  );
}
