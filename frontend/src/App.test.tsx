import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import App from './App';

describe('App', () => {
  it('debe renderizar el texto PetCareFlow', () => {
    render(<App />);
    expect(screen.getByText('PetCareFlow')).toBeTruthy();
  });
});
