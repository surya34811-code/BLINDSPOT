export type AiServiceAvailability = "UNCONFIGURED" | "READY" | "ERROR";

export interface AiServiceResult<T> {
  available: boolean;
  status: AiServiceAvailability;
  reason?: string;
  data?: T;
}

export interface VisionAnalysisInput {
  imageId: string;
  mimeType: string;
  imageBytes?: Buffer;
  declaredCategory: string;
}

export interface VisionAnalysisOutput {
  detectedObject: string;
  colors: string[];
  brandCues: string[];
  conditionNotes: string;
  distinguishingVisualMarks: string[];
  privacySensitive: boolean;
  confidence: number;
}

export interface TextAnalysisInput {
  reportKind: "LOST" | "FOUND";
  itemName: string;
  categoryName: string;
  description: string;
  brand?: string | null;
  color?: string | null;
  distinguishingCharacteristics?: string | null;
}

export interface TextAnalysisOutput {
  normalizedItemType: string;
  extractedBrand: string | null;
  extractedColors: string[];
  extractedTraits: string[];
  ambiguityFlags: string[];
}

export interface EmbeddingGenerationInput {
  modality: "TEXT" | "IMAGE";
  content: string | Buffer;
}

export interface EmbeddingGenerationOutput {
  modelVersion: string;
  dimensions: number;
  vector: number[];
}

export interface MatchSignalBreakdown {
  imageSimilarity: number | null;
  textSimilarity: number | null;
  categoryCompatibility: number;
  colorSimilarity: number | null;
  brandSimilarity: number | null;
  temporalProximity: number;
  locationProximity: number;
}

export interface MatchInvestigationInput {
  lostReportId: string;
  foundReportId: string;
  signals: MatchSignalBreakdown;
}

export interface MatchInvestigationOutput {
  compositeScore: number;
  explanation: string;
  conflictingSignals: string[];
}

export interface VerificationQuestionDraftInput {
  foundReportId: string;
  itemName: string;
  nonPublicTraits: string[];
}

export interface VerificationQuestionDraftOutput {
  questions: Array<{
    questionText: string;
    expectedReference: string;
  }>;
}

export interface IImageAnalysisService {
  analyzeImage(input: VisionAnalysisInput): Promise<AiServiceResult<VisionAnalysisOutput>>;
}

export interface ITextAnalysisService {
  analyzeReportText(input: TextAnalysisInput): Promise<AiServiceResult<TextAnalysisOutput>>;
}

export interface IEmbeddingService {
  generateEmbedding(
    input: EmbeddingGenerationInput
  ): Promise<AiServiceResult<EmbeddingGenerationOutput>>;
}

export interface ISimilarityCalculator {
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
  }): MatchSignalBreakdown;
}

export interface IMatchInvestigationService {
  investigatePair(
    input: MatchInvestigationInput
  ): Promise<AiServiceResult<MatchInvestigationOutput>>;
}

export interface IVerificationQuestionService {
  generateQuestions(
    input: VerificationQuestionDraftInput
  ): Promise<AiServiceResult<VerificationQuestionDraftOutput>>;
}
