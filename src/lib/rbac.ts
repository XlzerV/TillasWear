import type { AdminRole } from "@prisma/client";

export const PERMISSIONS = [
  "dashboard:read",
  "products:read",
  "products:write",
  "collections:read",
  "collections:write",
  "orders:read",
  "orders:write",
  "delivery:read",
  "delivery:write",
  "newsletter:read",
  "newsletter:write",
  "settings:read",
  "settings:write",
  "exports:read",
  "audit:read",
  "security:write",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

const ROLE_PERMISSIONS: Record<AdminRole, readonly Permission[]> = {
  OWNER: PERMISSIONS,
  STAFF: [
    "dashboard:read",
    "products:read",
    "products:write",
    "collections:read",
    "collections:write",
    "orders:read",
    "orders:write",
    "delivery:read",
    "delivery:write",
    "newsletter:read",
    "newsletter:write",
  ],
  SUPPORT: [
    "dashboard:read",
    "products:read",
    "collections:read",
    "orders:read",
    "orders:write",
  ],
};

export function permissionsForRole(role: AdminRole): Permission[] {
  return [...(ROLE_PERMISSIONS[role] ?? [])];
}

export function hasPermission(role: AdminRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function requiredPermissionForPath(pathname: string): Permission | null {
  if (pathname.startsWith("/admin/produits")) return "products:read";
  if (pathname.startsWith("/admin/collections")) return "collections:read";
  if (pathname.startsWith("/admin/commandes")) return "orders:read";
  if (pathname.startsWith("/admin/livraison")) return "delivery:read";
  if (pathname.startsWith("/admin/newsletter")) return "newsletter:read";
  if (pathname.startsWith("/admin/parametres")) return "settings:read";
  if (pathname.startsWith("/admin/securite")) return "security:write";
  if (pathname.startsWith("/admin/journal")) return "audit:read";
  return "dashboard:read";
}

export class AuthorizationError extends Error {
  constructor(message = "Permissions insuffisantes.") {
    super(message);
    this.name = "AuthorizationError";
  }
}

export function assertPermission(role: AdminRole, permission: Permission): void {
  if (!hasPermission(role, permission)) throw new AuthorizationError();
}
