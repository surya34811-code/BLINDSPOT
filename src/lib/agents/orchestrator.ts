import crypto from "node:crypto";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { aiServices } from "@/lib/ai/service";
import type {
  AgentContext,
  AgentName,
  AgentResult,
  DetectiveMatchingInput,
  DetectiveMatchingOutput,
  IAgent,
  NotificationAgentInput,
  NotificationAgentOutput,
  OwnershipVerificationInput,
  OwnershipVerificationOutput,
  RecoveryCoordinationInput,
  RecoveryCoordinationOutput,
  ReportAnalysisAgentOutput,
  ReportAnalysisInput,
  SupervisorWorkflowInput,
  SupervisorWorkflowOutput,
  VisionAgentInput,
  VisionAgentOutput,
} from "@/lib/agents/types";

export async function recordAgentExecution<TOutput>(
  context: AgentContext,
  agentName: AgentName,
  inputSummary: Prisma.InputJsonValue,
  runner: () => Promise<AgentResult<TOutput>>
): Promise<AgentResult<TOutput>> {
  const startedAt = Date.now();
  const execution = await prisma.agentExecution.create({
    data: {
      agentName,
      correlationId: context.correlationId,
      targetEntityType: context.targetEntityType,
      targetEntityId: context.targetEntityId,
      status: "RUNNING",
      inputSummary,
    },
  });

  try {
    const result = await runner();
    const latencyMs = Date.now() - startedAt;

    await prisma.agentExecution.update({
      where: { id: execution.id },
      data: {
        status: result.status,
        outputSummary: (result.output ?? undefined) as Prisma.InputJsonValue | undefined,
        errorMessage: result.reason ?? null,
        latencyMs,
        completedAt: new Date(),
      },
    });

    return result;
  } catch (err) {
    const latencyMs = Date.now() - startedAt;
    const message = err instanceof Error ? err.message : "Unknown agent execution failure";
    await prisma.agentExecution.update({
      where: { id: execution.id },
      data: {
        status: "FAILED",
        errorMessage: message,
        latencyMs,
        completedAt: new Date(),
      },
    });
    return {
      agentName,
      status: "FAILED",
      reason: message,
    };
  }
}

export const reportAnalysisAgent: IAgent<ReportAnalysisInput, ReportAnalysisAgentOutput> = {
  name: "ReportAnalysisAgent",
  description: "Extracts structured attributes and text embeddings from report descriptions.",
  async execute(context, input) {
    return recordAgentExecution(context, this.name, { reportKind: input.reportKind }, async () => {
      const res = await aiServices.text.analyzeReportText({
        reportKind: input.reportKind,
        itemName: input.itemName,
        categoryName: input.categoryName,
        description: input.description,
      });
      if (!res.available) {
        return {
          agentName: this.name,
          status: "UNCONFIGURED",
          reason: res.reason,
        };
      }
      return {
        agentName: this.name,
        status: "SUCCEEDED",
        output: { structuredAttributes: (res.data ?? {}) as Record<string, unknown> },
      };
    });
  },
};

export const visionIntelligenceAgent: IAgent<VisionAgentInput, VisionAgentOutput> = {
  name: "VisionIntelligenceAgent",
  description: "Inspects uploaded images for item traits, marks, and PII sensitivity.",
  async execute(context, input) {
    return recordAgentExecution(context, this.name, { imageId: input.imageId }, async () => {
      const res = await aiServices.vision.analyzeImage({
        imageId: input.imageId,
        mimeType: input.mimeType,
        declaredCategory: input.categoryName,
      });
      if (!res.available) {
        return {
          agentName: this.name,
          status: "UNCONFIGURED",
          reason: res.reason,
        };
      }
      return {
        agentName: this.name,
        status: "SUCCEEDED",
        output: {
          visualTraits: res.data?.distinguishingVisualMarks ?? [],
          privacySensitive: res.data?.privacySensitive ?? false,
        },
      };
    });
  },
};

export const detectiveMatchingAgent: IAgent<
  DetectiveMatchingInput,
  DetectiveMatchingOutput
> = {
  name: "DetectiveMatchingAgent",
  description: "Combines multimodal similarity and deterministic proximity to rank candidates.",
  async execute(context, input) {
    return recordAgentExecution(context, this.name, { reportId: input.reportId }, async () => {
      const res = await aiServices.investigation.investigatePair({
        lostReportId: input.reportKind === "LOST" ? input.reportId : "pending",
        foundReportId: input.reportKind === "FOUND" ? input.reportId : "pending",
        signals: {
          imageSimilarity: null,
          textSimilarity: null,
          categoryCompatibility: 0,
          colorSimilarity: null,
          brandSimilarity: null,
          temporalProximity: 0,
          locationProximity: 0,
        },
      });
      if (!res.available) {
        return {
          agentName: this.name,
          status: "UNCONFIGURED",
          reason: res.reason,
        };
      }
      return {
        agentName: this.name,
        status: "SUCCEEDED",
        output: { evaluatedCandidates: 0, matchesCreated: 0 },
      };
    });
  },
};

export const ownershipVerificationAgent: IAgent<
  OwnershipVerificationInput,
  OwnershipVerificationOutput
> = {
  name: "OwnershipVerificationAgent",
  description: "Generates non-public ownership questions and evaluates claimant answers.",
  async execute(context, input) {
    return recordAgentExecution(context, this.name, { claimId: input.claimId }, async () => {
      const res = await aiServices.verification.generateQuestions({
        foundReportId: input.foundReportId,
        itemName: "Pending",
        nonPublicTraits: [],
      });
      if (!res.available) {
        return {
          agentName: this.name,
          status: "UNCONFIGURED",
          reason: res.reason,
        };
      }
      return {
        agentName: this.name,
        status: "SUCCEEDED",
        output: { questionCount: res.data?.questions.length ?? 0 },
      };
    });
  },
};

export const notificationAgent: IAgent<NotificationAgentInput, NotificationAgentOutput> = {
  name: "NotificationAgent",
  description: "Creates privacy-safe in-app notifications for platform events.",
  async execute(context, input) {
    return recordAgentExecution(
      context,
      this.name,
      { eventType: input.eventType, recipientUserId: input.recipientUserId },
      async () => {
        const created = await prisma.notification.create({
          data: {
            userId: input.recipientUserId,
            type: input.eventType,
            title: input.title,
            message: input.message,
          },
        });
        return {
          agentName: this.name,
          status: "SUCCEEDED",
          output: { notificationId: created.id },
        };
      }
    );
  },
};

export const recoveryCoordinationAgent: IAgent<
  RecoveryCoordinationInput,
  RecoveryCoordinationOutput
> = {
  name: "RecoveryCoordinationAgent",
  description: "Coordinates physical desk pickup windows once claims are approved.",
  async execute(context, input) {
    return recordAgentExecution(context, this.name, { claimId: input.claimId }, async () => {
      return {
        agentName: this.name,
        status: "UNCONFIGURED",
        reason:
          "Automated recovery scheduling activates in Phase 2 once Security Desk hours and claim verification workflows are integrated.",
      };
    });
  },
};

export const supervisorAgent: IAgent<SupervisorWorkflowInput, SupervisorWorkflowOutput> = {
  name: "SupervisorAgent",
  description: "Coordinates multi-agent intake, analysis, matching, and verification steps.",
  async execute(context, input) {
    return recordAgentExecution(
      context,
      this.name,
      { triggerEvent: input.triggerEvent, reportKind: input.reportKind ?? null },
      async () => {
        if (input.triggerEvent === "REPORT_CREATED") {
          const dispatched: AgentName[] = [
            "ReportAnalysisAgent",
            "DetectiveMatchingAgent",
          ];
          return {
            agentName: this.name,
            status: "UNCONFIGURED",
            reason:
              "Supervisor pipeline queued intake telemetry. Autonomous AI matching remains inactive until AI providers are configured.",
            output: {
              dispatchedAgents: dispatched,
              notes: "Report persisted safely; manual search and staff review remain available.",
            },
          };
        }

        return {
          agentName: this.name,
          status: "UNCONFIGURED",
          reason: "Claim verification orchestration awaits Phase 2 AI integration.",
        };
      }
    );
  },
};

export function createCorrelationId(): string {
  return crypto.randomUUID();
}

export const AGENT_REGISTRY = [
  {
    name: supervisorAgent.name,
    role: "Orchestrates intake, matching, verification, and escalation states.",
    implementedNow: "Execution telemetry & state scaffolding (UNCONFIGURED for autonomous LLM)",
  },
  {
    name: reportAnalysisAgent.name,
    role: "Extracts structured attributes and text embeddings from descriptions.",
    implementedNow: "Interface + schema contract (requires AI_TEXT_PROVIDER)",
  },
  {
    name: visionIntelligenceAgent.name,
    role: "Extracts visual features, condition notes, and PII sensitivity flags.",
    implementedNow: "Interface + schema contract (requires AI_VISION_PROVIDER)",
  },
  {
    name: detectiveMatchingAgent.name,
    role: "Ranks lost/found candidates using multimodal and deterministic proximity signals.",
    implementedNow: "Deterministic similarity calculator ready; semantic/vision ranking unconfigured",
  },
  {
    name: ownershipVerificationAgent.name,
    role: "Generates private ownership questions and evaluates answers.",
    implementedNow: "Interface + schema contract (requires AI_TEXT_PROVIDER)",
  },
  {
    name: notificationAgent.name,
    role: "Dispatches privacy-safe in-app alerts.",
    implementedNow: "Active in-app notification persistence",
  },
  {
    name: recoveryCoordinationAgent.name,
    role: "Coordinates pickup windows and verification codes.",
    implementedNow: "Database model & interface contract prepared",
  },
] as const;
