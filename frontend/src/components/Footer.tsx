import styles from './Footer.module.css';
import Icon from './icons/Icon';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <Icon name="paw" size={17} />
      <span>PetCareFlow · Gestión veterinaria y bienestar animal</span>
      <span>© {CURRENT_YEAR} PetCareFlow</span>
    </footer>
  );
}
