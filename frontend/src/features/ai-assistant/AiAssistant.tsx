import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Send, Bot, User, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { clsx } from 'clsx';
import { QuickActions } from './QuickActions';
import { AiResult } from './AiResult';
import { aiService } from '@/services/ai.service';
import type { AiResponse } from '@/types';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  structuredData?: Record<string, unknown>;
  timestamp: Date;
}

const actionMethodMap: Record<string, (ctx: Record<string, unknown>) => Promise<AiResponse>> = {
  writeFinding: aiService.writeFinding,
  rootCauseAnalysis: aiService.rootCauseAnalysis,
  suggestCapa: aiService.suggestCapa,
  generateNcr: aiService.generateNcr,
  suggestClauses: aiService.suggestClauses,
  predictRecurring: aiService.predictRecurring,
  generateReport: aiService.generateReport,
  identifyHighRisk: aiService.identifyHighRiskDepts,
};

export default function AiAssistant() {
  const { t } = useTranslation();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Hello! I'm your AI audit assistant. How can I help you with your audit processes today?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const addAssistantMessage = (content: string, structuredData?: Record<string, unknown>) => {
    const assistantMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content,
      structuredData,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, assistantMsg]);
  };

  const handleSend = async () => {
    if (!input.trim() || thinking) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setThinking(true);

    try {
      const response = await aiService.chat({ message: input });
      addAssistantMessage(response.result, response.structuredData);
    } catch {
      addAssistantMessage('Sorry, an error occurred while processing your request. Please try again.');
    } finally {
      setThinking(false);
    }
  };

  const handleQuickAction = async (action: string) => {
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: `Action: ${t(`ai.${action}`)}`,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setThinking(true);

    try {
      const method = actionMethodMap[action];
      const response = method
        ? await method({ action, prompt: t(`ai.${action}`) })
        : await aiService.chat({ message: t(`ai.${action}`) });
      addAssistantMessage(response.result, response.structuredData);
    } catch {
      addAssistantMessage('Sorry, an error occurred while processing your request. Please try again.');
    } finally {
      setThinking(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-4xl mx-auto">
      <div className="mb-4">
        <h1 className="text-2xl font-bold">{t('ai.title')}</h1>
        <p className="text-gray-500">{t('ai.subtitle')}</p>
      </div>

      <QuickActions onAction={handleQuickAction} />

      <div className="flex-1 overflow-y-auto space-y-4 mb-4 scrollbar-thin">
        {messages.map((msg) => (
          <div key={msg.id} className={clsx('flex gap-3', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0">
                <Bot className="h-4 w-4 text-primary-600" />
              </div>
            )}
            <div className={clsx('max-w-[70%] rounded-2xl px-4 py-3', msg.role === 'user' ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100')}>
              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
              {msg.structuredData && <AiResult data={msg.structuredData} />}
              <p className="text-xs mt-1 opacity-70">{msg.timestamp.toLocaleTimeString()}</p>
            </div>
            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                <User className="h-4 w-4 text-gray-500" />
              </div>
            )}
          </div>
        ))}

        {thinking && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
              <Bot className="h-4 w-4 text-primary-600" />
            </div>
            <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl px-4 py-3">
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-primary-600" />
                <span className="text-sm text-gray-500">{t('ai.thinking')}</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="flex gap-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={t('ai.placeholder')}
          className="flex-1 rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
        />
        <Button onClick={handleSend} disabled={thinking || !input.trim()} icon={<Send className="h-4 w-4" />}>
          {t('ai.send')}
        </Button>
      </div>
    </div>
  );
}
