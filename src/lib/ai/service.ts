import { getProviderCapabilityStatus } from "@/lib/config";
import type {
  AiServiceResult,
  EmbeddingGenerationInput,
  EmbeddingGenerationOutput,
  IEmbeddingService,
  IImageAnalysisService,
  IMatchInvestigationService,
  ISimilarityCalculator,
  ITextAnalysisService,
  IVerificationQuestionService,
  MatchInvestigationInput,
  MatchInvestigationOutput,
  MatchSignalBreakdown,
  TextAnalysisInput,
  TextAnalysisOutput,
  VerificationQuestionDraftInput,
  VerificationQuestionDraftOutput,
  VisionAnalysisInput,
  VisionAnalysisOutput,
} from "@/lib/ai/types";

const AI_UNCONFIGURED_REASON =
  "AI provider credentials are not configured in environment variables. Automated AI inference is unavailable in this foundation build.";

export function getAiFoundationStatus() {
  const caps = getProviderCapabilityStatus();
  return {
    visionAnalysis: caps.aiVisionConfigured ? "READY" : "UNCONFIGURED",
    textAnalysis: caps.aiTextConfigured ? "READY" : "UNCONFIGURED",
    embeddings: caps.aiEmbeddingConfigured ? "READY" : "UNCONFIGURED",
    deterministicSignals: "READY",
    notice:
      !caps.aiVisionConfigured && !caps.aiTextConfigured && !caps.aiEmbeddingConfigured
        ? AI_UNCONFIGURED_REASON
        : "Partial or full AI capabilities configured.",
  } as const;
}

/**
 * Deterministic signal calculator for attributes that MUST NOT rely on an LLM:
 * category compatibility, exact brand/color normalization, temporal ordering, and campus zone proximity.
 */
export class DeterministicSimilarityCalculator implements ISimilarityCalculator {
  calculateSignals(params: {
    lostCategoryId: string;
    foundCategoryId: string;
    lostDate: Date;
    foundDate: Date;
    lostLocationZone: string;
    foundLocationZone: string;
    lostColor?: string | null;
    foundColor?: string | null;
    lostBrand?: string | null;
    foundBrand?: string | null;
    textEmbeddingSimilarity?: number | null;
    imageEmbeddingSimilarity?: number | null;
  }): MatchSignalBreakdown {
    const categoryCompatibility =
      params.lostCategoryId === params.foundCategoryId ? 1.0 : 0.0;

    const norm = (v?: string | null) => v?.trim().toLowerCase() ?? "";
    const lColor = norm(params.lostColor);
    const fColor = norm(params.foundColor);
    const colorSimilarity =
      lColor && fColor ? (lColor === fColor ? 1.0 : lColor.includes(fColor) || fColor.includes(lColor) ? 0.6 : 0.0) : null;

    const lBrand = norm(params.lostBrand);
    const fBrand = norm(params.foundBrand);
    const brandSimilarity =
      lBrand && fBrand ? (lBrand === fBrand ? 1.0 : 0.0) : null;

    // Temporal proximity: found date should generally be >= lost date (allow 24h approximation buffer)
    const diffHours =
      (params.foundDate.getTime() - params.lostDate.getTime()) / (1000 * 60 * 60);
    let temporalProximity = 0.0;
    if (diffHours >= -24 && diffHours <= 24) temporalProximity = 1.0;
    else if (diffHours > 24 && diffHours <= 72) temporalProximity = 0.75;
    else if (diffHours > 72 && diffHours <= 168) temporalProximity = 0.45;
    else if (diffHours > 168) temporalProximity = 0.2;

    const locationProximity =
      params.lostLocationZone.toLowerCase() === params.foundLocationZone.toLowerCase()
        ? 1.0
        : 0.35;

    return {
      imageSimilarity: params.imageEmbeddingSimilarity ?? null,
      textSimilarity: params.textEmbeddingSimilarity ?? null,
      categoryCompatibility,
      colorSimilarity,
      brandSimilarity,
      temporalProximity,
      locationProximity,
    };
  }
}

export class UnconfiguredVisionAnalysisService implements IImageAnalysisService {
  async analyzeImage(
    _input: VisionAnalysisInput
  ): Promise<AiServiceResult<VisionAnalysisOutput>> {
    const { aiVisionConfigured } = getProviderCapabilityStatus();
    if (!aiVisionConfigured) {
      return {
        available: false,
        status: "UNCONFIGURED",
        reason: AI_UNCONFIGURED_REASON,
      };
    }
    return {
      available: false,
      status: "UNCONFIGURED",
      reason: "Vision provider adapter not yet attached for configured provider.",
    };
  }
}

export class UnconfiguredTextAnalysisService implements ITextAnalysisService {
  async analyzeReportText(
    _input: TextAnalysisInput
  ): Promise<AiServiceResult<TextAnalysisOutput>> {
    const { aiTextConfigured } = getProviderCapabilityStatus();
    if (!aiTextConfigured) {
      return {
        available: false,
        status: "UNCONFIGURED",
        reason: AI_UNCONFIGURED_REASON,
      };
    }
    return {
      available: false,
      status: "UNCONFIGURED",
      reason: "Text provider adapter not yet attached for configured provider.",
    };
  }
}

export class UnconfiguredEmbeddingService implements IEmbeddingService {
  async generateEmbedding(
    _input: EmbeddingGenerationInput
  ): Promise<AiServiceResult<EmbeddingGenerationOutput>> {
    const { aiEmbeddingConfigured } = getProviderCapabilityStatus();
    if (!aiEmbeddingConfigured) {
      return {
        available: false,
        status: "UNCONFIGURED",
        reason: AI_UNCONFIGURED_REASON,
      };
    }
    return {
      available: false,
      status: "UNCONFIGURED",
      reason: "Embedding provider adapter not yet attached for configured provider.",
    };
  }
}

export class UnconfiguredMatchInvestigationService
  implements IMatchInvestigationService
{
  async investigatePair(
    _input: MatchInvestigationInput
  ): Promise<AiServiceResult<MatchInvestigationOutput>> {
    return {
      available: false,
      status: "UNCONFIGURED",
      reason:
        "Match investigation requires configured AI semantic/vision providers. No synthetic matches are generated.",
    };
  }
}

export class UnconfiguredVerificationQuestionService
  implements IVerificationQuestionService
{
  async generateQuestions(
    _input: VerificationQuestionDraftInput
  ): Promise<AiServiceResult<VerificationQuestionDraftOutput>> {
    return {
      available: false,
      status: "UNCONFIGURED",
      reason:
        "AI verification question drafting is unconfigured. Staff manual verification remains available.",
    };
  }
}

export const aiServices = {
  similarity: new DeterministicSimilarityCalculator(),
  vision: new UnconfiguredVisionAnalysisService(),
  text: new UnconfiguredTextAnalysisService(),
  embeddings: new UnconfiguredEmbeddingService(),
  investigation: new UnconfiguredMatchInvestigationService(),
  verification: new UnconfiguredVerificationQuestionService(),
};
