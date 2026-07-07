import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import { describe, it, expect, vi } from 'vitest';

vi.mock('@/stores/authStore', () => ({
  useAuthStore: () => ({
    isAuthenticated: true,
    hasPermission: () => true,
    hasRole: () => true,
  }),
}));

describe('ProtectedRoute', () => {
  it('should render children when authenticated', () => {
    render(
      <MemoryRouter>
        <ProtectedRoute><div data-testid="child">Content</div></ProtectedRoute>
      </MemoryRouter>
    );
    expect(screen.getByTestId('child')).toBeDefined();
  });
});
