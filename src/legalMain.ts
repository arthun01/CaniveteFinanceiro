import { setupNavbar } from './utils/navbar';

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => setupNavbar());
} else {
  setupNavbar();
}
