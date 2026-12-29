import crypto from "node:crypto";

function projectObject(source, select) {
  if (!source) {
    return null;
  }
  if (!select) {
    return structuredClone(source);
  }

  const output = {};
  for (const [key, spec] of Object.entries(select)) {
    if (!spec) {
      continue;
    }
    const value = source[key];
    if (typeof spec === "object" && spec.select) {
      output[key] = value ? projectObject(value, spec.select) : null;
    } else {
      output[key] = value instanceof Date ? new Date(value) : structuredClone(value);
    }
  }
  return output;
}

function matchesWhere(record, where = {}) {
  for (const [key, condition] of Object.entries(where)) {
    const value = record[key];

    if (condition === null) {
      if (value !== null && value !== undefined) {
        return false;
      }
    } else if (
      condition &&
      typeof condition === "object" &&
      !(condition instanceof Date)
    ) {
      if ("in" in condition && !condition.in.includes(value)) {
        return false;
      }
      if ("not" in condition && value === condition.not) {
        return false;
      }
    } else if (value !== condition) {
      return false;
    }
  }
  return true;
}

function createPrismaError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

export function createMockPrisma() {
  const state = {
    users: new Map(),
    refreshTokens: new Map(),
    roleChangeAudits: [],
  };

  function reset() {
    state.users.clear();
    state.refreshTokens.clear();
    state.roleChangeAudits.length = 0;
  }

  function seedUser({
    id = crypto.randomUUID(),
    email,
    passwordHash,
    role = "RECIPIENT",
    status = "ACTIVE",
    roleSelectedAt = new Date(),
    firstName = "Test",
    lastName = "User",
  }) {
    const now = new Date();
    const user = {
      id,
      email: email.toLowerCase(),
      passwordHash,
      role,
      status,
      roleSelectedAt,
      lastLoginAt: null,
      createdAt: now,
      updatedAt: now,
      profile: {
        id: crypto.randomUUID(),
        userId: id,
        firstName,
        lastName,
        displayName: null,
        phone: null,
        dateOfBirth: null,
        avatarUrl: null,
        preferredLanguage: "en",
        notes: null,
        createdAt: now,
        updatedAt: now,
      },
      settings: {
        id: crypto.randomUUID(),
        userId: id,
        emailNotifications: true,
        pushNotifications: true,
        measurementSystem: "metric",
        timezone: "UTC",
        preferences: null,
        createdAt: now,
        updatedAt: now,
      },
    };
    state.users.set(user.id, user);
    return user;
  }

  const client = {
    _state: state,
    reset,
    seedUser,

    async $transaction(callback) {
      return callback(client);
    },

    careAssignment: {
      async count() {
        return 0;
      },
      async findMany() {
        return [];
      },
      async findFirst() {
        return null;
      },
    },

    user: {
      async findUnique({ where, select }) {
        let found = null;
        if (where.id) {
          found = state.users.get(where.id) ?? null;
        } else if (where.email) {
          for (const user of state.users.values()) {
            if (user.email === where.email) {
              found = user;
              break;
            }
          }
        }
        return projectObject(found, select);
      },

      async findMany({ where, select, orderBy, skip = 0, take } = {}) {
        let items = Array.from(state.users.values()).filter((u) =>
          matchesWhere(u, where),
        );

        if (orderBy?.createdAt === "desc") {
          items.sort((a, b) => b.createdAt - a.createdAt);
        } else if (orderBy?.createdAt === "asc") {
          items.sort((a, b) => a.createdAt - b.createdAt);
        }

        items = items.slice(skip, take !== undefined ? skip + take : undefined);
        return items.map((u) => projectObject(u, select));
      },

      async count({ where } = {}) {
        return Array.from(state.users.values()).filter((u) =>
          matchesWhere(u, where),
        ).length;
      },

      async create({ data, select }) {
        for (const existing of state.users.values()) {
          if (existing.email === data.email) {
            throw createPrismaError("P2002", "Unique constraint failed on email");
          }
        }

        const now = new Date();
        const id = data.id ?? crypto.randomUUID();
        const profileData = data.profile?.create ?? null;
        const settingsData = data.settings?.create ?? {};

        const user = {
          id,
          email: data.email,
          passwordHash: data.passwordHash,
          role: data.role ?? "RECIPIENT",
          status: data.status ?? "ACTIVE",
          roleSelectedAt: data.roleSelectedAt ?? null,
          lastLoginAt: data.lastLoginAt ?? null,
          createdAt: now,
          updatedAt: now,
          profile: profileData
            ? {
                id: crypto.randomUUID(),
                userId: id,
                firstName: profileData.firstName,
                lastName: profileData.lastName,
                displayName: profileData.displayName ?? null,
                phone: profileData.phone ?? null,
                dateOfBirth: profileData.dateOfBirth ?? null,
                avatarUrl: profileData.avatarUrl ?? null,
                preferredLanguage: profileData.preferredLanguage ?? "en",
                notes: profileData.notes ?? null,
                createdAt: now,
                updatedAt: now,
              }
            : null,
          settings: {
            id: crypto.randomUUID(),
            userId: id,
            emailNotifications: settingsData.emailNotifications ?? true,
            pushNotifications: settingsData.pushNotifications ?? true,
            measurementSystem: settingsData.measurementSystem ?? "metric",
            timezone: settingsData.timezone ?? "UTC",
            preferences: settingsData.preferences ?? null,
            createdAt: now,
            updatedAt: now,
          },
        };

        state.users.set(id, user);
        return projectObject(user, select);
      },

      async update({ where, data, select }) {
        const user = state.users.get(where.id);
        if (!user) {
          throw createPrismaError("P2025", "Record not found");
        }

        if (data.lastLoginAt !== undefined) {
          user.lastLoginAt = data.lastLoginAt;
        }
        if (data.role !== undefined) {
          user.role = data.role;
        }
        if (data.roleSelectedAt !== undefined) {
          user.roleSelectedAt = data.roleSelectedAt;
        }
        if (data.status !== undefined) {
          user.status = data.status;
        }
        if (data.profile?.update && user.profile) {
          Object.assign(user.profile, data.profile.update, {
            updatedAt: new Date(),
          });
        }
        user.updatedAt = new Date();

        return projectObject(user, select);
      },

      async updateMany({ where, data }) {
        let count = 0;
        for (const user of state.users.values()) {
          if (matchesWhere(user, where)) {
            if (data.role !== undefined) user.role = data.role;
            if (data.roleSelectedAt !== undefined) {
              user.roleSelectedAt = data.roleSelectedAt;
            }
            if (data.status !== undefined) user.status = data.status;
            user.updatedAt = new Date();
            count += 1;
          }
        }
        return { count };
      },
    },

    roleChangeAudit: {
      async create({ data }) {
        const entry = {
          id: crypto.randomUUID(),
          adminId: data.adminId,
          targetUserId: data.targetUserId,
          oldRole: data.oldRole,
          newRole: data.newRole,
          reason: data.reason ?? null,
          createdAt: new Date(),
        };
        state.roleChangeAudits.push(entry);
        return structuredClone(entry);
      },
      async findMany() {
        return structuredClone(state.roleChangeAudits);
      },
    },

    refreshToken: {
      async create({ data }) {
        for (const existing of state.refreshTokens.values()) {
          if (existing.tokenHash === data.tokenHash) {
            throw createPrismaError("P2002", "Unique constraint failed on tokenHash");
          }
        }

        const record = {
          id: crypto.randomUUID(),
          userId: data.userId,
          tokenHash: data.tokenHash,
          familyId: data.familyId,
          expiresAt: data.expiresAt,
          revokedAt: null,
          replacedByTokenHash: null,
          userAgent: data.userAgent ?? null,
          ipAddress: data.ipAddress ?? null,
          createdAt: new Date(),
        };

        state.refreshTokens.set(record.id, record);
        return structuredClone(record);
      },

      async findUnique({ where, include }) {
        let found = null;
        if (where.tokenHash) {
          for (const record of state.refreshTokens.values()) {
            if (record.tokenHash === where.tokenHash) {
              found = record;
              break;
            }
          }
        } else if (where.id) {
          found = state.refreshTokens.get(where.id) ?? null;
        }

        if (!found) {
          return null;
        }

        const result = structuredClone(found);
        if (include?.user) {
          const user = state.users.get(found.userId) ?? null;
          result.user = projectObject(user, include.user.select);
        }
        return result;
      },

      async update({ where, data }) {
        const record = state.refreshTokens.get(where.id);
        if (!record) {
          throw createPrismaError("P2025", "RefreshToken not found");
        }
        Object.assign(record, data);
        return structuredClone(record);
      },

      async updateMany({ where, data }) {
        let count = 0;
        for (const record of state.refreshTokens.values()) {
          if (matchesWhere(record, where)) {
            Object.assign(record, data);
            count += 1;
          }
        }
        return { count };
      },
    },
  };

  return client;
}
