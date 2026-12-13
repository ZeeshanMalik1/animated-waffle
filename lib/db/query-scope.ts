import type { QueryFilter, Query } from "mongoose";

/**
 * Org-scoped query helper (conventions.md: "the org filter is never
 * forgotten"). Every service query flows through a scoped query so a
 * missing orgId filter is a type error, not a data leak.
 *
 * Usage:
 *   scoped(orgId, { projectId }) => { orgId, projectId }
 */
export function scoped<T = Record<string, unknown>>(
  orgId: string,
  extra?: QueryFilter<T>
): QueryFilter<T> {
  return { orgId, ...extra } as QueryFilter<T>;
}

/**
 * Return a Query pre-filtered to one org, for chainable use:
 *   scopedQuery(Task, orgId).find({ projectId })
 */
export function scopedQuery<T>(
  model: { find: (f: QueryFilter<unknown>) => Query<T[], T> },
  orgId: string
) {
  return model.find(scoped(orgId)) as Query<T[], T>;
}
