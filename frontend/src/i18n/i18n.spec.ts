import { describe, it, expect, vi } from 'vitest';

vi.mock('i18next', () => ({
  default: { use: vi.fn().mockReturnThis(), init: vi.fn() },
}));

vi.mock('react-i18next', () => ({
  initReactI18next: { type: '3rdParty', init: vi.fn() },
}));

vi.mock('i18next-browser-languagedetector', () => ({
  default: vi.fn(),
}));

vi.mock('./locales/en/translation.json', () => ({ default: { welcome: 'Welcome' } }));
vi.mock('./locales/ar/translation.json', () => ({ default: { welcome: 'مرحبا' } }));

import i18n from 'i18next';
import './i18n';

describe('i18n configuration', () => {
  it('should initialize with correct options', () => {
    expect(i18n.init).toHaveBeenCalledWith({
      resources: {
        en: { translation: { welcome: 'Welcome' } },
        ar: { translation: { welcome: 'مرحبا' } },
      },
      fallbackLng: 'en',
      detection: {
        order: ['localStorage', 'navigator'],
        caches: ['localStorage'],
      },
      interpolation: {
        escapeValue: false,
      },
    });
  });
});
