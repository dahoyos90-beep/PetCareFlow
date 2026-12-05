import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Footer from './Footer';

describe('Footer', () => {
  it('muestra la marca institucional y el año actual', () => {
    render(<Footer />);

    expect(
      screen.getByText('PetCareFlow · Gestión veterinaria y bienestar animal'),
    ).toBeInTheDocument();
    expect(screen.getByText(`© ${new Date().getFullYear()} PetCareFlow`)).toBeInTheDocument();
  });
});
