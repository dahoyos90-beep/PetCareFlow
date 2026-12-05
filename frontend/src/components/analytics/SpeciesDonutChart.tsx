import type { SpeciesDistribution } from '../../utils/analytics';
import styles from './Analytics.module.css';

const COLORS = ['#18764d', '#527db3', '#d59635'];
const RADIUS = 48;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface SpeciesDonutChartProps {
  species: SpeciesDistribution[];
  total: number;
}

export default function SpeciesDonutChart({
  species,
  total,
}: SpeciesDonutChartProps) {
  const description = species
    .map((item) => `${item.label}: ${item.count} (${item.percentage} %)`)
    .join(', ');
  const segments = species.map((item, index) => ({
    item,
    index,
    offset: species
      .slice(0, index)
      .reduce(
        (sum, previous) =>
          sum + (total === 0 ? 0 : (previous.count / total) * CIRCUMFERENCE),
        0,
      ),
  }));

  return (
    <figure className={styles.chart}>
      <figcaption className={styles.chartTitle}>Mascotas por especie</figcaption>
      {total === 0 ? (
        <p className={styles.emptyChart}>Aún no hay mascotas para mostrar.</p>
      ) : (
        <>
          <div
            aria-label={`Distribución de mascotas por especie. ${description}`}
            className={styles.donutGraphic}
            role="img"
          >
            <svg aria-hidden="true" viewBox="0 0 160 160">
              <g transform="rotate(-90 80 80)">
                <circle
                  className={styles.donutTrack}
                  cx="80"
                  cy="80"
                  r={RADIUS}
                />
                {segments.map(({ item, index, offset }) => {
                  const length = (item.count / total) * CIRCUMFERENCE;
                  return (
                    <circle
                      className={styles.donutSegment}
                      cx="80"
                      cy="80"
                      key={item.especie}
                      r={RADIUS}
                      stroke={COLORS[index]}
                      strokeDasharray={`${length} ${CIRCUMFERENCE - length}`}
                      strokeDashoffset={-offset}
                    />
                  );
                })}
              </g>
              <text className={styles.donutTotal} textAnchor="middle" x="80" y="77">
                {total}
              </text>
              <text className={styles.donutCaption} textAnchor="middle" x="80" y="96">
                mascotas
              </text>
            </svg>
          </div>
          <ul aria-label="Leyenda de especies" className={styles.legend}>
            {species.map((item, index) => (
              <li key={item.especie}>
                <span
                  aria-hidden="true"
                  className={styles.legendDot}
                  style={{ backgroundColor: COLORS[index] }}
                />
                <span>{item.label}</span>
                <strong>
                  {item.count} <small>({item.percentage} %)</small>
                </strong>
              </li>
            ))}
          </ul>
          <p className={styles.chartSummary}>{description}</p>
        </>
      )}
    </figure>
  );
}
