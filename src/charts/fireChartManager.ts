import {
  Chart,
  ArcElement,
  Tooltip,
  Legend,
  DoughnutController,
  BarController,
  BarElement,
  LineController,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
} from 'chart.js';
import type { FireResult } from '../types/fire';
import { formatCurrency, formatCompactCurrency } from '../utils/formatters';

Chart.register(
  ArcElement,
  Tooltip,
  Legend,
  DoughnutController,
  BarController,
  BarElement,
  LineController,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale
);

export class FireChartManager {
  private pieChart: Chart | null = null;
  private barChart: Chart | null = null;

  public updateCharts(result: FireResult, instant = false): void {
    this.renderCompositionChart(result, false, instant);
    this.renderTrajectoryChart(result, false, instant);
  }

  public renderChartsForPrint(result: FireResult): void {
    this.renderCompositionChart(result, true, true);
    this.renderTrajectoryChart(result, true, true);
  }

  public destroy(): void {
    if (this.pieChart) {
      this.pieChart.destroy();
      this.pieChart = null;
    }
    if (this.barChart) {
      this.barChart.destroy();
      this.barChart = null;
    }
  }

  private isDarkMode(): boolean {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  /**
   * 1. Gráfico de Rosca: Patrimônio Inicial vs Aportes Futuros vs Juros Reais
   */
  private renderCompositionChart(result: FireResult, forceLight = false, instant = false): void {
    const canvas = document.getElementById('chart-pie') as HTMLCanvasElement | null;
    if (!canvas) return;

    if (this.pieChart) {
      this.pieChart.destroy();
    }

    const isDark = forceLight ? false : this.isDarkMode();
    const initial = result.input.currentNetWorth;
    const futureContribs = result.futureContributionsAtGoal;
    const realInterest = result.totalInterestAtGoal;
    const total = initial + futureContribs + realInterest;

    const borderColor = isDark ? '#14221d' : '#ffffff';

    if (total <= 0) {
      this.pieChart = new Chart(canvas, {
        type: 'doughnut',
        data: {
          labels: ['Preencha os campos para simular'],
          datasets: [
            {
              data: [1],
              backgroundColor: [isDark ? '#1e322b' : '#e6ebe0'],
              borderColor: [borderColor],
              borderWidth: 2,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '70%',
          animation: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                color: isDark ? '#8b9f94' : '#69756c',
                font: { family: 'DM Sans, sans-serif', size: 12 },
              },
            },
            tooltip: { enabled: false },
          },
        },
      });
      return;
    }

    const pctInitial = ((initial / total) * 100).toFixed(1);
    const pctFuture = ((futureContribs / total) * 100).toFixed(1);
    const pctInterest = ((realInterest / total) * 100).toFixed(1);

    const initialColor = isDark ? '#3a7a65' : '#94b49f';
    const futureColor = isDark ? '#245245' : '#dfe8d5';
    const interestColor = isDark ? '#d7f58b' : '#183f35';

    this.pieChart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: [
          `Patrimônio Inicial (${pctInitial}%)`,
          `Aportes Futuros (${pctFuture}%)`,
          `Juros Reais (${pctInterest}%)`,
        ],
        datasets: [
          {
            data: [initial, futureContribs, realInterest],
            backgroundColor: [initialColor, futureColor, interestColor],
            borderColor: [borderColor, borderColor, borderColor],
            borderWidth: 2,
            hoverOffset: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        animation: forceLight || instant ? false : undefined,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: isDark ? '#8b9f94' : '#69756c',
              font: { family: 'DM Sans, sans-serif', size: 12, weight: 'bold' },
              padding: 14,
              usePointStyle: true,
              pointStyle: 'circle',
            },
          },
          tooltip: {
            backgroundColor: isDark ? '#14221d' : '#ffffff',
            titleColor: isDark ? '#f0f7f3' : '#203c33',
            bodyColor: isDark ? '#8b9f94' : '#69756c',
            borderColor: isDark ? '#22372f' : '#e4e8df',
            borderWidth: 1,
            padding: 12,
            callbacks: {
              label: (ctx) => ` ${ctx.label}: ${formatCurrency(ctx.raw as number)}`,
            },
          },
        },
      },
    });
  }

  /**
   * 2. Gráfico Misto: Barras Empilhadas (Aportado + Juros Reais) + Linha Tracejada da Meta FIRE
   */
  private renderTrajectoryChart(result: FireResult, forceLight = false, instant = false): void {
    const canvas = document.getElementById('chart-bar') as HTMLCanvasElement | null;
    if (!canvas) return;

    if (this.barChart) {
      this.barChart.destroy();
    }

    const isDark = forceLight ? false : this.isDarkMode();
    const records = result.yearlyRecords;

    if (records.length === 0) {
      this.barChart = new Chart(canvas, {
        type: 'bar',
        data: {
          labels: ['Ano 1', 'Ano 5', 'Ano 10', 'Ano 15', 'Ano 20'],
          datasets: [
            {
              label: 'Patrimônio',
              data: [0, 0, 0, 0, 0],
              backgroundColor: isDark ? '#1e322b' : '#e6ebe0',
              borderRadius: 6,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: false,
          plugins: { legend: { display: false }, tooltip: { enabled: false } },
          scales: {
            x: { grid: { display: false }, ticks: { color: isDark ? '#8b9f94' : '#69756c' } },
            y: {
              grid: { color: isDark ? '#1a2c25' : '#f0f1eb' },
              ticks: { color: isDark ? '#8b9f94' : '#69756c' },
            },
          },
        },
      });
      return;
    }

    // Amostra inteligente se o horizonte passar de 24 anos para manter barras nítidas
    let displayRecords = records;
    if (records.length > 24) {
      const step = Math.ceil(records.length / 22);
      displayRecords = records.filter(
        (rec, idx) => idx === 0 || idx === records.length - 1 || rec.reachedFireThisYear || idx % step === 0
      );
    }

    const labels = displayRecords.map((r) => `${r.calendarYear}`);
    const contributedData = displayRecords.map((r) => r.contributedTotal);
    const interestData = displayRecords.map((r) => r.interestTotal);
    const targetLineData = displayRecords.map(() => result.fireNumber);

    const investedColor = isDark ? '#255c4d' : '#dfe8d5';
    const interestColor = isDark ? '#d7f58b' : '#183f35';
    const targetLineColor = isDark ? '#f59e0b' : '#b45309';

    this.barChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            type: 'line',
            label: 'Meta FIRE',
            data: targetLineData,
            borderColor: targetLineColor,
            borderWidth: 2,
            borderDash: [6, 5],
            pointRadius: 0,
            pointHoverRadius: 4,
            fill: false,
            order: 0,
          },
          {
            type: 'bar',
            label: 'Capital Aportado',
            data: contributedData,
            backgroundColor: investedColor,
            borderRadius: { bottomLeft: 4, bottomRight: 4 },
            stack: 'wealth',
            order: 1,
          },
          {
            type: 'bar',
            label: 'Juros Reais',
            data: interestData,
            backgroundColor: interestColor,
            borderRadius: { topLeft: 4, topRight: 4 },
            stack: 'wealth',
            order: 2,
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
            position: 'top',
            align: 'end',
            labels: {
              color: isDark ? '#8b9f94' : '#69756c',
              font: { family: 'DM Sans, sans-serif', size: 11.5, weight: 'bold' },
              usePointStyle: true,
              boxWidth: 8,
            },
          },
          tooltip: {
            backgroundColor: isDark ? '#14221d' : '#ffffff',
            titleColor: isDark ? '#f0f7f3' : '#203c33',
            bodyColor: isDark ? '#8b9f94' : '#69756c',
            borderColor: isDark ? '#22372f' : '#e4e8df',
            borderWidth: 1,
            padding: 12,
            callbacks: {
              title: (items) => {
                const idx = items[0]?.dataIndex ?? 0;
                const rec = displayRecords[idx];
                return rec ? `Ano ${rec.year} (${rec.calendarYear})` : '';
              },
              label: (ctx) => ` ${ctx.dataset.label}: ${formatCurrency(ctx.raw as number)}`,
              afterBody: (items) => {
                const idx = items[0]?.dataIndex ?? 0;
                const rec = displayRecords[idx];
                if (!rec) return '';
                return `\nTotal: ${formatCurrency(rec.accumulated)} (${rec.percentOfFire.toFixed(1)}% da meta)\nRenda passiva: ${formatCurrency(rec.monthlyPassiveIncome)}/mês`;
              },
            },
          },
        },
        scales: {
          x: {
            stacked: true,
            grid: { display: false },
            ticks: {
              color: isDark ? '#8b9f94' : '#69756c',
              font: { family: 'DM Sans, sans-serif', size: 11 },
              maxRotation: 0,
              autoSkip: true,
            },
          },
          y: {
            stacked: true,
            grid: { color: isDark ? '#1a2c25' : '#f0f1eb' },
            ticks: {
              color: isDark ? '#8b9f94' : '#69756c',
              font: { family: 'DM Sans, sans-serif', size: 11 },
              callback: (val) => formatCompactCurrency(Number(val)),
            },
          },
        },
      },
    });
  }
}

export const fireChartManager = new FireChartManager();
