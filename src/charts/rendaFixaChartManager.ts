import {
  Chart,
  Tooltip,
  Legend,
  BarController,
  BarElement,
  LineController,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
} from 'chart.js';
import type { RendaFixaResult } from '../types/rendaFixa';
import { formatCurrency, formatCompactCurrency } from '../utils/formatters';

Chart.register(
  Tooltip,
  Legend,
  BarController,
  BarElement,
  LineController,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale
);

export class RendaFixaChartManager {
  private compositionChart: Chart | null = null;
  private evolutionChart: Chart | null = null;

  public updateCharts(result: RendaFixaResult, instant = false): void {
    this.renderCompositionChart(result, false, instant);
    this.renderEvolutionChart(result, false, instant);
  }

  public renderChartsForPrint(result: RendaFixaResult): void {
    this.renderCompositionChart(result, true, true);
    this.renderEvolutionChart(result, true, true);
  }

  public destroy(): void {
    if (this.compositionChart) {
      this.compositionChart.destroy();
      this.compositionChart = null;
    }
    if (this.evolutionChart) {
      this.evolutionChart.destroy();
      this.evolutionChart = null;
    }
  }

  private isDarkMode(): boolean {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  /**
   * 1. Barras Empilhadas: Principal + Rendimento Líquido + Impostos & Taxas (CDB vs LCI vs Tesouro Selic)
   */
  private renderCompositionChart(
    result: RendaFixaResult,
    forceLight = false,
    instant = false
  ): void {
    const canvas = document.getElementById('chart-composition') as HTMLCanvasElement | null;
    if (!canvas) return;

    if (this.compositionChart) {
      this.compositionChart.destroy();
      this.compositionChart = null;
    }

    const isDark = forceLight ? false : this.isDarkMode();
    const textColor = isDark ? '#d9e7e0' : '#203c33';
    const gridColor = isDark ? '#1e332b' : '#eef1ea';
    const tooltipBg = isDark ? '#14221d' : '#ffffff';
    const tooltipBorder = isDark ? '#22372f' : '#e4e8df';

    const p = result.input.principal;
    const { cdb, lci, tesouroSelic } = result;

    this.compositionChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: ['CDB / RDB', 'LCI / LCA', 'Tesouro Selic'],
        datasets: [
          {
            label: 'Valor Investido',
            data: [p, p, p],
            backgroundColor: isDark ? '#2b4a3f' : '#cbd5c8',
            borderRadius: 6,
            maxBarThickness: 56,
          },
          {
            label: 'Rendimento Líquido',
            data: [
              Math.max(0, cdb.netProfit),
              Math.max(0, lci.netProfit),
              Math.max(0, tesouroSelic.netProfit),
            ],
            backgroundColor: isDark ? '#4ade80' : '#183f35',
            borderRadius: 6,
            maxBarThickness: 56,
          },
          {
            label: 'Impostos & Taxas (IR / IOF / B3)',
            data: [
              Math.max(0, cdb.totalTaxesAndFees),
              0,
              Math.max(0, tesouroSelic.totalTaxesAndFees),
            ],
            backgroundColor: isDark ? '#f87171' : '#c05645',
            borderRadius: 6,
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
                return ` ${ctx.dataset.label}: ${formatCurrency(val)}`;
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
   * 2. Linhas: Evolução do Valor Líquido Resgatável no Tempo (CDB vs LCI/LCA vs Tesouro Selic)
   */
  private renderEvolutionChart(
    result: RendaFixaResult,
    forceLight = false,
    instant = false
  ): void {
    const canvas = document.getElementById('chart-evolution') as HTMLCanvasElement | null;
    if (!canvas) return;

    if (this.evolutionChart) {
      this.evolutionChart.destroy();
      this.evolutionChart = null;
    }

    const isDark = forceLight ? false : this.isDarkMode();
    const textColor = isDark ? '#d9e7e0' : '#203c33';
    const gridColor = isDark ? '#1e332b' : '#eef1ea';
    const tooltipBg = isDark ? '#14221d' : '#ffffff';
    const tooltipBorder = isDark ? '#22372f' : '#e4e8df';

    const labels = result.timeline.length > 0 ? result.timeline.map((pt) => pt.label) : ['Hoje'];
    const cdbSeries =
      result.timeline.length > 0 ? result.timeline.map((pt) => pt.cdbNetFinal) : [0];
    const lciSeries =
      result.timeline.length > 0 ? result.timeline.map((pt) => pt.lciNetFinal) : [0];
    const selicSeries =
      result.timeline.length > 0 ? result.timeline.map((pt) => pt.selicNetFinal) : [0];

    this.evolutionChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'LCI / LCA (Líquido)',
            data: lciSeries,
            borderColor: isDark ? '#d7f58b' : '#3c7254',
            backgroundColor: isDark ? '#d7f58b' : '#3c7254',
            borderWidth: 2.5,
            tension: 0.22,
            pointRadius: 3,
            pointHoverRadius: 5,
          },
          {
            label: 'CDB / RDB (Líquido)',
            data: cdbSeries,
            borderColor: isDark ? '#528a74' : '#183f35',
            backgroundColor: isDark ? '#528a74' : '#183f35',
            borderWidth: 2.5,
            tension: 0.22,
            pointRadius: 3,
            pointHoverRadius: 5,
          },
          {
            label: 'Tesouro Selic (Líquido)',
            data: selicSeries,
            borderColor: isDark ? '#94a3b8' : '#69756c',
            backgroundColor: isDark ? '#94a3b8' : '#69756c',
            borderWidth: 2,
            borderDash: [5, 4],
            tension: 0.22,
            pointRadius: 2.5,
            pointHoverRadius: 5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: forceLight || instant ? false : undefined,
        interaction: {
          mode: 'index',
          intersect: false,
        },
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
                return ` ${ctx.dataset.label}: ${formatCurrency(val)}`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              color: textColor,
              font: { family: "'DM Sans', sans-serif", size: 11 },
            },
          },
          y: {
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

export const rendaFixaChartManager = new RendaFixaChartManager();
