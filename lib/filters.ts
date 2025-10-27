export function toggleInSet(set: Set<string>, value: string) {
  const next = new Set(set);
  next.has(value) ? next.delete(value) : next.add(value);
  return next;
}

export const noFilters = {
  types: new Set<string>(),
  statuses: new Set<string>(),
  searchQuery: "",
};
