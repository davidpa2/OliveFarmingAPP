import { Component, ElementRef, effect, input, signal, viewChild } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { Chart, registerables } from 'chart.js';
import { RainLog, RainSeasonSummaryDto } from 'src/app/services/api/models';

Chart.register(...registerables);

@Component({
  selector: 'app-rain-charts',
  templateUrl: './rain-charts.component.html',
  styleUrls: ['./rain-charts.component.scss'],
  imports: [IonicModule]
})
export class RainChartsComponent {
  logs = input<RainLog[]>([]);
  seasonsSummary = input<RainSeasonSummaryDto[]>([]);
  selectedSeason = input.required<string>();

  selectedChart = signal<'monthly' | 'cumulative' | 'history'>('cumulative');
  chartCanvas = viewChild<ElementRef<HTMLCanvasElement>>('rainChart');

  // Agricultural year: From september to august
  private readonly agriMonths = [
    { index: 8, label: 'Sep' },
    { index: 9, label: 'Oct' },
    { index: 10, label: 'Nov' },
    { index: 11, label: 'Dic' },
    { index: 0, label: 'Ene' },
    { index: 1, label: 'Feb' },
    { index: 2, label: 'Mar' },
    { index: 3, label: 'Abr' },
    { index: 4, label: 'May' },
    { index: 5, label: 'Jun' },
    { index: 6, label: 'Jul' },
    { index: 7, label: 'Ago' }
  ];

  constructor() {
    effect((onCleanup) => {
      const canvas = this.chartCanvas()?.nativeElement;
      const mode = this.selectedChart();
      const logs = this.logs();
      const summary = this.seasonsSummary();
      const season = this.selectedSeason();

      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let chart: Chart;
      if (mode === 'monthly') {
        chart = this.buildMonthlyChart(ctx, logs, season);
      } else if (mode === 'cumulative') {
        chart = this.buildCumulativeChart(ctx, logs, season);
      } else {
        chart = this.buildHistoryChart(ctx, summary, season);
      }

      onCleanup(() => chart.destroy());
    });
  }

  onChartTabChange(event: any) {
    this.selectedChart.set(event.detail.value);
  }

  private getMonthlyTotals(logs: RainLog[]): number[] {
    const totalsByMonth = new Map<number, number>();
    for (const log of logs) {
      if (!log.date) continue;
      const month = new Date(log.date).getMonth();
      totalsByMonth.set(month, (totalsByMonth.get(month) || 0) + (log.liters || 0));
    }
    return this.agriMonths.map(m => Math.round((totalsByMonth.get(m.index) || 0) * 10) / 10);
  }

  private buildMonthlyChart(ctx: CanvasRenderingContext2D, logs: RainLog[], season: string): Chart {
    const labels = this.agriMonths.map(m => m.label);
    const data = this.getMonthlyTotals(logs);

    return new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: `Litros / mes (${season})`,
          data,
          backgroundColor: '#3880ff',
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#e0e0e0' } } },
        scales: {
          x: { ticks: { color: '#bdbdbd' }, grid: { display: false } },
          y: { ticks: { color: '#bdbdbd', callback: v => v + ' L' }, grid: { color: 'rgba(255,255,255,0.08)' } }
        }
      }
    });
  }

  private buildCumulativeChart(ctx: CanvasRenderingContext2D, logs: RainLog[], season: string): Chart {
    const labels = this.agriMonths.map(m => m.label);
    const monthly = this.getMonthlyTotals(logs);

    let acc = 0;
    const cumulative = monthly.map(val => {
      acc = Math.round((acc + val) * 10) / 10;
      return acc;
    });

    return new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: `Acumulada (${season})`,
          data: cumulative,
          borderColor: '#3880ff',
          backgroundColor: 'rgba(56, 128, 255, 0.2)',
          pointBackgroundColor: '#3880ff',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 1.5,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointHitRadius: 18,
          tension: 0.3,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        plugins: { legend: { labels: { color: '#e0e0e0' } } },
        scales: {
          x: { ticks: { color: '#bdbdbd' }, grid: { color: 'rgba(255,255,255,0.06)' } },
          y: { ticks: { color: '#bdbdbd', callback: v => v + ' L' }, grid: { color: 'rgba(255,255,255,0.08)' } }
        }
      }
    });
  }

  private buildHistoryChart(ctx: CanvasRenderingContext2D, summary: RainSeasonSummaryDto[], season: string): Chart {
    const labels = summary.map(s => s.seasonName || '');
    const liters = summary.map(s => s.totalLiters || 0);
    const colors = labels.map(name => name === season ? '#3880ff' : 'rgba(56, 128, 255, 0.4)');

    return new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Litros totales por campaña',
          data: liters,
          backgroundColor: colors,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#e0e0e0' } } },
        scales: {
          x: { ticks: { color: '#bdbdbd' }, grid: { display: false } },
          y: { ticks: { color: '#bdbdbd', callback: v => v + ' L' }, grid: { color: 'rgba(255,255,255,0.08)' } }
        }
      }
    });
  }
}