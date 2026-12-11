import { describe, expect, it } from "vitest";
import {
  PERMISSION_ACTIONS,
  PERMISSION_RESOURCES,
  USER_ROLES,
  type PermissionAction,
  type PermissionResourceType,
  type UserRole,
} from "@/domain/enums";
import { can, type PermissionUser } from "@/domain/permissions/can";

const PASTORAL_A = "507f1f77bcf86cd799439011";
const PASTORAL_B = "507f1f77bcf86cd799439022";

function makeUser(
  role: UserRole,
  overrides: Partial<PermissionUser> = {},
): PermissionUser {
  return {
    id: "507f1f77bcf86cd799439099",
    role,
    status: "active",
    pastoralIds: role === "coordinator" ? [PASTORAL_A] : [],
    ...overrides,
  };
}

/**
 * Matriz completa de docs/03-modelo-de-dados.md para ações não-destrutivas.
 * Para coordinator, representa acesso a recurso COM pastoralId === PASTORAL_A.
 */
const EXPECTED_MATRIX: Record<
  PermissionResourceType,
  Record<UserRole, readonly PermissionAction[]>
> = {
  user: {
    admin: [
      "read",
      "create",
      "update",
      "publish",
      "unpublish",
      "archive",
      "delete",
    ],
    secretary: [],
    liturgy: [],
    pascom: [],
    coordinator: [],
  },
  site_settings: {
    admin: [
      "read",
      "create",
      "update",
      "publish",
      "unpublish",
      "archive",
      "delete",
    ],
    secretary: [],
    liturgy: [],
    pascom: [],
    coordinator: [],
  },
  schedule: {
    admin: [
      "read",
      "create",
      "update",
      "publish",
      "unpublish",
      "archive",
      "delete",
    ],
    secretary: ["read", "create", "update", "publish", "unpublish", "archive"],
    liturgy: ["read", "create", "update", "publish", "unpublish", "archive"],
    pascom: [],
    coordinator: [],
  },
  livestream_override: {
    admin: [
      "read",
      "create",
      "update",
      "publish",
      "unpublish",
      "archive",
      "delete",
    ],
    secretary: ["read", "create", "update", "publish", "unpublish", "archive"],
    liturgy: ["read", "create", "update", "publish", "unpublish", "archive"],
    pascom: ["read", "create", "update", "publish", "unpublish", "archive"],
    coordinator: [],
  },
  banner: {
    admin: [
      "read",
      "create",
      "update",
      "publish",
      "unpublish",
      "archive",
      "delete",
    ],
    secretary: ["read", "create", "update", "publish", "unpublish", "archive"],
    liturgy: [],
    pascom: ["read", "create", "update", "publish", "unpublish", "archive"],
    coordinator: [],
  },
  link_item: {
    admin: [
      "read",
      "create",
      "update",
      "publish",
      "unpublish",
      "archive",
      "delete",
    ],
    secretary: [],
    liturgy: [],
    pascom: ["read", "create", "update", "publish", "unpublish", "archive"],
    coordinator: [],
  },
  event: {
    admin: [
      "read",
      "create",
      "update",
      "publish",
      "unpublish",
      "archive",
      "delete",
    ],
    secretary: ["read", "create", "update", "publish", "unpublish", "archive"],
    liturgy: ["read", "create", "update", "publish", "unpublish", "archive"],
    pascom: [],
    coordinator: [
      "read",
      "create",
      "update",
      "publish",
      "unpublish",
      "archive",
    ],
  },
  post: {
    admin: [
      "read",
      "create",
      "update",
      "publish",
      "unpublish",
      "archive",
      "delete",
    ],
    secretary: ["read", "create", "update", "publish", "unpublish", "archive"],
    liturgy: ["read", "create", "update", "publish", "unpublish", "archive"],
    pascom: ["read", "create", "update", "publish", "unpublish", "archive"],
    coordinator: [
      "read",
      "create",
      "update",
      "publish",
      "unpublish",
      "archive",
    ],
  },
  album: {
    admin: [
      "read",
      "create",
      "update",
      "publish",
      "unpublish",
      "archive",
      "delete",
    ],
    secretary: [],
    liturgy: [],
    pascom: ["read", "create", "update", "publish", "unpublish", "archive"],
    coordinator: [
      "read",
      "create",
      "update",
      "publish",
      "unpublish",
      "archive",
    ],
  },
  community: {
    admin: [
      "read",
      "create",
      "update",
      "publish",
      "unpublish",
      "archive",
      "delete",
    ],
    secretary: ["read", "create", "update", "publish", "unpublish", "archive"],
    liturgy: [],
    pascom: [],
    coordinator: [],
  },
  clergy: {
    admin: [
      "read",
      "create",
      "update",
      "publish",
      "unpublish",
      "archive",
      "delete",
    ],
    secretary: ["read", "create", "update", "publish", "unpublish", "archive"],
    liturgy: [],
    pascom: [],
    coordinator: [],
  },
  pastoral: {
    admin: [
      "read",
      "create",
      "update",
      "publish",
      "unpublish",
      "archive",
      "delete",
    ],
    secretary: ["read", "create", "update", "publish", "unpublish", "archive"],
    liturgy: [],
    pascom: [],
    coordinator: ["read", "update"],
  },
  media: {
    admin: [
      "read",
      "create",
      "update",
      "publish",
      "unpublish",
      "archive",
      "delete",
    ],
    secretary: ["read", "create", "update", "publish", "unpublish", "archive"],
    liturgy: [],
    pascom: ["read", "create", "update", "publish", "unpublish", "archive"],
    coordinator: [],
  },
  audit_log: {
    admin: ["read"],
    secretary: [],
    liturgy: [],
    pascom: [],
    coordinator: [],
  },
};

const MATRIX_CASES = PERMISSION_RESOURCES.flatMap((resourceType) =>
  USER_ROLES.flatMap((role) =>
    PERMISSION_ACTIONS.map((action) => ({
      resourceType,
      role,
      action,
      expected: EXPECTED_MATRIX[resourceType][role].includes(action),
    })),
  ),
);

describe("can() — matriz completa de permissões (docs/03)", () => {
  it.each(MATRIX_CASES)(
    "$role · $action · $resourceType => $expected",
    ({ role, action, resourceType, expected }) => {
      const user = makeUser(role);
      const resource =
        role === "coordinator"
          ? { type: resourceType, pastoralId: PASTORAL_A }
          : { type: resourceType };

      expect(can(user, action, resource)).toBe(expected);
    },
  );

  it("nega acesso quando usuário é nulo, indefinido, disabled ou invited", () => {
    expect(can(null, "read", { type: "post" })).toBe(false);
    expect(can(undefined, "read", { type: "post" })).toBe(false);
    expect(
      can(makeUser("admin", { status: "disabled" }), "read", { type: "post" }),
    ).toBe(false);
    expect(
      can(makeUser("admin", { status: "invited" }), "read", { type: "post" }),
    ).toBe(false);
  });

  it("nega acesso para papel desconhecido", () => {
    const unknownRoleUser = {
      id: "507f1f77bcf86cd799439099",
      role: "superhero" as UserRole,
      status: "active" as const,
      pastoralIds: [PASTORAL_A],
    };

    expect(can(unknownRoleUser, "read", { type: "post" })).toBe(false);
  });

  it("impede coordenador da pastoral A de ler ou alterar recurso da pastoral B (IDOR)", () => {
    const coordA = makeUser("coordinator", { pastoralIds: [PASTORAL_A] });

    for (const resourceType of [
      "post",
      "event",
      "album",
      "pastoral",
    ] as const) {
      for (const action of PERMISSION_ACTIONS) {
        expect(
          can(coordA, action, { type: resourceType, pastoralId: PASTORAL_B }),
        ).toBe(false);
      }
    }
  });

  it("impede coordenador de acessar conteúdo institucional (sem pastoralId)", () => {
    const coordA = makeUser("coordinator", { pastoralIds: [PASTORAL_A] });

    for (const resourceType of [
      "post",
      "event",
      "album",
      "pastoral",
    ] as const) {
      expect(can(coordA, "create", { type: resourceType })).toBe(false);
      expect(
        can(coordA, "update", { type: resourceType, pastoralId: null }),
      ).toBe(false);
    }
  });

  it("impede coordenador sem nenhuma pastoral de criar ou editar qualquer recurso", () => {
    const coordEmpty = makeUser("coordinator", { pastoralIds: [] });

    for (const resourceType of PERMISSION_RESOURCES) {
      for (const action of PERMISSION_ACTIONS) {
        expect(
          can(coordEmpty, action, {
            type: resourceType,
            pastoralId: PASTORAL_A,
          }),
        ).toBe(false);
      }
    }
  });
});
