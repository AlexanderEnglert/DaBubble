import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AuthentificationService } from '../../../shared/services/authentification.service';
import { FormsModule } from '@angular/forms';
import { CommonModule} from '@angular/common'
import { SlideInCardComponent } from '../slide-in-card/slide-in-card.component';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  imports: [CommonModule, FormsModule, SlideInCardComponent],
  styleUrls: ['./reset-password.component.scss'],
})
export class ResetPasswordComponent {
  @Input() oobCode!: string;
  @Output() backToLogin = new EventEmitter<void>();
  inputPassword: string = '';
  slideInText: string = 'Passwort änderung erfolgreich !'
  isSliding = false;

  constructor(private authService: AuthentificationService) {}

  async resetPassword() {
    if (!this.inputPassword || !this.oobCode) return;
    try {
      await this.authService.confirmResetPassword(this.oobCode, this.inputPassword);
      this.isSliding = true;
      this.inputPassword = '';
      
      setTimeout(() => {
        this.backToLogin.emit();
      }, 3000); 
    } catch (err) {}
  }
  

  onAnimationEnd(event: AnimationEvent) {
    if (event.animationName === 'slideOut') {
      this.isSliding = false;
    }
  }

  accessBack(){
    this.backToLogin.emit();
  }
}

