import type { ResearchCollaborationGraphState } from "../collaboration.graph";

import type { AgentAssignment } from "../collaboration.schema";

/**
 * Returns all specialist assignments that are still pending.
 *
 * Coordinator and QA assignments are handled separately.
 */
function getPendingSpecialistAssignments(
  assignments: AgentAssignment[],
): AgentAssignment[] {
  return assignments.filter(
    (assignment) =>
      assignment.status === "pending" &&
      assignment.agentRole !== "coordinator" &&
      assignment.agentRole !== "quality_assurance",
  );
}

/**
 * Coordinator node.
 *
 * Initializes the collaboration workflow and prepares
 * the assignments for specialist execution.
 */
export async function coordinatorRoutingNode(
  state: ResearchCollaborationGraphState,
) {
  console.log("\n[Collaboration] Coordinator started.");

  const pendingAssignments = getPendingSpecialistAssignments(state.assignments);

  console.log(`[Collaboration] Total assignments: ${state.assignments.length}`);

  console.log(
    `[Collaboration] Pending specialist assignments: ${pendingAssignments.length}`,
  );

  return {
    status: "running" as const,
    startedAt: state.startedAt || new Date().toISOString(),
  };
}

/**
 * Conditional routing after coordinator execution.
 *
 * Selects specialist execution when pending assignments exist.
 * Otherwise, the workflow proceeds to finalization.
 */
export function routeAfterCoordinator(
  state: ResearchCollaborationGraphState,
): "execute_specialist" | "finalize" {
  const pendingAssignments = getPendingSpecialistAssignments(state.assignments);

  if (pendingAssignments.length > 0) {
    console.log(
      `[Collaboration] Routing to specialist: ${pendingAssignments[0].agentRole}`,
    );

    return "execute_specialist";
  }

  console.log("[Collaboration] No pending specialist assignments. Finalizing.");

  return "finalize";
}

/**
 * Conditional routing after specialist execution.
 *
 * Returns to the coordinator while pending assignments remain.
 * Otherwise, proceeds to finalization.
 */
export function routeAfterSpecialist(
  state: ResearchCollaborationGraphState,
): "coordinator" | "finalize" {
  const pendingAssignments = getPendingSpecialistAssignments(state.assignments);

  if (pendingAssignments.length > 0) {
    console.log(
      `[Collaboration] ${pendingAssignments.length} assignments remaining.`,
    );

    return "coordinator";
  }

  console.log("[Collaboration] All specialist assignments processed.");

  return "finalize";
}
