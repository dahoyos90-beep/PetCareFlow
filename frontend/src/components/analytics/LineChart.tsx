import type { AnalyticsRange, DailyAttentionCount } from '../../utils/analytics';
import styles from './Analytics.module.css';

interface Point {
  x: number;
  y: number;
}

function createCurve(points: Point[]): string {
  if (points.length === 0) return '';
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let index = 0; index < points.length - 1; index += 1) {
    const previous = points[Math.max(0, index - 1)];
    const current = points[index];
    const next = points[index + 1];
    const following = points[Math.min(points.length - 1, index + 2)];
    const controlOne = {
      x: current.x + (next.x - previous.x) / 6,
      y: current.y + (next.y - previous.y) / 6,
    };
    const controlTwo = {
      x: next.x - (following.x - current.x) / 6,
      y: next.y - (following.y - current.y) / 6,
    };
    path += ` C ${controlOne.x} ${controlOne.y}, ${controlTwo.x} ${controlTwo.y}, ${next.x} ${next.y}`;
  }
  return path;
}

interface LineChartProps {
  points: DailyAttentionCount[];
  range: AnalyticsRange;
}

const RANGE_LABELS: Record<AnalyticsRange, string> = {
  today: 'de hoy',
  last7days: 'de los últimos siete días',
  all: 'de todo el historial',
};

export default function LineChart({ points, range }: LineChartProps) {
  const maxCount = Math.max(1, ...points.map((point) => point.count));
  const coordinates = points.map((point, index) => ({
    x: 42 + (index * 516) / Math.max(1, points.length - 1),
    y: 170 - (point.count / maxCount) * 136,
  }));
  const curve = createCurve(coordinates);
  const summary = points.map((point) => `${point.label}: ${point.count}`).join(', ');
  const accessibleName = `Ingresos de atenciones ${RANGE_LABELS[range]}. ${summary}`;

  return (
    <figure className={styles.chart}>
      <figcaption className={styles.chartTitle}>
        Ingresos de atenciones · {range === 'today' ? 'hoy' : range === 'all' ? 'todo' : '7 días'}
      </figcaption>
      <div
        aria-label={accessibleName}
        className={styles.chartGraphic}
        role="img"
      >
        <svg viewBox="0 0 600 220">
          {[0, 1, 2, 3].map((line) => {
            const y = 34 + line * 45;
            return (
              <line
                className={styles.gridLine}
                key={line}
                x1="34"
                x2="568"
                y1={y}
                y2={y}
              />
            );
          })}
          <path className={styles.line} d={curve} />
          {coordinates.map((point, index) => (
            <g
              aria-label={`${points[index].label}: ${points[index].count} atenciones`}
              key={points[index].date.toISOString()}
              tabIndex={0}
            >
              <title>{`${points[index].label}: ${points[index].count} atenciones`}</title>
              <circle className={styles.pointHalo} cx={point.x} cy={point.y} r="6" />
              <circle className={styles.point} cx={point.x} cy={point.y} r="3" />
            </g>
          ))}
          {points.map((point, index) => (
            <text
              aria-hidden="true"
              className={styles.axisLabel}
              key={point.date.toISOString()}
              textAnchor="middle"
              x={coordinates[index].x}
              y="205"
            >
              {point.label}
            </text>
          ))}
        </svg>
      </div>
    </figure>
  );
}
