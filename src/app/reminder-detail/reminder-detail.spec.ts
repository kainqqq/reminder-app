import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReminderDetail } from './reminder-detail';

describe('ReminderDetail', () => {
  let component: ReminderDetail;
  let fixture: ComponentFixture<ReminderDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReminderDetail]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReminderDetail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
