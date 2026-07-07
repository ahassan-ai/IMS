import { describe, it, expect, vi, beforeAll } from 'vitest';

vi.mock('react-dom/client', () => ({
  default: { createRoot: vi.fn(() => ({ render: vi.fn() })) },
}));
vi.mock('./App', () => ({ default: () => null }));
vi.mock('./i18n/i18n', () => ({}));
vi.mock('./index.css', () => ({}));

import ReactDOM from 'react-dom/client';
import './main';

describe('main entry point', () => {
  it('creates root with the #root element', () => {
    expect(ReactDOM.createRoot).toHaveBeenCalledWith(document.getElementById('root'));
  });
});
