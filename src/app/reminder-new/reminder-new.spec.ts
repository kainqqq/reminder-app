import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReminderNew } from './reminder-new';

describe('ReminderNew', () => {
  let component: ReminderNew;
  let fixture: ComponentFixture<ReminderNew>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReminderNew]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReminderNew);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
