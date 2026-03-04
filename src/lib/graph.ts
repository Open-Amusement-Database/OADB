import type { OrganizationEntry, RelationshipEntry } from "./data";

export type OrgGraph = {
  incoming: RelationshipEntry[];
  outgoing: RelationshipEntry[];
  upstreamOrgs: OrganizationEntry[];
  downstreamOrgs: OrganizationEntry[];
};

export function getOrgGraph(
  orgId: string,
  organizations: OrganizationEntry[],
  relationships: RelationshipEntry[],
): OrgGraph {
  const orgById = new Map(organizations.map((organization) => [organization.data.id, organization]));

  const incoming = relationships.filter((rel) => rel.data.toOrgId === orgId);
  const outgoing = relationships.filter((rel) => rel.data.fromOrgId === orgId);

  const upstreamOrgs = incoming
    .map((rel) => orgById.get(rel.data.fromOrgId))
    .filter((org): org is OrganizationEntry => Boolean(org));

  const downstreamOrgs = outgoing
    .map((rel) =>
      typeof rel.data.toOrgId === "string" ? orgById.get(rel.data.toOrgId) : undefined,
    )
    .filter((org): org is OrganizationEntry => Boolean(org));

  return { incoming, outgoing, upstreamOrgs, downstreamOrgs };
}

export function renderOrgRelationshipTree(
  rootOrgId: string,
  organizations: OrganizationEntry[],
  relationships: RelationshipEntry[],
): string[] {
  const orgById = new Map(organizations.map((organization) => [organization.data.id, organization]));
  const outgoingByOrgId = new Map<string, RelationshipEntry[]>();

  for (const rel of relationships) {
    const list = outgoingByOrgId.get(rel.data.fromOrgId) ?? [];
    list.push(rel);
    outgoingByOrgId.set(rel.data.fromOrgId, list);
  }

  const lines: string[] = [];
  const visited = new Set<string>();

  const walk = (orgId: string, depth: number) => {
    if (visited.has(orgId)) {
      lines.push(`${"  ".repeat(depth)}- (cycle) ${orgById.get(orgId)?.data.name ?? orgId}`);
      return;
    }

    visited.add(orgId);
    const children = outgoingByOrgId.get(orgId) ?? [];
    for (const rel of children) {
      if (typeof rel.data.toOrgId !== "string") {
        continue;
      }
      const target = orgById.get(rel.data.toOrgId);
      const relationLabel = rel.data.relationType;
      lines.push(
        `${"  ".repeat(depth)}- ${relationLabel} -> ${target?.data.name ?? rel.data.toOrgId}`,
      );
      walk(rel.data.toOrgId, depth + 1);
    }
  };

  lines.push(orgById.get(rootOrgId)?.data.name ?? rootOrgId);
  walk(rootOrgId, 1);
  return lines;
}
