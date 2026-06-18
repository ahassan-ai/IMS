import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  WriteFindingDto,
  SuggestClausesDto,
  GenerateNcrDto,
  RootCauseAnalysisDto,
  SuggestCorrectiveActionDto,
  PredictRecurringDto,
  GenerateAuditReportDto,
  IdentifyHighRiskDepartmentsDto,
  GenerateChecklistDto,
  AiResponseDto,
} from './dto/ai.dto';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private cache = new Map<string, { data: any; expiresAt: number }>();
  private readonly cacheTtlMs = 5 * 60 * 1000;

  constructor(private configService: ConfigService) {}

  private getCacheKey(prefix: string, input: any): string {
    return `${prefix}:${JSON.stringify(input)}`;
  }

  private getFromCache(key: string): any | null {
    const entry = this.cache.get(key);
    if (entry && entry.expiresAt > Date.now()) {
      return entry.data;
    }
    this.cache.delete(key);
    return null;
  }

  private setCache(key: string, data: any): void {
    this.cache.set(key, {
      data,
      expiresAt: Date.now() + this.cacheTtlMs,
    });
    if (this.cache.size > 1000) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey) this.cache.delete(firstKey);
    }
  }

  private buildPrompt(systemPrompt: string, userMessage: string): any[] {
    return [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ];
  }

  private async callAiApi(messages: any[], responseFormat?: string): Promise<any> {
    const provider = this.configService.get<string>('AI_PROVIDER', 'openai');
    const apiKey = this.configService.get<string>('AI_API_KEY');
    const model = this.configService.get<string>('AI_MODEL', 'gpt-4');

    if (!apiKey) {
      this.logger.warn('AI_API_KEY not configured, returning mock response');
      return { mock: true, message: 'AI service not configured' };
    }

    const startTime = Date.now();

    if (provider === 'openai' || provider === 'azure') {
      const baseUrl = provider === 'azure'
        ? this.configService.get<string>('AZURE_OPENAI_ENDPOINT', 'https://api.azure.com/openai')
        : 'https://api.openai.com/v1';

      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          ...(provider === 'azure' ? { 'api-key': apiKey } : {}),
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.3,
          max_tokens: 2000,
          ...(responseFormat ? { response_format: { type: responseFormat } } : {}),
        }),
      });

      if (!response.ok) {
        throw new Error(`AI API error: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      return {
        content: result.choices[0].message.content,
        model: result.model,
        usage: result.usage,
        processingTimeMs: Date.now() - startTime,
      };
    }

    if (provider === 'anthropic') {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: model.replace('gpt', 'claude'),
          max_tokens: 2000,
          messages: messages.map((m: any) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!response.ok) {
        throw new Error(`Anthropic API error: ${response.status}`);
      }

      const result = await response.json();
      return {
        content: result.content[0].text,
        model: result.model,
        processingTimeMs: Date.now() - startTime,
      };
    }

    throw new Error(`Unsupported AI provider: ${provider}`);
  }

  private async processWithAi<T>(
    cacheKey: string,
    systemPrompt: string,
    userMessage: string,
  ): Promise<AiResponseDto> {
    const cached = this.getFromCache(cacheKey);
    if (cached) {
      return { success: true, data: cached, cached: true };
    }

    const messages = this.buildPrompt(systemPrompt, userMessage);
    const result = await this.callAiApi(messages, 'json_object');
    let parsed: T;
    try {
      parsed = typeof result.content === 'string' ? JSON.parse(result.content) : result.content;
    } catch {
      parsed = result.content as T;
    }

    this.setCache(cacheKey, parsed);

    return {
      success: true,
      data: parsed,
      model: result.model,
      processingTimeMs: result.processingTimeMs,
      cached: false,
    };
  }

  async writeFinding(dto: WriteFindingDto): Promise<AiResponseDto> {
    return this.processWithAi(
      this.getCacheKey('write_finding', dto),
      'You are an ISO internal audit expert. Based on the audit observation, write a structured finding including: clause reference, description of evidence, nature of finding (conformity/non-conformity/opportunity for improvement), and severity assessment.',
      `Audit Description: ${dto.auditDescription}\nClause: ${dto.clauseNumber}\nStandard: ${dto.standardName}\nEvidence: ${dto.evidence || 'Not provided'}`,
    );
  }

  async suggestClauses(dto: SuggestClausesDto): Promise<AiResponseDto> {
    return this.processWithAi(
      this.getCacheKey('suggest_clauses', dto),
      'You are an ISO standards expert. Based on the context provided, suggest the most relevant ISO clauses that may apply. Return clause numbers, titles, and relevance rationale.',
      `Context: ${dto.context}\nStandard: ${dto.standardName || 'ISO 9001:2015'}`,
    );
  }

  async generateNcr(dto: GenerateNcrDto): Promise<AiResponseDto> {
    return this.processWithAi(
      this.getCacheKey('generate_ncr', dto),
      'You are an ISO quality management expert. Generate a complete Non-Conformance Report based on the finding details. Include: NCR description, clause reference, potential root causes, recommended actions, and risk assessment.',
      `Finding: ${dto.findingDescription}\nClause: ${dto.clauseReference}\nSeverity: ${dto.severity}\nEvidence: ${dto.evidence || 'Not provided'}`,
    );
  }

  async rootCauseAnalysis(dto: RootCauseAnalysisDto): Promise<AiResponseDto> {
    return this.processWithAi(
      this.getCacheKey('root_cause', dto),
      'You are a root cause analysis expert. Perform a structured root cause analysis using techniques like 5 Whys and Fishbone diagram. Identify the root cause(s), contributing factors, and recommended corrective actions.',
      `Problem: ${dto.problemDescription}\nSymptoms: ${(dto.symptoms || []).join(', ')}\nDepartment: ${dto.department || 'N/A'}\nProcess Area: ${dto.processArea || 'N/A'}`,
    );
  }

  async suggestCorrectiveAction(dto: SuggestCorrectiveActionDto): Promise<AiResponseDto> {
    return this.processWithAi(
      this.getCacheKey('corrective_action', dto),
      'You are a CAPA expert. Based on the root cause analysis, suggest specific corrective actions including: action description, responsible role, timeline, verification method, and effectiveness criteria.',
      `Root Cause: ${dto.rootCause}\nProblem: ${dto.problemDescription}\nRisk Level: ${dto.riskLevel || 'Not specified'}`,
    );
  }

  async predictRecurring(dto: PredictRecurringDto): Promise<AiResponseDto> {
    return this.processWithAi(
      this.getCacheKey('predict_recurring', dto),
      'You are a data analyst specializing in quality management trends. Analyze the finding history and predict if similar issues are likely to recur. Include: recurrence probability, contributing patterns, and preventive recommendations.',
      `Finding History: ${dto.findingHistory}\nDepartment: ${dto.department || 'N/A'}\nProcess Area: ${dto.processArea || 'N/A'}`,
    );
  }

  async generateAuditReport(dto: GenerateAuditReportDto): Promise<AiResponseDto> {
    return this.processWithAi(
      this.getCacheKey('audit_report', dto),
      'You are an ISO audit report writer. Generate a comprehensive audit report including: executive summary, audit scope, methodology, findings summary, non-conformities, opportunities for improvement, and conclusions.',
      `Audit: ${dto.auditTitle}\nScope: ${dto.auditScope}\nFindings: ${dto.findings.join('\n')}\nNotes: ${dto.additionalNotes || ''}`,
    );
  }

  async identifyHighRiskDepartments(dto: IdentifyHighRiskDepartmentsDto): Promise<AiResponseDto> {
    return this.processWithAi(
      this.getCacheKey('high_risk_depts', dto),
      'You are a risk analyst for ISO management systems. Analyze audit and NCR data to identify departments with high risk profiles. Include: risk ranking, trend analysis, and recommended focus areas.',
      `Audit Data: ${dto.auditData}\nNCR Data: ${dto.ncrData}\nRisk Data: ${dto.riskData || 'Not provided'}`,
    );
  }

  async generateChecklist(dto: GenerateChecklistDto): Promise<AiResponseDto> {
    return this.processWithAi(
      this.getCacheKey('generate_checklist', dto),
      'You are an ISO audit checklist developer. Generate a detailed audit checklist with questions mapped to each clause. Include: question text, expected evidence, sampling guidance, and pass/fail criteria.',
      `Audit Type: ${dto.auditType}\nStandard: ${dto.standardName}\nClauses: ${dto.clauses.join(', ')}\nDepartment: ${dto.department || 'All'}`,
    );
  }
}
