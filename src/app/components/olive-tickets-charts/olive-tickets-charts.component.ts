import { Component, ElementRef, effect, input, signal, viewChild } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { Chart, registerables } from 'chart.js';
import { OliveTicket, SeasonSummaryDto } from 'src/app/services/api/models';
import { CoreProvider } from 'src/app/services/core';

Chart.register(...registerables);

@Component({
  selector: 'app-olive-tickets-charts',
  templateUrl: './olive-tickets-charts.component.html',
  styleUrls: ['./olive-tickets-charts.component.scss'],
  imports: [IonicModule]
})
export class OliveTicketsChartsComponent {
  tickets = input<OliveTicket[]>([]);
  seasonsSummary = input<SeasonSummaryDto[]>([]);
  selectedSeason = input.required<string>();

  selectedChart = signal<'efficiency' | 'history'>('efficiency');
  chartCanvas = viewChild<ElementRef<HTMLCanvasElement>>('ticketsChart');

  constructor(private core: CoreProvider) {
    effect((onCleanup) => {
      const canvas = this.chartCanvas()?.nativeElement;
      const mode = this.selectedChart();
      const tickets = this.tickets();
      const summary = this.seasonsSummary();
      const season = this.selectedSeason();

      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const chart = mode === 'efficiency'
        ? this.buildEfficiencyChart(ctx, tickets, season)
        : this.buildHistoryChart(ctx, summary, season);

      // Destroy previous chart before painting again or when destroing component
      onCleanup(() => chart.destroy());
    });
  }

  onChartTabChange(event: any) {
    this.selectedChart.set(event.detail.value);
  }

  private formatDayMonth(dateStr?: string): string {
    if (!dateStr) return '';
    return new Intl.DateTimeFormat('es-ES', { day: '2-digit', month: '2-digit' }).format(new Date(dateStr));
  }

  private buildEfficiencyChart(ctx: CanvasRenderingContext2D, tickets: OliveTicket[], season: string): Chart {
    const sorted = [...tickets]
      .filter(t => (t.efficiency ?? 0) > 0)
      .sort((a, b) => new Date(a.date!).getTime() - new Date(b.date!).getTime());

    return new Chart(ctx, {
      type: 'line',
      data: {
        labels: sorted.map(t => this.formatDayMonth(t.date)),
        datasets: [{
          label: `Rendimiento (%) ${season}`,
          data: sorted.map(t => t.efficiency || 0),
          borderColor: '#16c60c',
          backgroundColor: 'rgba(22, 198, 12, 0.18)',
          pointBackgroundColor: '#16c60c',
          pointBorderWidth: 1.5,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointHitRadius: 18,
          tension: 0.3,
          fill: true,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: this.core.isDark ? '#bdbdbd' : '#555555' } } },
        scales: {
          x: { ticks: { color: this.core.isDark ? '#bdbdbd' : '#555555' }, grid: { color: 'rgba(255,255,255,0.06)' } },
          y: { ticks: { color: this.core.isDark ? '#bdbdbd' : '#555555', callback: v => v + '%' }, grid: { color: 'rgba(255,255,255,0.08)' } }
        }
      }
    });
  }

  private buildHistoryChart(ctx: CanvasRenderingContext2D, summary: SeasonSummaryDto[], season: string): Chart {
    const labels = summary.map(s => s.seasonName || '');
    const kilos = summary.map(s => s.totalKilograms || 0);
    const colors = labels.map(name => name === season ? '#16c60c' : 'rgba(154, 160, 0, 0.65)');

    return new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Kilos totales por campaña',
          data: kilos,
          backgroundColor: colors,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: this.core.isDark ? '#bdbdbd' : '#555555' } } },
        scales: {
          x: { ticks: { color: this.core.isDark ? '#bdbdbd' : '#555555' }, grid: { display: false } },
          y: { ticks: { color: this.core.isDark ? '#bdbdbd' : '#555555' }, grid: { color: 'rgba(255,255,255,0.08)' } }
        }
      }
    });
  }
}