import {
  Chart,
  Tooltip,
  Legend,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
} from 'chart.js';
import type { CltPjResult } from '../types/cltPj';
import { formatCurrency, formatCompactCurrency } from '../utils/formatters';

Chart.register(
  Tooltip,
  Legend,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale
);

export class CltPjChartManager {
  private breakdownChart: Chart | null = null;
  private annualChart: Chart | null = null;

  public updateCharts(result: CltPjResult, instant = false): void {
    this.renderBreakdownChart(result, false, instant);
    this.renderAnnualChart(result, false, instant);
  }

  public renderChartsForPrint(result: CltPjResult): void {
    this.renderBreakdownChart(result, true, true);
    this.renderAnnualChart(result, true, true);
  }

  public destroy(): void {
    if (this.breakdownChart) {
      this.breakdownChart.destroy();
      this.breakdownChart = null;
    }
    if (this.annualChart) {
      this.annualChart.destroy();
      this.annualChart = null;
    }
  }

  private isDarkMode(): boolean {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  /**
   * 1. Barras Empilhadas: Para onde vai o dinheiro (Mensal Equivalente) — CLT vs. PJ
   */
  private renderBreakdownChart(result: CltPjResult, forceLight = false, instant = false): void {
    const canvas = document.getElementById('chart-breakdown') as HTMLCanvasElement | null;
    if (!canvas) return;

    if (this.breakdownChart) {
      this.breakdownChart.destroy();
      this.breakdownChart = null;
    }

    const isDark = forceLight ? false : this.isDarkMode();
    const textColor = isDark ? '#d9e7e0' : '#203c33';
    const gridColor = isDark ? '#1e332b' : '#eef1ea';
    const tooltipBg = isDark ? '#14221d' : '#ffffff';
    const tooltipBorder = isDark ? '#22372f' : '#e4e8df';

    const cltCash = Math.max(0, result.clt.cashSalaryMonthlyEquivalent);
    const cltExtras = Math.max(0, result.clt.benefitsAndFgtsMonthlyEquivalent);
    const cltTaxes = Math.max(0, result.clt.totalTaxesMonthlyEquivalent);

    const pjNet = Math.max(0, result.pj.totalNetMonthlyEquivalent);
    const pjTaxes = Math.max(0, result.pj.totalTaxesMonthlyEquivalent);
    const pjCosts = Math.max(0, result.pj.fixedCostsMonthly);

    this.breakdownChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: ['CLT (Equiv./mês)', 'PJ (Equiv./mês)'],
        datasets: [
          {
            label: 'Líquido no Bolso',
            data: [cltCash, pjNet],
            backgroundColor: isDark ? '#4ade80' : '#183f35',
            borderRadius: 6,
            maxBarThickness: 64,
          },
          {
            label: 'Benefícios / PLR / FGTS',
            data: [cltExtras, 0],
            backgroundColor: isDark ? '#a2cd6b' : '#87aa65',
            borderRadius: 6,
            maxBarThickness: 64,
          },
          {
            label: 'Impostos (INSS / IRRF / DAS)',
            data: [cltTaxes, pjTaxes],
            backgroundColor: isDark ? '#f87171' : '#c05645',
            borderRadius: 6,
            maxBarThickness: 64,
          },
          {
            label: 'Custos Fixos PJ',
            data: [0, pjCosts],
            backgroundColor: isDark ? '#64748b' : '#94a3b8',
            borderRadius: 6,
            maxBarThickness: 64,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: forceLight || instant ? false : undefined,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: textColor,
              usePointStyle: true,
              boxWidth: 8,
              padding: 12,
              font: { family: "'DM Sans', sans-serif", size: 11.5 },
            },
          },
          tooltip: {
            backgroundColor: tooltipBg,
            titleColor: textColor,
            bodyColor: textColor,
            borderColor: tooltipBorder,
            borderWidth: 1,
            padding: 10,
            callbacks: {
              label: (ctx) => {
                const val = Number(ctx.parsed.y) || 0;
                return ` ${ctx.dataset.label}: ${formatCurrency(val)}/mês`;
              },
            },
          },
        },
        scales: {
          x: {
            stacked: true,
            grid: { display: false },
            ticks: {
              color: textColor,
              font: { family: "'DM Sans', sans-serif", size: 12, weight: 600 },
            },
          },
          y: {
            stacked: true,
            beginAtZero: true,
            grid: { color: gridColor },
            ticks: {
              color: textColor,
              font: { family: "'DM Sans', sans-serif", size: 11 },
              callback: (v) => formatCompactCurrency(Number(v)),
            },
          },
        },
      },
    });
  }

  /**
   * 2. Barras Agrupadas: Comparativo Anual Total (Líquido Total vs. Impostos no Ano)
   */
  private renderAnnualChart(result: CltPjResult, forceLight = false, instant = false): void {
    const canvas = document.getElementById('chart-annual') as HTMLCanvasElement | null;
    if (!canvas) return;

    if (this.annualChart) {
      this.annualChart.destroy();
      this.annualChart = null;
    }

    const isDark = forceLight ? false : this.isDarkMode();
    const textColor = isDark ? '#d9e7e0' : '#203c33';
    const gridColor = isDark ? '#1e332b' : '#eef1ea';
    const tooltipBg = isDark ? '#14221d' : '#ffffff';
    const tooltipBorder = isDark ? '#22372f' : '#e4e8df';

    this.annualChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: ['Líquido Anual Total', 'Total de Impostos/Ano'],
        datasets: [
          {
            label: 'CLT',
            data: [Math.max(0, result.clt.totalNetAnnual), Math.max(0, result.clt.totalTaxesAnnual)],
            backgroundColor: isDark ? '#528a74' : '#183f35',
            borderRadius: 8,
            maxBarThickness: 56,
          },
          {
            label: 'PJ',
            data: [Math.max(0, result.pj.totalNetAnnual), Math.max(0, result.pj.totalTaxesAnnual)],
            backgroundColor: isDark ? '#d7f58b' : '#87aa65',
            borderRadius: 8,
            maxBarThickness: 56,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: forceLight || instant ? false : undefined,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: textColor,
              usePointStyle: true,
              boxWidth: 8,
              padding: 12,
              font: { family: "'DM Sans', sans-serif", size: 12 },
            },
          },
          tooltip: {
            backgroundColor: tooltipBg,
            titleColor: textColor,
            bodyColor: textColor,
            borderColor: tooltipBorder,
            borderWidth: 1,
            padding: 10,
            callbacks: {
              label: (ctx) => {
                const val = Number(ctx.parsed.y) || 0;
                return ` ${ctx.dataset.label}: ${formatCurrency(val)}/ano`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              color: textColor,
              font: { family: "'DM Sans', sans-serif", size: 12, weight: 600 },
            },
          },
          y: {
            beginAtZero: true,
            grid: { color: gridColor },
            ticks: {
              color: textColor,
              font: { family: "'DM Sans', sans-serif", size: 11 },
              callback: (v) => formatCompactCurrency(Number(v)),
            },
          },
        },
      },
    });
  }
}

export const cltPjChartManager = new CltPjChartManager();
