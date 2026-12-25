export function isDuplicateEnrollmentError(error: unknown): boolean {
  if (
    typeof error !== "object" ||
    error === null ||
    !("code" in error) ||
    error.code !== 11000
  ) {
    return false;
  }

  if (
    !("keyPattern" in error) ||
    typeof error.keyPattern !== "object" ||
    error.keyPattern === null
  ) {
    return false;
  }

  const pattern = error.keyPattern;

  return (
    "student" in pattern &&
    "course" in pattern &&
    pattern.student === 1 &&
    pattern.course === 1
  );
}
