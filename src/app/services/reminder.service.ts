import { Injectable } from '@angular/core';
import { Reminder } from '../models/reminder.model';
import { Status, statuses } from '../models/status.model';
import { BehaviorSubject, Observable } from 'rxjs';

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

  private remindersSubject = new BehaviorSubject<Reminder[]>(this.reminders);
  public reminders$: Observable<Reminder[]> = this.remindersSubject.asObservable();



  constructor(){}

  getAllReminders(): Observable<Reminder[]> {
    return this.reminders$;
  }

  getReminderById(id: number): Reminder | undefined {
    const reminder = this.reminders.find(r => r.id === id);
    return reminder ? reminder.clone() : undefined;
  }

//new
  updateReminder(updatedReminder: Reminder): void {
    const index = this.reminders.findIndex(r => r.id === updatedReminder.id);
    if (index !== -1) {
      this.reminders[index] = updatedReminder.clone();
      this.remindersSubject.next([...this.reminders]);
    }
  }

  createReminder(reminderData: { 
    shortDescription: string, 
    fullDescription: string, 
    creationDateTime: Date, 
    dueDateTime: Date, 
    status: Status 
  }): void{
    const newId = this.reminders.length > 0 
      ? Math.max(...this.reminders.map(r => r.id)) + 1 
      : 1;
    
    const newReminder = new Reminder(
      newId,
      reminderData.shortDescription,
      reminderData.fullDescription,
      new Date(reminderData.creationDateTime),
      new Date(reminderData.dueDateTime),
      { ...reminderData.status }
    );
    
    this.reminders.push(newReminder);
    this.remindersSubject.next([...this.reminders]);
  }

  deleteReminder(id: number): void {
    const index = this.reminders.findIndex(r => r.id === id);
    if (index !== -1) {
      this.reminders.splice(index, 1);
    }
  }

  getAllStatuses(): Status[] {
    return statuses.map(status => ({ ...status }));
  }
}
