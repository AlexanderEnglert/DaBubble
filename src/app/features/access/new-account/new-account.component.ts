import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthentificationService } from '../../../shared/services/authentification.service';
import { SlideInCardComponent } from '../slide-in-card/slide-in-card.component';

@Component({
  selector: 'app-new-account',
  standalone: true,
  imports: [CommonModule, FormsModule, SlideInCardComponent],
  templateUrl: './new-account.component.html',
  styleUrl: './new-account.component.scss'
})

export class NewAccountComponent {
  @Output() goBack = new EventEmitter<void>();

  inputName: string = '';
  inputEmail: string='';
  inputEmailExist: string = '';
  inputPassword: string = '';
  agreeToPrivacy: boolean = false;
  showAvatar: boolean = false;
  items = [1, 2, 3, 4, 5, 6];
  userImage: string = ''
  registrationData: { email: string; password: string; username: string } | null = null;
  slideInText: string = 'neues Konto erstellt !'
  isSliding = false;

  constructor(private authService: AuthentificationService) {}

  prepareRegistration() {
    this.registrationData = {
      email: this.inputEmail,
      password: this.inputPassword,
      username: this.inputName
    };
  }

  onAnimationEnd(event: AnimationEvent) {
    if (event.animationName === 'slideOut') {
      this.isSliding = false;
    }
  }

  dataSetBack(){
    this.inputEmail = '';
    this.inputName = '';
    this.inputPassword = '';
  }

  toAccess(){
    this.goBack.emit();
  }

  goPicture(){
    this.showAvatar = true;
  }

  selectAvatar(item: number): void {    
    this.userImage = `assets/img/avatar-${item}.png`;    
  }

  avatarBack(){
    this.showAvatar = false;
  }

  async authentification() {
    this.isSliding = true;
    await new Promise(resolve => setTimeout(resolve, 3000));
    this.prepareRegistration();
    if (!this.registrationData) return;
    try {
      await this.authService.completeRegistration(
        this.registrationData,
        this.userImage
      );
      this.avatarBack();
      this.toAccess();
      this.dataSetBack();
    } catch (err) {}
  }
}
