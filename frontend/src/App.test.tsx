import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';

vi.mock('./pages/DashboardPage', () => ({
  default: () => (
    <main>
      <h1>PetCareFlow</h1>
    </main>
  ),
}));

describe('App', () => {
  afterEach(() => {
    document.title = 'frontend';
  });

  it('muestra la marca y actualiza el título de la pestaña', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'PetCareFlow' })).toBeInTheDocument();
    expect(document.title).toBe('PetCareFlow');
  });
});
