import { describe, it, expect, vi, beforeEach } from 'vitest';
vi.mock('./api', () => ({ default: { post: vi.fn() } }));
import api from './api';
import { aiService } from './ai.service';
import type { AiRequest } from '@/types';

describe('aiService', () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it('sendPrompt', async () => { vi.mocked(api.post).mockResolvedValue({ data: 'response' }); expect(await aiService.sendPrompt({ prompt: 'hi' } as unknown as AiRequest)).toBe('response'); });
  it('chat', async () => { vi.mocked(api.post).mockResolvedValue({ data: { text: 'Hello' } }); expect(await aiService.chat({ message: 'Hi' })).toEqual({ text: 'Hello' }); expect(api.post).toHaveBeenCalledWith('/ai/chat', { prompt: 'Hi', action: 'chat', context: undefined }); });
  it('writeFinding', async () => { vi.mocked(api.post).mockResolvedValue({ data: {} }); await aiService.writeFinding({}); });
  it('suggestClauses', async () => { vi.mocked(api.post).mockResolvedValue({ data: [] }); await aiService.suggestClauses({}); });
  it('generateNcr', async () => { vi.mocked(api.post).mockResolvedValue({ data: {} }); await aiService.generateNcr({}); });
  it('rootCauseAnalysis', async () => { vi.mocked(api.post).mockResolvedValue({ data: {} }); await aiService.rootCauseAnalysis({}); });
  it('suggestCapa', async () => { vi.mocked(api.post).mockResolvedValue({ data: {} }); await aiService.suggestCapa({}); });
  it('predictRecurring', async () => { vi.mocked(api.post).mockResolvedValue({ data: {} }); await aiService.predictRecurring({}); });
  it('generateReport', async () => { vi.mocked(api.post).mockResolvedValue({ data: {} }); await aiService.generateReport({}); });
  it('identifyHighRiskDepts', async () => { vi.mocked(api.post).mockResolvedValue({ data: [] }); await aiService.identifyHighRiskDepts(); expect(api.post).toHaveBeenCalledWith('/ai/identify-high-risk-departments'); });
});
