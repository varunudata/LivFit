import { prisma } from "../lib/prisma.js";
import { AppError } from "./appError.js";

export const PATIENT_ROLES = ["DONOR", "RECIPIENT"];

/**
 * Ensures the requester is permitted to view/manage the target user's records:
 * - Users can always access their own records.
 * - ADMIN can access any user's records.
 * - STAFF can access DONOR/RECIPIENT records (scoped to active CareAssignments
 *   when the staff member has at least one active assignment).
 */
export async function assertCanAccessPatient(requester, targetUserId) {
  if (!requester) {
    throw new AppError(401, "Authentication is required");
  }

  if (requester.id === targetUserId) {
    return;
  }

  if (requester.role === "ADMIN") {
    return;
  }

  if (requester.role !== "STAFF") {
    throw new AppError(403, "You do not have permission to access this resource");
  }

  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: { id: true, role: true },
  });

  if (!target) {
    throw new AppError(404, "User not found");
  }

  if (!PATIENT_ROLES.includes(target.role)) {
    throw new AppError(403, "Staff can only access Donor and Recipient records");
  }

  const staffAssignmentCount = await prisma.careAssignment.count({
    where: { staffId: requester.id, isActive: true },
  });

  if (staffAssignmentCount > 0) {
    const assignment = await prisma.careAssignment.findFirst({
      where: {
        staffId: requester.id,
        patientId: targetUserId,
        isActive: true,
      },
      select: { id: true },
    });

    if (!assignment) {
      throw new AppError(403, "You are not assigned to this user");
    }
  }
}

export async function getAssignedPatientIdsIfScoped(requester) {
  if (requester.role !== "STAFF") {
    return null;
  }
  const assignments = await prisma.careAssignment.findMany({
    where: { staffId: requester.id, isActive: true },
    select: { patientId: true },
  });
  if (assignments.length === 0) {
    return null;
  }
  return assignments.map((a) => a.patientId);
}
