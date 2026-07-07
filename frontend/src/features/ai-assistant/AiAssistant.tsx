import { useState, useRef, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Send, Bot, User, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { clsx } from 'clsx';
import { QuickActions } from './QuickActions';
import { AiResult } from './AiResult';
import { VoiceAssistant } from './VoiceAssistant';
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
  scheduleAudits: aiService.scheduleAudits,
  detectAnomalies: aiService.detectAnomalies,
};

export default function AiAssistant() {
  const { t, i18n } = useTranslation();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: i18n.language === 'ar'
        ? 'مرحباً! أنا مساعد التدقيق الذكي. كيف يمكنني مساعدتك اليوم؟'
        : "Hello! I'm your AI audit assistant. How can I help you today?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const addAssistantMessage = useCallback((content: string, structuredData?: Record<string, unknown>) => {
    const assistantMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content,
      structuredData,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, assistantMsg]);
  }, []);

  const speakResponse = useCallback((text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = i18n.language === 'ar' ? 'ar-SA' : 'en-US';
    utterance.rate = 1;
    window.speechSynthesis.speak(utterance);
  }, [i18n.language]);

  const handleSend = async (textOverride?: string) => {
    const messageText = textOverride !== undefined ? textOverride : input;
    if (!messageText.trim() || thinking) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: messageText,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setThinking(true);

    try {
      const response = await aiService.chat({ message: messageText });
      const resultText = response.result || (typeof response === 'string' ? response as unknown as string : JSON.stringify(response, null, 2));
      addAssistantMessage(resultText, response.structuredData);
      if (resultText) speakResponse(resultText);
    } catch {
      const errorMsg = i18n.language === 'ar'
        ? 'عذراً، حدث خطأ أثناء معالجة طلبك. الرجاء المحاولة مرة أخرى.'
        : 'Sorry, an error occurred while processing your request. Please try again.';
      addAssistantMessage(errorMsg);
    } finally {
      setThinking(false);
    }
  };

  const handleQuickAction = async (action: string) => {
    if (action === 'voiceAssistant') return;

    if (action === 'translateReport') {
      const lastAssistantMsg = [...messages].reverse().find(m => m.role === 'assistant' && m.id !== 'welcome');
      if (!lastAssistantMsg) {
        addAssistantMessage(
          i18n.language === 'ar'
            ? 'الرجاء إرسال رسالة أولاً لترجمتها.'
            : 'Please send a message first to translate it.'
        );
        return;
      }
      setThinking(true);
      try {
        const sourceLang = i18n.language === 'ar' ? 'ar' : 'en';
        const targetLang = i18n.language === 'ar' ? 'en' : 'ar';
        const result = await aiService.translate(lastAssistantMsg.content, sourceLang, targetLang);
        const translatedText = (result as unknown as Record<string, string>)?.translatedText || result?.result || JSON.stringify(result);
        addAssistantMessage(translatedText, { translation: { source: lastAssistantMsg.content, sourceLang, targetLang } });
      } catch {
        addAssistantMessage(
          i18n.language === 'ar' ? 'عذراً، حدث خطأ في الترجمة.' : 'Sorry, translation failed.'
        );
      } finally {
        setThinking(false);
      }
      return;
    }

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
      let response: AiResponse;
      if (method) {
        response = await method({ action, prompt: t(`ai.${action}`) });
      } else {
        response = await aiService.chat({ message: t(`ai.${action}`) });
      }
      const resultText = response.result || (response as unknown as Record<string, string>)?.summary || JSON.stringify(response, null, 2);
      const structuredData = response.structuredData || (Object.keys(response).length > 0 ? response as unknown as Record<string, unknown> : undefined);
      addAssistantMessage(resultText, structuredData);
      if (resultText) speakResponse(resultText);
    } catch {
      const errorMsg = i18n.language === 'ar'
        ? 'عذراً، حدث خطأ أثناء معالجة طلبك.'
        : 'Sorry, an error occurred while processing your request.';
      addAssistantMessage(errorMsg);
    } finally {
      setThinking(false);
    }
  };

  const handleVoiceTranscript = useCallback((text: string) => {
    handleSend(text);
  }, []);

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
        <VoiceAssistant
          onTranscript={handleVoiceTranscript}
          isProcessing={thinking}
        />
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={t('ai.placeholder')}
          className="flex-1 rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
        />
        <Button onClick={() => handleSend()} disabled={thinking || !input.trim()} icon={<Send className="h-4 w-4" />}>
          {t('ai.send')}
        </Button>
      </div>
    </div>
  );
}
