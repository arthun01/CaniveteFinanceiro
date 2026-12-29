import gsap from 'gsap';
import { formatCurrency, formatPercent } from '../utils/formatters';

class RendaFixaAnimManager {
  private values = {
    winnerNet: 0,
    cdbNet: 0,
    lciNet: 0,
    equivLciPct: 0,
  };

  public initEntranceAnimations(): void {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    gsap.from('.hero > *', {
      y: 16,
      opacity: 0,
      duration: 0.45,
      stagger: 0.06,
      ease: 'power2.out',
      clearProps: 'all',
    });

    gsap.from('.kpi-card', {
      y: 18,
      opacity: 0,
      duration: 0.45,
      stagger: 0.06,
      delay: 0.12,
      ease: 'power2.out',
      clearProps: 'all',
    });
  }

  public animateCounters(
    winnerNet: number,
    cdbNet: number,
    lciNet: number,
    equivLciPct: number,
    instant = false
  ): void {
    const elWinner = document.getElementById('kpi-winner-value');
    const elCdb = document.getElementById('kpi-cdb-net');
    const elLci = document.getElementById('kpi-lci-net');
    const elEquiv = document.getElementById('kpi-equiv-lci');

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (instant || prefersReduced) {
      gsap.killTweensOf(this.values);
      this.values.winnerNet = winnerNet;
      this.values.cdbNet = cdbNet;
      this.values.lciNet = lciNet;
      this.values.equivLciPct = equivLciPct;

      if (elWinner) elWinner.textContent = formatCurrency(winnerNet);
      if (elCdb) elCdb.textContent = formatCurrency(cdbNet);
      if (elLci) elLci.textContent = formatCurrency(lciNet);
      if (elEquiv) elEquiv.textContent = `${formatPercent(equivLciPct, 2)} CDI`;
      return;
    }

    gsap.to(this.values, {
      winnerNet,
      cdbNet,
      lciNet,
      equivLciPct,
      duration: 0.5,
      ease: 'power2.out',
      overwrite: 'auto',
      onUpdate: () => {
        if (elWinner) elWinner.textContent = formatCurrency(this.values.winnerNet);
        if (elCdb) elCdb.textContent = formatCurrency(this.values.cdbNet);
        if (elLci) elLci.textContent = formatCurrency(this.values.lciNet);
        if (elEquiv) {
          elEquiv.textContent = `${formatPercent(this.values.equivLciPct, 2)} CDI`;
        }
      },
    });
  }

  public resetCounters(): void {
    this.animateCounters(0, 0, 0, 0, true);
  }
}

export const rendaFixaAnimManager = new RendaFixaAnimManager();
