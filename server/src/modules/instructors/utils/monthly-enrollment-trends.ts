import { INSTRUCTOR_ANALYTICS_CONFIG } from "../instructor.constants.js";

import type { MonthlyEnrollmentTrend } from "../instructor.types.js";

export function getMonthlyTrendRange(now = new Date()) {
  const months = INSTRUCTOR_ANALYTICS_CONFIG.TREND_MONTHS;
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const startDate = new Date(Date.UTC(year, month - months + 1, 1));
  const endDate = new Date(Date.UTC(year, month + 1, 1));

  return { startDate, endDate };
}

export function fillMonthlyEnrollmentTrends(
  records: MonthlyEnrollmentTrend[],
  now = new Date(),
): MonthlyEnrollmentTrend[] {
  const { startDate } = getMonthlyTrendRange(now);

  const counts = new Map(
    records.map((record) => [record.month, record.enrollments]),
  );

  return Array.from(
    { length: INSTRUCTOR_ANALYTICS_CONFIG.TREND_MONTHS },

    (_, index) => {
      const date = new Date(
        Date.UTC(
          startDate.getUTCFullYear(),
          startDate.getUTCMonth() + index,
          1,
        ),
      );

      const month = date.toISOString().slice(0, 7);
      return { month, enrollments: counts.get(month) ?? 0 };
    },
  );
}
