import {
  LayersIcon,
  SproutIcon,
  ChartNoAxesColumnIncreasingIcon,
  ZapIcon,
  WalletIcon,
  GiftIcon,
  CreditCardIcon,
  ArrowDownWideNarrowIcon,
  CalendarDaysIcon,
  HistoryIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  ArrowDownAZIcon,
} from "lucide-react";

import type { CourseLevel, CourseSort } from "@/types";

import CustomSelect from "@/components/ui/custom-select";

import type { SelectOption } from "@/components/ui/floating-select";

export interface CourseFilterValues {
  level: CourseLevel | "";
  sort: CourseSort;
  price: "all" | "free" | "paid";
}

interface CourseFiltersProps {
  filters: CourseFilterValues;
  onChange: (filters: CourseFilterValues) => void;
}

const LEVEL_OPTIONS: SelectOption<CourseFilterValues["level"]>[] = [
  {
    label: "All levels",
    value: "",
    icon: <LayersIcon />,
  },
  {
    label: "Beginner",
    value: "Beginner",
    icon: <SproutIcon />,
  },
  {
    label: "Intermediate",
    value: "Intermediate",
    icon: <ChartNoAxesColumnIncreasingIcon />,
  },
  {
    label: "Advanced",
    value: "Advanced",
    icon: <ZapIcon />,
  },
];

const PRICE_OPTIONS: SelectOption<CourseFilterValues["price"]>[] = [
  {
    label: "All prices",
    value: "all",
    icon: <WalletIcon />,
  },
  {
    label: "Free courses",
    value: "free",
    icon: <GiftIcon />,
  },
  {
    label: "Paid courses",
    value: "paid",
    icon: <CreditCardIcon />,
  },
];

const SORT_OPTIONS: SelectOption<CourseSort>[] = [
  {
    label: "Newest first",
    value: "newest",
    icon: <CalendarDaysIcon />,
  },
  {
    label: "Oldest first",
    value: "oldest",
    icon: <HistoryIcon />,
  },
  {
    label: "Price: Low to high",
    value: "price_asc",
    icon: <ArrowUpIcon />,
  },
  {
    label: "Price: High to low",
    value: "price_desc",
    icon: <ArrowDownIcon />,
  },
  {
    label: "Title: A-Z",
    value: "title_asc",
    icon: <ArrowDownAZIcon />,
  },
];

export default function CourseFilters({
  filters,
  onChange,
}: CourseFiltersProps) {
  return (
    <div className="course-filters">
      <CustomSelect
        label="Course level"
        icon={<LayersIcon />}
        value={filters.level}
        options={LEVEL_OPTIONS}
        onChange={(level) =>
          onChange({
            ...filters,
            level,
          })
        }
        className="course-filter-level"
      />

      <CustomSelect
        label="Course price"
        icon={<WalletIcon />}
        value={filters.price}
        options={PRICE_OPTIONS}
        onChange={(price) =>
          onChange({
            ...filters,
            price,
          })
        }
        className="course-filter-price"
      />

      <CustomSelect
        label="Sort courses"
        icon={<ArrowDownWideNarrowIcon />}
        value={filters.sort}
        options={SORT_OPTIONS}
        onChange={(sort) =>
          onChange({
            ...filters,
            sort,
          })
        }
        className="course-filter-sort"
        align="end"
      />
    </div>
  );
}
