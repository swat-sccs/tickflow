// Field limits shared by the server actions and the form inputs.
// Kept free of server-only imports so client components can use it.
export const LIMITS = {
  taskTitle: 200,
  taskDescription: 5000,
  projectSlug: 20,
  projectTitle: 100,
  projectDescription: 2000,
} as const;

// Browsers ignore a `pattern` whose last "-" is not escaped.
export const SLUG_PATTERN = "[A-Za-z0-9_\\-]+";
