import { CommonModule } from '@angular/common';
import { AfterViewInit, Component } from '@angular/core';
import { LoginComponent } from './login/login.component';
import { NewAccountComponent } from './new-account/new-account.component';
import { PasswordForgetComponent } from './password-forget/password-forget.component';
import { PrivacyComponent } from './privacy/privacy.component';
import { ImprintComponent } from './imprint/imprint.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { ActivatedRoute, Router } from '@angular/router';
import { SlideInCardComponent } from './slide-in-card/slide-in-card.component';

@Component({
  selector: 'app-access',
  standalone: true,
  imports: [CommonModule, LoginComponent, NewAccountComponent, PasswordForgetComponent, PrivacyComponent, ImprintComponent, ResetPasswordComponent, SlideInCardComponent],
  templateUrl: './access.component.html',
  styleUrl: './access.component.scss',
})

export class AccessComponent implements AfterViewInit {
  shownewAccount: boolean = false;
  showPassword: boolean = false;
  showPrivacy: boolean = false;
  showLinks: boolean = false;
  showImprint: boolean = false;
  showStartScreen = true;
  startAnimated = false;
  showMain = false;
  mainFadeIn = false;
  spanBlack = false;
  showStart = false;
  isSliding = false
  public showResetPassword = false;
  public resetOobCode: string = '';
  slideInText: string = 'Bitte altes Fenster schließen !'

  constructor(private route: ActivatedRoute, private router: Router) {
    this.route.queryParams.subscribe((params) => {
      if (params['mode'] === 'resetPassword' && params['oobCode']) {
        this.showResetPassword = true;
        this.resetOobCode = params['oobCode'];
        if(this.showResetPassword == true){
          setTimeout(() => {
            this.isSliding = true;
          }, 1500); 
        }
      }
    });
  }
  
  ngAfterViewInit(): void {
    const navEntries = performance.getEntriesByType( 'navigation') as PerformanceNavigationTiming[];
    const navType = navEntries.length ? navEntries[0].type : 'navigate';
    const fromLogout = this.route.snapshot.queryParamMap.get('fromLogout');
    const fromDelete = this.route.snapshot.queryParamMap.get('fromDelete');
    const isResetPassword = this.route.snapshot.queryParamMap.get('mode') === 'resetPassword';
    if (navType !== 'reload' && !fromLogout && !isResetPassword && !fromDelete ){
      this.showStart = true;
    } else {
      this.showStartScreen = false;
      this.showMain = true;
      this.startAnimated = false;
      this.showStart = false;
    }
    this.router.navigate([], { queryParams: { fromLogout: null }, queryParamsHandling: 'merge', replaceUrl: true,});
  }

  onBackToLogin() {
    this.showResetPassword = false;
    this.showPassword = true;
    this.router.navigate([], {
      queryParams: {
        mode: null,
        oobCode: null,
        apiKey: null,
        lang: null
      },
      queryParamsHandling: 'merge',
      replaceUrl: true
    });
  }

  onAnimationEnd(event: AnimationEvent) {
    if (event.animationName === 'slideOut') {
      this.isSliding = false;
    }
  }
  
  
  onTypingDone(event: AnimationEvent) {
    if (!event.animationName.includes('typing')) return;
    this.startAnimated = true;
    setTimeout(() => {
      this.spanBlack = true;
    }, 750);
    setTimeout(() => {
      this.showStartScreen = false;
      this.showMain = true;
      this.startAnimated = true;
      this.showStart = false;
      setTimeout(() => (this.mainFadeIn = true), 0);
    }, 1010);
  }

  newAccount() {
    this.shownewAccount = true;
  }
}
