import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlideInCardComponent } from './slide-in-card.component';

describe('SlideInCardComponent', () => {
  let component: SlideInCardComponent;
  let fixture: ComponentFixture<SlideInCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlideInCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlideInCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
