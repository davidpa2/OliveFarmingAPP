import { Component, ElementRef, computed, effect, inject, input, signal, viewChild } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { Chart, registerables } from 'chart.js';
import { RainLog, RainSeasonSummaryDto } from 'src/app/services/api/models';
import { CoreProvider } from 'src/app/services/core';

Chart.register(...registerables);

@Component({
  selector: 'app-rain-charts',
  templateUrl: './rain-charts.component.html',
  styleUrls: ['./rain-charts.component.scss'],
  imports: [IonicModule]
})
export class RainChartsComponent {
  private core = inject(CoreProvider);

  logs = input<RainLog[]>([]);
  seasonsSummary = input<RainSeasonSummaryDto[]>([]);
  selectedSeason = input.required<string>();

  selectedChart = signal<'monthly' | 'cumulative' | 'history'>('cumulative');
  compareSeason = signal<string | null>(null);
  compareLogs = signal<RainLog[]>([]);
  chartCanvas = viewChild<ElementRef<HTMLCanvasElement>>('rainChart');

  // Local cache to store comparing season
  private compareCache: Record<string, RainLog[]> = {};

  // Compare season options
  compareOptions = computed(() =>
    this.seasonsSummary()
      .map(s => s.seasonName || '')
      .filter(name => name && name !== this.selectedSeason())
      .reverse()
  );

  private readonly agriMonths = [
    { index: 8, label: 'Sep', fullName: 'Septiembre' },
    { index: 9, label: 'Oct', fullName: 'Octubre' },
    { index: 10, label: 'Nov', fullName: 'Noviembre' },
    { index: 11, label: 'Dic', fullName: 'Diciembre' },
    { index: 0, label: 'Ene', fullName: 'Enero' },
    { index: 1, label: 'Feb', fullName: 'Febrero' },
    { index: 2, label: 'Mar', fullName: 'Marzo' },
    { index: 3, label: 'Abr', fullName: 'Abril' },
    { index: 4, label: 'May', fullName: 'Mayo' },
    { index: 5, label: 'Jun', fullName: 'Junio' },
    { index: 6, label: 'Jul', fullName: 'Julio' },
    { index: 7, label: 'Ago', fullName: 'Agosto' }
  ];

  constructor() {
    effect((onCleanup) => {
      const canvas = this.chartCanvas()?.nativeElement;
      const mode = this.selectedChart();
      const logs = this.logs();
      const summary = this.seasonsSummary();
      const season = this.selectedSeason();

      // Ignore compare if the user changes to the compared season
      const compSeason = this.compareSeason() === season ? null : this.compareSeason();
      const compLogs = compSeason ? this.compareLogs() : [];

      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let chart: Chart;
      if (mode === 'monthly') {
        chart = this.buildMonthlyChart(ctx, logs, season, compLogs, compSeason);
      } else if (mode === 'cumulative') {
        chart = this.buildCumulativeChart(ctx, logs, season, compLogs, compSeason);
      } else {
        chart = this.buildHistoryChart(ctx, summary, season);
      }

      onCleanup(() => chart.destroy());
    });
  }

  onChartTabChange(event: any) {
    this.selectedChart.set(event.detail.value);
  }

  onCompareChange(event: any) {
    const season: string | null = event.detail.value;
    this.compareSeason.set(season);

    if (!season) {
      this.compareLogs.set([]);
      return;
    }

    if (this.compareCache[season]) {
      this.compareLogs.set(this.compareCache[season]);
      return;
    }

    this.core.rain.findBySeason(
      { seasonName: season },
      (res: RainLog[]) => {
        this.compareCache[season] = res || [];

        // Check if the user changed the season while charging
        if (this.compareSeason() === season) {
          this.compareLogs.set(this.compareCache[season]);
        }
      },
      (err: any) => {
        console.error('Error cargando temporada para comparar:', err);
        this.compareLogs.set([]);
      }
    );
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

  private getCumulativeTotals(logs: RainLog[]): number[] {
    let acc = 0;
    return this.getMonthlyTotals(logs).map(val => {
      acc = Math.round((acc + val) * 10) / 10;
      return acc;
    });
  }

  private buildMonthlyChart(
    ctx: CanvasRenderingContext2D,
    logs: RainLog[],
    season: string,
    compLogs: RainLog[],
    compSeason: string | null
  ): Chart {
    const datasets: any[] = [{
      label: season,
      data: this.getMonthlyTotals(logs),
      backgroundColor: '#3880ff',
      borderRadius: 6
    }];

    if (compSeason && compLogs.length) {
      datasets.push({
        label: compSeason,
        data: this.getMonthlyTotals(compLogs),
        backgroundColor: 'rgba(255, 196, 9, 0.78)',
        borderRadius: 6
      });
    }

    return new Chart(ctx, {
      type: 'bar',
      data: {
        labels: this.agriMonths.map(m => m.label),
        datasets
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { labels: { color: this.core.isDark ? '#bdbdbd' : '#555555' } },
          tooltip: {
            callbacks: {
              title: (items) => this.agriMonths[items[0].dataIndex]?.fullName || '',
              label: (item) => ` ${item.dataset.label}: ${item.parsed.y} L`
            }
          }
        },
        scales: {
          x: { ticks: { color: this.core.isDark ? '#bdbdbd' : '#555555' }, grid: { display: false } },
          y: { ticks: { color: this.core.isDark ? '#bdbdbd' : '#555555', callback: v => v + ' L' }, grid: { color: 'rgba(255,255,255,0.08)' } }
        }
      }
    });
  }

  private buildCumulativeChart(
    ctx: CanvasRenderingContext2D,
    logs: RainLog[],
    season: string,
    compLogs: RainLog[],
    compSeason: string | null
  ): Chart {
    const datasets: any[] = [{
      label: season,
      data: this.getCumulativeTotals(logs),
      borderColor: '#3880ff',
      backgroundColor: 'rgba(56, 128, 255, 0.2)',
      pointBackgroundColor: '#3880ff',
      pointBorderColor: '#ffffff',
      pointBorderWidth: 1.5,
      pointRadius: 5,
      pointHoverRadius: 7,
      pointHitRadius: 18,
      tension: 0.3,
      fill: true
    }];

    if (compSeason && compLogs.length) {
      datasets.push({
        label: compSeason,
        data: this.getCumulativeTotals(compLogs),
        borderColor: '#ffc409',
        backgroundColor: 'transparent',
        borderDash: [6, 4],
        pointBackgroundColor: '#ffc409',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 1.5,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointHitRadius: 18,
        tension: 0.3,
        fill: false
      });
    }

    return new Chart(ctx, {
      type: 'line',
      data: {
        labels: this.agriMonths.map(m => m.label),
        datasets
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { labels: { color: this.core.isDark ? '#bdbdbd' : '#555555' } },
          tooltip: {
            callbacks: {
              title: (items) => this.agriMonths[items[0].dataIndex]?.fullName || '',
              label: (item) => ` ${item.dataset.label}: ${item.parsed.y} L`
            }
          }
        },
        scales: {
          x: { ticks: { color: this.core.isDark ? '#bdbdbd' : '#555555' }, grid: { color: 'rgba(255,255,255,0.06)' } },
          y: { ticks: { color: this.core.isDark ? '#bdbdbd' : '#555555', callback: v => v + ' L' }, grid: { color: 'rgba(255,255,255,0.08)' } }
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
        plugins: {
          legend: { labels: { color: this.core.isDark ? '#bdbdbd' : '#555555' } },
          tooltip: {
            callbacks: {
              label: (item) => ` ${item.parsed.y} L`
            }
          }
        },
        scales: {
          x: { ticks: { color: this.core.isDark ? '#bdbdbd' : '#555555' }, grid: { display: false } },
          y: { ticks: { color: this.core.isDark ? '#bdbdbd' : '#555555', callback: v => v + ' L' }, grid: { color: 'rgba(255,255,255,0.08)' } }
        }
      }
    });
  }
}