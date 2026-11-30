import { Annotation } from "@langchain/langgraph";

import type {
  AgentAssignment,
  AgentMessage,
  CollaborativeFinding,
  ResearchConflict,
} from "./collaboration.schema";

// Shared state for the entire collaboration workflow
export const ResearchCollaborationGraphState = Annotation.Root({
  // Research metadata
  projectId: Annotation<string>(),
  planId: Annotation<string>(),
  executionId: Annotation<string>(),

  objective: Annotation<string>(),
  planTitle: Annotation<string>(),

  // Agent assignments
  assignments: Annotation<AgentAssignment[]>({
    reducer: (current, update) => update,
    default: () => [],
  }),

  // Findings collected from specialist agents
  findings: Annotation<CollaborativeFinding[]>({
    reducer: (current, update) => [...current, ...update],
    default: () => [],
  }),

  // Messages exchanged between agents
  messages: Annotation<AgentMessage[]>({
    reducer: (current, update) => [...current, ...update],
    default: () => [],
  }),

  // Conflicting research findings
  conflicts: Annotation<ResearchConflict[]>({
    reducer: (current, update) => [...current, ...update],
    default: () => [],
  }),

  // Overall workflow status
  status: Annotation<
    "pending" | "running" | "completed" | "partially_completed" | "failed"
  >({
    reducer: (current, update) => update,
    default: () => "pending",
  }),

  // Execution timestamps
  startedAt: Annotation<string>({
    reducer: (current, update) => update,
    default: () => "",
  }),

  completedAt: Annotation<string | null>({
    reducer: (current, update) => update,
    default: () => null,
  }),
});

export type ResearchCollaborationGraphState = typeof ResearchCollaborationGraphState.State;

