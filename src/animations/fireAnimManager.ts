import gsap from 'gsap';
import { formatCurrency } from '../utils/formatters';

class FireAnimManager {
  private values = {
    fireNumber: 0,
    passiveIncome: 0,
    realInterest: 0,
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
    fireNumber: number,
    passiveIncome: number,
    realInterest: number,
    instant = false
  ): void {
    const elFire = document.getElementById('kpi-fire-number');
    const elPassive = document.getElementById('kpi-passive-income');
    const elInterest = document.getElementById('kpi-real-interest');

    if (instant) {
      gsap.killTweensOf(this.values);
      this.values.fireNumber = fireNumber;
      this.values.passiveIncome = passiveIncome;
      this.values.realInterest = realInterest;
      if (elFire) elFire.textContent = formatCurrency(fireNumber);
      if (elPassive) elPassive.textContent = `${formatCurrency(passiveIncome)}/mês`;
      if (elInterest) elInterest.textContent = formatCurrency(realInterest);
      return;
    }

    gsap.to(this.values, {
      fireNumber,
      passiveIncome,
      realInterest,
      duration: 0.55,
      ease: 'power2.out',
      overwrite: 'auto',
      onUpdate: () => {
        if (elFire) elFire.textContent = formatCurrency(this.values.fireNumber);
        if (elPassive) elPassive.textContent = `${formatCurrency(this.values.passiveIncome)}/mês`;
        if (elInterest) elInterest.textContent = formatCurrency(this.values.realInterest);
      },
    });
  }

  public resetCounters(): void {
    this.animateCounters(0, 0, 0, true);
    const elTime = document.getElementById('kpi-time-to-fire');
    if (elTime) elTime.textContent = '0 anos';
  }
}

export const fireAnimManager = new FireAnimManager();
