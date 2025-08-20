import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-slide-in-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './slide-in-card.component.html',
  styleUrl: './slide-in-card.component.scss'
})

export class SlideInCardComponent {
  @Input() slideInSpan!: string; 
}
