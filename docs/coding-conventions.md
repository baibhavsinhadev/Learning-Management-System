# GreatSkills — Coding Conventions

## Purpose

Maintain a consistent, readable, scalable and type-safe frontend codebase.

## File and Folder Naming

- Use kebab-case for files and folders.
- Components: `course-card.tsx`
- Pages: `courses-page.tsx`
- Layouts: `main-layout.tsx`
- Hooks: `use-auth.ts`
- Contexts: `auth-context.ts`
- Providers: `auth-provider.tsx`
- Types: `course.types.ts`
- Services: `course.service.ts`
- Constants: `course.constants.ts`
- Validation: `course.validation.ts`
- Mock data: `courses.mock.ts`
- Utilities: `format-price.ts`
- Skeletons: `course-card-skeleton.tsx`
- Stylesheets: `course-card.css`
- Tests: `course-card.test.tsx`

Standard configuration filenames are exempt.

## React Components

- Use PascalCase for component names.
- Use function declarations for primary components.
- Use default exports for primary components and pages.
- Use named exports for types, utilities, services and constants.
- Name component props using the ComponentNameProps convention.
- Prefer one primary component per file.

## TypeScript

- Use PascalCase for interfaces and type aliases.
- Use camelCase for variables and functions.
- Use UPPER_SNAKE_CASE for shared constants.
- Prefer explicit domain types over duplicated interfaces.
- Avoid unnecessary any types.
- Use import type for type-only imports.
- Preserve MongoDB identifiers such as `_id`.

## Boolean Naming

Use descriptive boolean prefixes:

- isLoading
- isSubmitting
- hasLectures
- canSubmit
- shouldShowPreview

## Event Handlers

- Local event handlers use the handle prefix.
- Callback props use the on prefix.
- Service functions use descriptive action verbs.

Examples: handleSubmit, onChange, getCourses, createCourse and deleteCourse.

## CSS

- Use Tailwind CSS utilities and shared component classes.
- Use kebab-case for custom CSS classes.
- Prefix feature-specific classes with the feature name.
- Use is- prefixes for state classes.
- Reuse centralized theme tokens.
- Avoid unnecessary duplication and hardcoded theme values.

## Imports

Organize imports in the following order:

1. React
2. External dependencies
3. Shared components
4. Shared hooks and utilities
5. Types
6. Local feature modules

Use the @/ alias for cross-directory imports and relative imports for nearby modules.

## General Guidelines

- Prefer descriptive names over abbreviations.
- Avoid premature optimization.
- Keep components focused on a clear responsibility.
- Preserve accessibility and responsive behavior.
- Run formatting, linting, type checking and production build checks before committing.
- Preserve existing functionality throughout refactoring.
