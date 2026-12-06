import styles from './Header.module.css';
import Icon from './icons/Icon';
import type { Theme } from '../hooks/useTheme';

interface HeaderProps {
  theme: Theme;
  onToggleTheme: () => void;
}

export default function Header({ theme, onToggleTheme }: HeaderProps) {
  return (
    <header className={styles.header}>
      <a className={styles.brand} href="/" aria-label="PetCareFlow, inicio">
        <span className={styles.brandMark} aria-hidden="true">
          <Icon name="paw" size={24} />
        </span>
        <span>
          <strong>PetCareFlow</strong>
          <small>Centro de operaciones</small>
        </span>
      </a>
      <div className={styles.headerActions}>
        <span className={styles.status}>
          <span className={styles.statusDot} aria-hidden="true" />
          Panel operativo
        </span>
        <button
          aria-label={`Cambiar a modo ${theme === 'dark' ? 'claro' : 'oscuro'}`}
          className={styles.themeToggle}
          onClick={onToggleTheme}
          type="button"
        >
          <span aria-hidden="true">{theme === 'dark' ? '☀️' : '🌙'}</span>
          <span>{theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}</span>
        </button>
      </div>
    </header>
  );
}
