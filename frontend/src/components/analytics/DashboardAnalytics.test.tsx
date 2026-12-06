import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import DashboardAnalytics from './DashboardAnalytics';
import type { Atencion } from '../../types/atencion';
import type { Mascota } from '../../types/mascota';

const mascotas: Mascota[] = [
  {
    id: 1,
    nombre: 'Max',
    especie: 'PERRO',
    raza: null,
    pesoKg: null,
    notasCuidado: null,
    duenoId: 1,
    duenoNombre: 'Ana Ruiz',
    duenoCorreo: 'ana@example.com',
  },
];

const atenciones: Atencion[] = [
  {
    id: 1,
    mascotaId: 1,
    mascotaNombre: 'Max',
    duenoNombre: 'Ana Ruiz',
    duenoCorreo: 'ana@example.com',
    tipoServicio: 'BANO_Y_CORTE',
    estado: 'EN_ATENCION',
    notasServicio: null,
    notificacionEnviada: true,
    fechaIngreso: new Date(2026, 11, 5, 9).toISOString(),
    fechaActualizacion: new Date(2026, 11, 5, 9).toISOString(),
  },
];

describe('DashboardAnalytics', () => {
  it('muestra KPI y tres visualizaciones accesibles', () => {
    const { container } = render(
      <DashboardAnalytics
        atenciones={atenciones}
        duenos={[
          {
            id: 1,
            nombre: 'Ana Ruiz',
            correo: 'ana@example.com',
            telefono: '3105551234',
            creadoEn: '2026-12-01T10:00:00Z',
          },
        ]}
        mascotas={mascotas}
        now={new Date(2026, 11, 5, 12)}
      />,
    );

    expect(screen.getByText('Total Dueños')).toBeInTheDocument();
    expect(screen.getByText('Total Mascotas')).toBeInTheDocument();
    expect(screen.getByText('Tasa de Correos Enviados')).toBeInTheDocument();
    const trend = screen.getByRole('img', {
      name: /Ingresos de atenciones de los últimos siete días/,
    });
    expect(trend).toBeInTheDocument();
    expect(trend.querySelector('path')?.getAttribute('d')).toContain(' C ');
    expect(trend.querySelector('title')?.textContent).toMatch(/atenciones/);
    expect(
      screen.getByRole('img', { name: /Cantidad de atenciones por servicio/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: /Distribución de mascotas por especie/ }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Leyenda de especies' })).not.toBeInTheDocument();
    expect(container.querySelectorAll('figure p')).toHaveLength(0);
  });

  it('changes the analytics range and updates the chart title and tooltip values', () => {
    render(
      <DashboardAnalytics
        atenciones={atenciones}
        duenos={[]}
        mascotas={mascotas}
        now={new Date(2026, 11, 5, 12)}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Hoy' }));
    expect(
      screen.getByRole('img', { name: /Ingresos de atenciones de hoy/ }),
    ).toBeInTheDocument();
    const trend = screen.getByRole('img', { name: /Ingresos de atenciones de hoy/ });
    expect(trend.querySelector('title')?.textContent).toContain('1 atenciones');
  });

  it('presenta un estado vacío accesible para el donut sin mascotas', () => {
    render(
      <DashboardAnalytics
        atenciones={[]}
        duenos={[]}
        mascotas={[]}
        now={new Date(2026, 11, 5)}
      />,
    );

    expect(screen.getByText('Aún no hay mascotas para mostrar.')).toBeInTheDocument();
    expect(
      screen.queryByRole('img', { name: /Distribución de mascotas/ }),
    ).not.toBeInTheDocument();
  });
});
