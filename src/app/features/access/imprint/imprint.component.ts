import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-imprint',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './imprint.component.html',
  styleUrl: './imprint.component.scss'
})

export class ImprintComponent {
  @Output() imprint = new EventEmitter<void>();
  @Output() links = new EventEmitter<void>();

  toAccess(){
    this.imprint.emit();
    this.links.emit();
  }
}
