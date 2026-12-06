import type { ServiceDemand } from '../../utils/analytics';
import styles from './Analytics.module.css';

interface ServiceBarChartProps {
  services: ServiceDemand[];
}

export default function ServiceBarChart({ services }: ServiceBarChartProps) {
  const maxCount = Math.max(1, ...services.map((service) => service.count));
  const summary = services
    .map((service) => `${service.label}: ${service.count}`)
    .join(', ');

  return (
    <figure className={styles.chart}>
      <figcaption className={styles.chartTitle}>Servicios más solicitados</figcaption>
      <div
        aria-label={`Cantidad de atenciones por servicio. ${summary}`}
        className={styles.chartGraphic}
        role="img"
      >
        <svg viewBox="0 0 600 230">
          <line className={styles.gridLine} x1="30" x2="570" y1="174" y2="174" />
          {services.map((service, index) => {
            const center = 94 + index * 138;
            const height = (service.count / maxCount) * 132;
            const words = service.label.split(' ');
            const firstLine =
              words.length > 2 ? words.slice(0, -1).join(' ') : words[0];
            const secondLine = words.length > 2 ? words.at(-1) : words[1];
            return (
              <g
                aria-label={`${service.label}: ${service.count} atenciones`}
                key={service.tipoServicio}
                tabIndex={0}
              >
                <title>{`${service.label}: ${service.count} atenciones`}</title>
                <rect
                  className={styles.bar}
                  height={height}
                  rx="7"
                  width="52"
                  x={center - 26}
                  y={174 - height}
                />
                <text
                  aria-hidden="true"
                  className={styles.barValue}
                  textAnchor="middle"
                  x={center}
                  y={Math.max(20, 162 - height)}
                >
                  {service.count}
                </text>
                <text
                  aria-hidden="true"
                  className={styles.axisLabel}
                  textAnchor="middle"
                  x={center}
                  y="194"
                >
                  <tspan x={center}>{firstLine}</tspan>
                  {secondLine && (
                    <tspan dy="13" x={center}>
                      {secondLine}
                    </tspan>
                  )}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </figure>
  );
}
