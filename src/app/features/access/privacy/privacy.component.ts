import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-privacy',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './privacy.component.html',
  styleUrl: './privacy.component.scss'
})

export class PrivacyComponent {
  @Output() privacy = new EventEmitter<void>();
  @Output() links = new EventEmitter<void>();

  toAccess(){
    this.privacy.emit();
    this.links.emit();
  }
}
