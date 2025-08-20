import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SlideInCardComponent } from '../slide-in-card/slide-in-card.component';
import { AuthentificationService } from '../../../shared/services/authentification.service';

@Component({
  selector: 'app-password-forget',
  standalone: true,
  imports: [CommonModule, FormsModule, SlideInCardComponent],
  templateUrl: './password-forget.component.html',
  styleUrl: './password-forget.component.scss'
})

export class PasswordForgetComponent {
  @Output() forgotPassword = new EventEmitter<void>();

  inputEmail: string = '';
  slideInText: string = '';
  isSliding: boolean = false;
  showEmailSend: boolean = false;

  constructor( private authService: AuthentificationService) {}

  async onSendEmail() {
    try {
      await this.authService.sendResetPasswordEmail(this.inputEmail);
      this.slideInText = 'E-Mail gesendet!';
      this.showEmailSend = true;
    } catch (error: any) {
      if (error.code === 'auth/user-not-found') {
        this.slideInText = 'E-Mail nicht vorhanden!';
      }
    }
    this.isSliding = true;
    setTimeout(() => {
      this.isSliding = false;
    }, 3000);
  }
  
  onAnimationEnd(event: AnimationEvent) {
    if (event.animationName === 'slideOut') {
      this.isSliding = false;
    }
  }

  backToAccess(){
    this.forgotPassword.emit();
  }
}
