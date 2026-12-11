import type { UserRole, UserStatus } from "@/domain/enums";

let sequence = 0;

function nextId(): number {
  sequence += 1;
  return sequence;
}

export interface TestActor {
  readonly id: string;
  readonly email: string;
  readonly name: string;
  readonly role: UserRole;
  readonly status: UserStatus;
  readonly pastoralIds: readonly string[];
}

export function makeActor(overrides: Partial<TestActor> = {}): TestActor {
  const n = nextId();
  return {
    id: overrides.id ?? `0000000000000000000000${String(n).padStart(2, "0")}`,
    email: overrides.email ?? `usuario${n}@teste.local`,
    name: overrides.name ?? `Usuário Teste ${n}`,
    role: overrides.role ?? "admin",
    status: overrides.status ?? "active",
    pastoralIds: overrides.pastoralIds ?? [],
  };
}

export function makeUserCreateData(
  overrides: Partial<{
    email: string;
    name: string;
    role: UserRole;
    pastoralIds: string[];
    status: UserStatus;
    googleSub?: string;
  }> = {},
) {
  const n = nextId();
  return {
    email: overrides.email ?? `pessoa${n}@teste.local`,
    name: overrides.name ?? `Pessoa Teste ${n}`,
    role: overrides.role ?? ("secretary" as UserRole),
    pastoralIds: overrides.pastoralIds ?? [],
    status: overrides.status ?? ("invited" as UserStatus),
    ...(overrides.googleSub !== undefined
      ? { googleSub: overrides.googleSub }
      : {}),
  };
}
