import styles from './Header.module.css';

export default function Header() {
  return (
    <header className={styles.header}>
      <a className={styles.brand} href="/" aria-label="PetCareFlow, inicio">
        <span className={styles.brandMark} aria-hidden="true">
          PF
        </span>
        <span>
          <strong>PetCareFlow</strong>
          <small>Centro de operaciones</small>
        </span>
      </a>
      <span className={styles.status}>
        <span className={styles.statusDot} aria-hidden="true" />
        Panel operativo
      </span>
    </header>
  );
}
