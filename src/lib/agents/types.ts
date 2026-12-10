export type AgentName =
  | "ReportAnalysisAgent"
  | "VisionIntelligenceAgent"
  | "DetectiveMatchingAgent"
  | "OwnershipVerificationAgent"
  | "NotificationAgent"
  | "RecoveryCoordinationAgent"
  | "SupervisorAgent";

export interface AgentContext {
  correlationId: string;
  targetEntityType: "LOST_REPORT" | "FOUND_REPORT" | "CLAIM" | "RECOVERY";
  targetEntityId: string;
}

export interface AgentResult<TOutput> {
  agentName: AgentName;
  status: "SUCCEEDED" | "FAILED" | "UNCONFIGURED";
  reason?: string;
  output?: TOutput;
}

export interface IAgent<TInput, TOutput> {
  readonly name: AgentName;
  readonly description: string;
  execute(
    context: AgentContext,
    input: TInput
  ): Promise<AgentResult<TOutput>>;
}

export interface ReportAnalysisInput {
  reportKind: "LOST" | "FOUND";
  itemName: string;
  description: string;
  categoryName: string;
}

export interface ReportAnalysisAgentOutput {
  structuredAttributes: Record<string, unknown>;
}

export interface VisionAgentInput {
  imageId: string;
  mimeType: string;
  categoryName: string;
}

export interface VisionAgentOutput {
  visualTraits: string[];
  privacySensitive: boolean;
}

export interface DetectiveMatchingInput {
  reportKind: "LOST" | "FOUND";
  reportId: string;
}

export interface DetectiveMatchingOutput {
  evaluatedCandidates: number;
  matchesCreated: number;
}

export interface OwnershipVerificationInput {
  claimId: string;
  foundReportId: string;
}

export interface OwnershipVerificationOutput {
  questionCount: number;
}

export interface NotificationAgentInput {
  recipientUserId: string;
  eventType: string;
  title: string;
  message: string;
}

export interface NotificationAgentOutput {
  notificationId: string;
}

export interface RecoveryCoordinationInput {
  claimId: string;
  foundReportId: string;
}

export interface RecoveryCoordinationOutput {
  recoveryRequestId: string;
}

export interface SupervisorWorkflowInput {
  triggerEvent: "REPORT_CREATED" | "CLAIM_INITIATED";
  reportKind?: "LOST" | "FOUND";
}

export interface SupervisorWorkflowOutput {
  dispatchedAgents: AgentName[];
  notes: string;
}
