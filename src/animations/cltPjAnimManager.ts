import gsap from 'gsap';
import { formatCurrency } from '../utils/formatters';

class CltPjAnimManager {
  private values = {
    diffAbs: 0,
    cltNet: 0,
    pjNet: 0,
    equivalentPj: 0,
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
    diffAbs: number,
    cltNet: number,
    pjNet: number,
    equivalentPj: number,
    diffPrefix: string,
    instant = false
  ): void {
    const elVerdict = document.getElementById('kpi-verdict-value');
    const elClt = document.getElementById('kpi-clt-net');
    const elPj = document.getElementById('kpi-pj-net');
    const elEq = document.getElementById('kpi-equivalent-pj');

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (instant || prefersReduced) {
      gsap.killTweensOf(this.values);
      this.values.diffAbs = diffAbs;
      this.values.cltNet = cltNet;
      this.values.pjNet = pjNet;
      this.values.equivalentPj = equivalentPj;

      if (elVerdict) elVerdict.textContent = `${diffPrefix}${formatCurrency(diffAbs)}/mês`;
      if (elClt) elClt.textContent = `${formatCurrency(cltNet)}/mês`;
      if (elPj) elPj.textContent = `${formatCurrency(pjNet)}/mês`;
      if (elEq) elEq.textContent = `${formatCurrency(equivalentPj)}/mês`;
      return;
    }

    gsap.to(this.values, {
      diffAbs,
      cltNet,
      pjNet,
      equivalentPj,
      duration: 0.5,
      ease: 'power2.out',
      overwrite: 'auto',
      onUpdate: () => {
        if (elVerdict) {
          elVerdict.textContent = `${diffPrefix}${formatCurrency(this.values.diffAbs)}/mês`;
        }
        if (elClt) elClt.textContent = `${formatCurrency(this.values.cltNet)}/mês`;
        if (elPj) elPj.textContent = `${formatCurrency(this.values.pjNet)}/mês`;
        if (elEq) elEq.textContent = `${formatCurrency(this.values.equivalentPj)}/mês`;
      },
    });
  }

  public resetCounters(): void {
    this.animateCounters(0, 0, 0, 0, '', true);
  }
}

export const cltPjAnimManager = new CltPjAnimManager();
