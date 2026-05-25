import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ViewChild,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  Chart,
  ChartConfiguration,
  ChartData,
  ChartOptions,
  ChartType,
  registerables,
} from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-chart',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="chart-wrap" [style.height.px]="height">
      <canvas #canvas></canvas>
    </div>
  `,
  styles: [
    `
      .chart-wrap {
        position: relative;
        width: 100%;
      }
      canvas {
        max-width: 100%;
      }
    `,
  ],
})
export class ChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('canvas', { static: true }) private readonly canvas!: ElementRef<HTMLCanvasElement>;
  private readonly destroy = inject(DestroyRef);
  private chart?: Chart;

  @Input({ required: true }) type!: ChartType;
  @Input({ required: true }) data!: ChartData;
  @Input() options?: ChartOptions;
  @Input() height = 280;

  ngAfterViewInit(): void {
    this.create();
    this.destroy.onDestroy(() => this.chart?.destroy());
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.chart) return;
    if (changes['data'] && this.data) {
      this.chart.data = this.data;
      this.chart.update();
    }
    if (changes['options'] && this.options) {
      this.chart.options = this.options;
      this.chart.update();
    }
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private create(): void {
    const ctx = this.canvas.nativeElement.getContext('2d');
    if (!ctx) return;
    const config: ChartConfiguration = {
      type: this.type,
      data: this.data,
      options: this.options ?? this.defaultOptions(),
    };
    this.chart = new Chart(ctx, config);
  }

  private defaultOptions(): ChartOptions {
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { boxWidth: 12, padding: 12 } },
      },
    };
  }
}
