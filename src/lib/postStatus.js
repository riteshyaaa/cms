// Legal post status transitions. Same-status (no-op) is always allowed.
const TRANSITIONS = {
  DRAFT: ["PUBLISHED", "ARCHIVED", "DELETED"],
  PUBLISHED: ["DRAFT", "ARCHIVED", "DELETED"],
  ARCHIVED: ["DRAFT", "PUBLISHED", "DELETED"],
  DELETED: ["DRAFT"],
};

export const isLegalTransition = (from, to) =>
  from === to || (TRANSITIONS[from] ?? []).includes(to);
