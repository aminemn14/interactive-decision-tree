import { BASE_STATUSES, BASE_TYPES } from "./constants";

export function buildTypes(
  nodes: Array<{ type: string }>,
  activeTypes: Set<string>
) {
  return Array.from(
    new Set([
      ...BASE_TYPES,
      ...nodes.map((n) => n.type),
      ...Array.from(activeTypes),
    ])
  ).sort();
}

export function buildStatuses(
  nodes: Array<{ status: string }>,
  activeStatuses: Set<string>
) {
  return Array.from(
    new Set([
      ...BASE_STATUSES,
      ...nodes.map((n) => n.status),
      ...Array.from(activeStatuses),
    ])
  ).sort();
}

export function countBy<T extends string>(
  items: Array<Record<T, string>>,
  key: T
) {
  const m = new Map<string, number>();
  for (const it of items) m.set(it[key], (m.get(it[key]) ?? 0) + 1);
  return m;
}
