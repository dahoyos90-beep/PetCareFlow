import { useState } from 'react';
import type { Atencion } from '../../types/atencion';
import type { Dueno } from '../../types/dueno';
import type { Mascota } from '../../types/mascota';
import { getAnalyticsData, type AnalyticsRange } from '../../utils/analytics';
import Icon, { type IconName } from '../icons/Icon';
import LineChart from './LineChart';
import ServiceBarChart from './ServiceBarChart';
import SpeciesDonutChart from './SpeciesDonutChart';
import styles from './Analytics.module.css';

interface DashboardAnalyticsProps {
  duenos: Dueno[];
  mascotas: Mascota[];
  atenciones: Atencion[];
  now?: Date;
}

export default function DashboardAnalytics({
  duenos,
  mascotas,
  atenciones,
  now,
}: DashboardAnalyticsProps) {
  const [range, setRange] = useState<AnalyticsRange>('last7days');
  const data = getAnalyticsData(duenos, mascotas, atenciones, now, range);
  const kpis: Array<{ label: string; value: string; icon: IconName }> = [
    { label: 'Total Dueños', value: String(data.totalDuenos), icon: 'owner' },
    { label: 'Total Mascotas', value: String(data.totalMascotas), icon: 'paw' },
    { label: 'En Atención', value: String(data.enAtencion), icon: 'clock' },
    {
      label: 'Listas para Recoger',
      value: String(data.listasParaRecoger),
      icon: 'ready',
    },
    {
      label: 'Tasa de Correos Enviados',
      value: `${data.tasaCorreosEnviados} %`,
      icon: 'mail',
    },
  ];

  return (
    <section aria-labelledby="analytics-title" className={styles.section}>
      <div className={styles.sectionHeading}>
        <div>
          <p className={styles.eyebrow}>RESUMEN OPERATIVO</p>
          <h2 id="analytics-title">Analítica del centro</h2>
        </div>
        <p>Indicadores calculados con la información disponible en el tablero.</p>
      </div>
      <div aria-label="Rango de analítica" className={styles.rangeFilters} role="group">
        {([
          ['today', 'Hoy'],
          ['last7days', 'Últimos 7 días'],
          ['all', 'Todo'],
        ] as const).map(([value, label]) => (
          <button
            aria-pressed={range === value}
            className={range === value ? styles.rangeActive : styles.rangeButton}
            key={value}
            onClick={() => setRange(value)}
            type="button"
          >
            {label}
          </button>
        ))}
      </div>
      <div className={styles.kpis}>
        {kpis.map((kpi) => (
          <article className={styles.kpi} key={kpi.label}>
            <span className={styles.kpiIcon}>
              <Icon name={kpi.icon} size={19} />
            </span>
            <span className={styles.kpiValue}>{kpi.value}</span>
            <span className={styles.kpiLabel}>{kpi.label}</span>
          </article>
        ))}
      </div>
      <div className={styles.charts}>
        <LineChart points={data.ingresosPorDia} range={range} />
        <ServiceBarChart services={data.serviciosMasSolicitados} />
        <SpeciesDonutChart
          species={data.mascotasPorEspecie}
          total={data.totalMascotas}
        />
      </div>
    </section>
  );
}
