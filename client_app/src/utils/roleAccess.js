export const ROLES = {
  DONOR: "DONOR",
  RECIPIENT: "RECIPIENT",
};

/**
 * Role-based access rules separating Donor and Recipient experiences.
 * MELD calculator is strictly a Recipient feature.
 */
export function canAccessMeldCalculator(role) {
  return role === ROLES.RECIPIENT;
}

/**
 * Persisted onboarding check: Donors/Recipients must pick their initial role
 * once until the backend locks `roleSelectedAt`.
 */
export function needsInitialRoleSelection(user) {
  if (!user) return false;
  const isPatient = user.role === ROLES.DONOR || user.role === ROLES.RECIPIENT;
  return isPatient && !user.roleSelectedAt;
}

export function getRoleLabel(role) {
  if (role === ROLES.DONOR) return "Donor";
  if (role === ROLES.RECIPIENT) return "Recipient";
  return "Member";
}

export function getDefaultNutritionTargets(role) {
  if (role === ROLES.DONOR) {
    return {
      calories: 2100,
      protein: 85,
      carbs: 260,
      fat: 65,
      salt: 5,
      fluid: 2200,
    };
  }
  return {
    calories: 2200,
    protein: 90,
    carbs: 280,
    fat: 70,
    salt: 5,
    fluid: 2000,
  };
}

export function getDefaultWorkoutGoals(role) {
  if (role === ROLES.DONOR) {
    return {
      weeklyWorkouts: 5,
      weeklyMinutes: 150,
    };
  }
  return {
    weeklyWorkouts: 5,
    weeklyMinutes: 150,
  };
}
