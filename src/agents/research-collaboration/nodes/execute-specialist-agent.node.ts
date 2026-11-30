import { runMarketResearchAgent } from "../agents/market-research.agent";

import type {
  AgentAssignment,
  AgentMessage,
  ResearchCollaborationState,
  ResearchAgentRole,
} from "../collaboration.schema";

interface SpecialistExecutionResult {
  assignments: AgentAssignment[];
  messages: AgentMessage[];
}

export async function executeSpecialistAgent(
  state: ResearchCollaborationState,
): Promise<SpecialistExecutionResult> {
  const pendingAssignments = state.assignments.filter(
    (assignment) =>
      assignment.status === "pending" &&
      assignment.agentRole !== "coordinator" &&
      assignment.agentRole !== "quality_assurance",
  );

  if (!pendingAssignments.length) {
    return {
      assignments: state.assignments,
      messages: [],
    };
  }

  const assignment = pendingAssignments[0];

  console.log(
    `[Collaboration] Executing ${assignment.agentRole}: ${assignment.title}`,
  );

  const updatedAssignments = [...state.assignments];

  const assignmentIndex = updatedAssignments.findIndex(
    (item) =>
      item.areaIndex === assignment.areaIndex &&
      item.taskIndex === assignment.taskIndex,
  );

  if (assignmentIndex === -1) {
    throw new Error("Research assignment not found.");
  }

  updatedAssignments[assignmentIndex] = {
    ...assignment,
    status: "running",
    attempts: assignment.attempts + 1,
  };

  try {
    const result = await executeAgent(assignment, state);

    updatedAssignments[assignmentIndex] = {
      ...updatedAssignments[assignmentIndex],
      status: "completed",
      resultSummary: result.summary,
      error: undefined,
    };

    const message: AgentMessage = {
      fromAgent: assignment.agentRole,
      toAgent: "coordinator",
      messageType: "observation",
      content: result.summary,
      relatedAreaIndex: assignment.areaIndex,
      relatedTaskIndex: assignment.taskIndex,
      createdAt: new Date().toISOString(),
    };

    console.log(
      `[Collaboration] ${assignment.agentRole} completed: ${assignment.title}`,
    );

    return {
      assignments: updatedAssignments,
      messages: [message],
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown agent execution error";

    updatedAssignments[assignmentIndex] = {
      ...updatedAssignments[assignmentIndex],
      status: "failed",
      error: errorMessage,
    };

    console.error(
      `[Collaboration] Agent failed: ${assignment.agentRole}`,
      errorMessage,
    );

    return {
      assignments: updatedAssignments,
      messages: [
        {
          fromAgent: assignment.agentRole,
          toAgent: "coordinator",
          messageType: "feedback",
          content: `Task "${assignment.title}" failed: ${errorMessage}`,
          relatedAreaIndex: assignment.areaIndex,
          relatedTaskIndex: assignment.taskIndex,
          createdAt: new Date().toISOString(),
        },
      ],
    };
  }
}

async function executeAgent(
  assignment: AgentAssignment,
  state: ResearchCollaborationState,
): Promise<{ summary: string }> {
  switch (assignment.agentRole as ResearchAgentRole) {
    case "market_research": {
      const result = await runMarketResearchAgent({
        assignment,
        objective: state.objective,
        existingFindings: state.findings,
      });

      if (result.errors.length > 0) {
        throw new Error(result.errors.join("; "));
      }

      return {
        summary: result.summary,
      };
    }

    default:
      throw new Error(
        `Agent "${assignment.agentRole}" has not been implemented yet.`,
      );
  }
}
