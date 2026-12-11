import type {
  PermissionAction,
  PermissionResourceType,
  UserRole,
  UserStatus,
} from "@/domain/enums";

export interface PermissionUser {
  readonly id: string;
  readonly role: UserRole | string;
  readonly status: UserStatus | string;
  readonly pastoralIds: readonly string[];
}

export interface PermissionResource {
  readonly type: PermissionResourceType;
  readonly pastoralId?: string | null;
}

const INSTITUTIONAL_ROLES_BY_RESOURCE: Record<
  PermissionResourceType,
  readonly UserRole[]
> = {
  user: ["admin"],
  site_settings: ["admin"],
  schedule: ["admin", "secretary", "liturgy"],
  livestream_override: ["admin", "secretary", "liturgy", "pascom"],
  banner: ["admin", "secretary", "pascom"],
  link_item: ["admin", "pascom"],
  event: ["admin", "secretary", "liturgy"],
  post: ["admin", "secretary", "liturgy", "pascom"],
  album: ["admin", "pascom"],
  community: ["admin", "secretary"],
  clergy: ["admin", "secretary"],
  pastoral: ["admin", "secretary"],
  media: ["admin", "secretary", "pascom"],
  audit_log: ["admin"],
};

const COORDINATOR_CONTENT_RESOURCES: ReadonlySet<PermissionResourceType> =
  new Set(["event", "post", "album"]);

function ownsPastoral(
  user: PermissionUser,
  pastoralId: string | null | undefined,
): boolean {
  if (!pastoralId) {
    return false;
  }
  return user.pastoralIds.includes(pastoralId);
}

/**
 * Função pura de autorização (docs/03-modelo-de-dados.md).
 * Deve ser chamada no servidor em todo server action, route handler e serviço protegido.
 */
export function can(
  user: PermissionUser | null | undefined,
  action: PermissionAction,
  resource: PermissionResource,
): boolean {
  if (!user || user.status !== "active") {
    return false;
  }

  // Log de auditoria é somente leitura e restrito a admin.
  if (resource.type === "audit_log") {
    return user.role === "admin" && action === "read";
  }

  // Exclusão definitiva é restrita a admin.
  if (action === "delete") {
    return user.role === "admin";
  }

  const allowedInstitutionalRoles =
    INSTITUTIONAL_ROLES_BY_RESOURCE[resource.type];

  if (allowedInstitutionalRoles.includes(user.role as UserRole)) {
    return true;
  }

  if (user.role === "coordinator") {
    if (!ownsPastoral(user, resource.pastoralId)) {
      return false;
    }

    if (COORDINATOR_CONTENT_RESOURCES.has(resource.type)) {
      return true;
    }

    if (resource.type === "pastoral") {
      return action === "read" || action === "update";
    }
  }

  return false;
}
