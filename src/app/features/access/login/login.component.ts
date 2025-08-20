import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AuthentificationService } from '../../../shared/services/authentification.service';
import { Router } from '@angular/router';
import { SlideInCardComponent } from '../slide-in-card/slide-in-card.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, SlideInCardComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})

export class LoginComponent {
  @Output() forgotPassword = new EventEmitter<void>();

  inputEmail: string = '';
  inputPassword: string = '';
  passwordWrong: boolean = false;
  isSliding: boolean = false;
  slideInText: string = 'Sie sind jetzt angemeldet'

  constructor( private authService: AuthentificationService, private router: Router ) {}

  passwordForget() {
    this.forgotPassword.emit();
  }

  onAnimationEnd(event: AnimationEvent) {
    if (event.animationName === 'slideOut') {
      this.isSliding = false;
    }
  }

  async logIn() {
    this.passwordWrong = false;
    try {
      const cred = await this.authService.loginWithEmail( this.inputEmail, this.inputPassword );
      if (!cred) {
        throw new Error('Login failed without error');
      }
      this.isSliding = true;
      await new Promise(resolve => setTimeout(resolve, 3000));
      const uid = cred.user.uid;
      this.router.navigate(['/home', uid]);
    } catch (err: any) {
      const code = err.code || err.message || '';
      if ( code.includes('user-not-found') || code.includes('wrong-password') || code.includes('invalid-credential') ) {
        this.passwordWrong = true;
      }
    }
  }

  googleLogIn(): void {
    this.authService.loginWithGoogle()
    .then(result => {
      if (result) {
        const uid = this.authService.currentUid;
        this.router.navigate(['/home', uid]);
      }
    })
  }
  
  guestLogIn(){
    this.authService.loginAsGuest()
    .then(result => {
      if (result) {
        const uid = this.authService.currentUid;
        this.router.navigate(['/home', uid]);
      }
    })
  }
}
