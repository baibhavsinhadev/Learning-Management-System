import assert from "node:assert/strict";

import {
  createCourseSchema,
  updateCourseSchema,
  courseParamsSchema,
  courseQuerySchema,
} from "#app/modules/courses/validation/index";

const validCourse = {
  title: "Complete React Development",
  description: "Learn React development by building practical applications.",
  category: "Web Development",
  level: "Beginner",
  price: 4999,
};

function verify(name: string, callback: () => void): void {
  callback();
  console.log(`PASS: ${name}`);
}

// 1. Valid course
verify("Valid course accepted", () => {
  assert.equal(createCourseSchema.safeParse(validCourse).success, true);
});

// 2. Default values
verify("Default values applied", () => {
  const course = createCourseSchema.parse({
    title: validCourse.title,
    description: validCourse.description,
    category: validCourse.category,
  });

  assert.equal(course.level, "Beginner");
  assert.equal(course.price, 0);
});

// 3. Invalid title
verify("Invalid title rejected", () => {
  assert.equal(
    createCourseSchema.safeParse({
      ...validCourse,
      title: "Hi",
    }).success,
    false,
  );
});

// 4. Invalid description
verify("Invalid description rejected", () => {
  assert.equal(
    createCourseSchema.safeParse({
      ...validCourse,
      description: "Short",
    }).success,
    false,
  );
});

// 5. Invalid price
verify("Negative price rejected", () => {
  assert.equal(
    createCourseSchema.safeParse({
      ...validCourse,
      price: -100,
    }).success,
    false,
  );
});

// 6. Fractional price
verify("Fractional price rejected", () => {
  assert.equal(
    createCourseSchema.safeParse({
      ...validCourse,
      price: 49.99,
    }).success,
    false,
  );
});

// 7. Invalid difficulty
verify("Invalid level rejected", () => {
  assert.equal(
    createCourseSchema.safeParse({
      ...validCourse,
      level: "Expert",
    }).success,
    false,
  );
});

// 8. Unauthorized fields
verify("Unauthorized fields rejected", () => {
  assert.equal(
    createCourseSchema.safeParse({
      ...validCourse,
      instructor: "507f1f77bcf86cd799439011",
      status: "published",
    }).success,
    false,
  );
});

// 9. Partial update
verify("Partial update accepted", () => {
  assert.equal(
    updateCourseSchema.safeParse({
      price: 2999,
    }).success,
    true,
  );
});

// 10. Empty update
verify("Empty update rejected", () => {
  assert.equal(updateCourseSchema.safeParse({}).success, false);
});

// 11. Valid identifier
verify("Valid course ID accepted", () => {
  assert.equal(
    courseParamsSchema.safeParse({
      courseId: "507f1f77bcf86cd799439011",
    }).success,
    true,
  );
});

// 12. Invalid identifier
verify("Invalid course ID rejected", () => {
  assert.equal(
    courseParamsSchema.safeParse({
      courseId: "invalid-id",
    }).success,
    false,
  );
});

// 13. Query defaults
verify("Query defaults applied", () => {
  const query = courseQuerySchema.parse({});

  assert.equal(query.page, 1);
  assert.equal(query.limit, 12);
  assert.equal(query.sort, "newest");
});

// 14. Query transformations
verify("Query values transformed correctly", () => {
  const query = courseQuerySchema.parse({
    page: "2",
    limit: "24",
    free: "false",
    search: "  React  ",
  });

  assert.equal(query.page, 2);
  assert.equal(query.limit, 24);
  assert.equal(query.free, false);
  assert.equal(query.search, "React");
});

// 15. Invalid pagination
verify("Invalid pagination rejected", () => {
  assert.equal(
    courseQuerySchema.safeParse({
      page: "0",
      limit: "1000",
    }).success,
    false,
  );
});

// 16. Invalid sort
verify("Invalid sorting rejected", () => {
  assert.equal(
    courseQuerySchema.safeParse({
      sort: "invalid",
    }).success,
    false,
  );
});

// 17. Unknown query parameters
verify("Unknown query parameters rejected", () => {
  assert.equal(
    courseQuerySchema.safeParse({
      unknown: "value",
    }).success,
    false,
  );
});

console.log("\nAll 17 course validation checks passed.");
