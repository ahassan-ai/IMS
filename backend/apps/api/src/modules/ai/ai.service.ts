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
  ScheduleAuditsDto,
  DetectAnomaliesDto,
  TranslateReportDto,
  ChatDto,
  AiResponseDto,
} from './dto/ai.dto';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private cache = new Map<string, { data: unknown; expiresAt: number }>();
  private readonly cacheTtlMs = 5 * 60 * 1000;

  constructor(private configService: ConfigService) {}

  private getCacheKey(prefix: string, input: unknown): string {
    return `${prefix}:${JSON.stringify(input)}`;
  }

  private getFromCache(key: string): unknown {
    const entry = this.cache.get(key);
    if (entry && entry.expiresAt > Date.now()) {
      return entry.data;
    }
    this.cache.delete(key);
    return null;
  }

  private setCache(key: string, data: unknown): void {
    this.cache.set(key, {
      data,
      expiresAt: Date.now() + this.cacheTtlMs,
    });
    if (this.cache.size > 1000) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey) this.cache.delete(firstKey);
    }
  }

  private buildPrompt(systemPrompt: string, userMessage: string): Array<{ role: string; content: string }> {
    return [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ];
  }

  private async callAiApi(messages: Array<{ role: string; content: string }>, responseFormat?: string): Promise<any> {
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
      if (!result.choices?.[0]?.message?.content) {
        throw new Error('AI API returned empty response');
      }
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
          messages: messages.map((m) => ({ role: m.role, content: m.content })),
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

  async chat(dto: ChatDto): Promise<{ result: string; structuredData?: Record<string, unknown>; suggestions?: string[] }> {
    const systemPrompt = 'You are an AI assistant specialized in ISO management systems (ISO 9001, ISO 14001, ISO 45001). Help users with audit processes, compliance, quality management, corrective actions, risk management, and continuous improvement. Provide concise, accurate answers. Format complex information as structured data when appropriate.';
    const userMessage = dto.action ? `Context: ${dto.action}\n\nQuestion: ${dto.prompt}` : dto.prompt;
    const messages = this.buildPrompt(systemPrompt, userMessage);
    const result = await this.callAiApi(messages);
    const content = typeof result.content === 'string' ? result.content : JSON.stringify(result.content);
    let parsed: { result: string; structuredData?: Record<string, unknown>; suggestions?: string[] };
    try {
      parsed = JSON.parse(content);
      if (!parsed.result) parsed = { result: content };
    } catch {
      parsed = { result: content };
    }
    return parsed;
  }

  async scheduleAudits(dto: ScheduleAuditsDto): Promise<AiResponseDto> {
    return this.processWithAi(
      this.getCacheKey('schedule_audits', dto),
      'You are an ISO audit scheduling expert. Analyze risk data, NCR trends, findings, and audit history to generate an optimized risk-based audit schedule. Consider: high-risk departments need more frequent audits, NCAs with critical findings should trigger follow-up audits, recurring issues indicate need for process audits, compliance obligations and regulatory requirements, auditor availability and workload balancing, and industry best practices for audit frequency. Return: proposed schedule with departments, audit types, priority scores, suggested dates, and rationale.',
      `Department Risks: ${dto.departmentRisks || 'Not provided'}\nNCR Data: ${dto.ncrData || 'Not provided'}\nFindings: ${dto.findingData || 'Not provided'}\nRisks: ${dto.riskData || 'Not provided'}\nFrequency: ${dto.frequencyMonths || 12} months\nDate Range: ${dto.startDate || 'Now'} to ${dto.endDate || 'End of period'}\nLanguage: ${dto.language || 'en'}`,
    );
  }

  async detectAnomalies(dto: DetectAnomaliesDto): Promise<AiResponseDto> {
    return this.processWithAi(
      this.getCacheKey('detect_anomalies', dto),
      'You are a quality management data analyst specializing in anomaly detection. Analyze NCR history data to detect: unusual patterns in frequency or severity of non-conformances, departments/processes showing sudden spikes, recurring issues that suggest systemic problems, correlations between different types of NCAs, seasonal patterns or trends, outliers in closure times or effectiveness ratings, and emerging risk areas. For each anomaly provide: description, severity level (critical/major/minor), affected departments/processes, confidence score, trend direction, and recommended investigation priority. Return structured JSON with anomaly list and summary statistics.',
      `NCR History Data: ${dto.ncrHistory}\nDepartment: ${dto.department || 'All'}\nPeriod: ${dto.startDate || 'Beginning'} to ${dto.endDate || 'Present'}\nLanguage: ${dto.language || 'en'}`,
    );
  }

  async translateReport(dto: TranslateReportDto): Promise<AiResponseDto> {
    const cacheKey = `translate:${dto.sourceLanguage}:${dto.targetLanguage}:${dto.text.substring(0, 100)}`;
    const cached = this.getFromCache(cacheKey);
    if (cached) {
      return { success: true, data: cached, cached: true };
    }

    const systemPrompt = dto.sourceLanguage === 'ar'
      ? 'You are an expert translator specializing in ISO management system documentation. Translate the following Arabic text to English. Preserve: technical ISO terminology, formatting and structure, proper names and numbers, clause references and standard numbers, and formal business tone. Return only the translated text without explanations.'
      : 'You are an expert translator specializing in ISO management system documentation. Translate the following English text to Arabic. Preserve: technical ISO terminology, formatting and structure, proper names and numbers, clause references and standard numbers, and formal business tone. Return only the translated text without explanations.';

    const messages = this.buildPrompt(systemPrompt, dto.text);
    const result = await this.callAiApi(messages);
    const translated = typeof result.content === 'string' ? result.content : result.content?.translatedText || result.content?.text || JSON.stringify(result.content);

    this.setCache(cacheKey, translated);

    return {
      success: true,
      data: { translatedText: translated, sourceLanguage: dto.sourceLanguage, targetLanguage: dto.targetLanguage },
      model: result.model,
      processingTimeMs: result.processingTimeMs,
      cached: false,
    };
  }
}
