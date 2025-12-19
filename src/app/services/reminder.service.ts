import { Injectable } from '@angular/core';
import { Reminder } from '../models/reminder.model';
import { Status, statuses } from '../models/status.model';


@Injectable({
  providedIn: 'root',
})


export class ReminderService {
  
  private reminders: Reminder[] = [
    new Reminder(
      1,
      'Task1',
      'Task1 more details',
      new Date('2025-05-20T24:00:00'),
      new Date('2025-05-21T24:00:00'),
      statuses[0]
    ),
    new Reminder(
      2,
      'Task2',
      'Task2 more details',
      new Date('2025-05-22T24:00:00'),
      new Date('2025-05-23T24:00:00'),
      statuses[1]
    )
  ];

  constructor(){}

  getAllReminders(): Reminder[] {
    return [...this.reminders];
  }

  getReminderById(id: number): Reminder | undefined {
    return this.reminders.find(reminder => reminder.id === id)
  }

}
