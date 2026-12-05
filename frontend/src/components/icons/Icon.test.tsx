import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Icon from './Icon';

describe('Icon', () => {
  it('mantiene el SVG decorativo y permite etiquetar el control que lo contiene', () => {
    render(
      <button aria-label="Buscar atenciones" type="button">
        <Icon name="search" />
      </button>,
    );

    expect(screen.getByRole('button', { name: 'Buscar atenciones' })).toBeVisible();
    expect(document.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });
});
