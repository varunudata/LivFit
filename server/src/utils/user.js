export const SAFE_PROFILE_SELECT = {
  id: true,
  firstName: true,
  lastName: true,
  displayName: true,
  phone: true,
  dateOfBirth: true,
  avatarUrl: true,
  preferredLanguage: true,
  surgeryWeek: true,
  meldAtSetup: true,
  createdAt: true,
  updatedAt: true,
};

export const SAFE_SETTINGS_SELECT = {
  id: true,
  emailNotifications: true,
  pushNotifications: true,
  measurementSystem: true,
  timezone: true,
  preferences: true,
  updatedAt: true,
};

export const SAFE_USER_SELECT = {
  id: true,
  email: true,
  role: true,
  status: true,
  roleSelectedAt: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
  profile: { select: SAFE_PROFILE_SELECT },
  settings: { select: SAFE_SETTINGS_SELECT },
};

export const AUTH_USER_SELECT = {
  id: true,
  email: true,
  role: true,
  status: true,
  roleSelectedAt: true,
};

export function formatSafeUser(user) {
  if (!user) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    role: user.role,
    status: user.status,
    roleSelectedAt: user.roleSelectedAt ?? null,
    lastLoginAt: user.lastLoginAt ?? null,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    profile: user.profile
      ? {
          id: user.profile.id,
          firstName: user.profile.firstName,
          lastName: user.profile.lastName,
          displayName: user.profile.displayName ?? null,
          phone: user.profile.phone ?? null,
          dateOfBirth: user.profile.dateOfBirth ?? null,
          avatarUrl: user.profile.avatarUrl ?? null,
          preferredLanguage: user.profile.preferredLanguage,
          surgeryWeek: user.profile.surgeryWeek ?? null,
          meldAtSetup: user.profile.meldAtSetup ?? null,
          createdAt: user.profile.createdAt,
          updatedAt: user.profile.updatedAt,
        }
      : null,
    settings: user.settings
      ? {
          id: user.settings.id,
          emailNotifications: user.settings.emailNotifications,
          pushNotifications: user.settings.pushNotifications,
          measurementSystem: user.settings.measurementSystem,
          timezone: user.settings.timezone,
          preferences: user.settings.preferences ?? null,
          updatedAt: user.settings.updatedAt,
        }
      : null,
  };
}
