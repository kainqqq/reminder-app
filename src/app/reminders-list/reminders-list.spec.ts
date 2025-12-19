import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RemindersList } from './reminders-list';

describe('RemindersList', () => {
  let component: RemindersList;
  let fixture: ComponentFixture<RemindersList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RemindersList]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RemindersList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
