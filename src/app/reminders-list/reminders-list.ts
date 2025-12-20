import { Component, OnInit } from '@angular/core';
import { Reminder } from '../models/reminder.model';
import { ReminderService } from '../services/reminder.service';
import { DatePipe } from '@angular/common';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-reminders-list',
  imports: [DatePipe, CommonModule, RouterModule],
  templateUrl: './reminders-list.html',
  styleUrl: './reminders-list.css',
})

export class RemindersList implements OnInit {

  reminders: Reminder[] = [];
  private subscription: Subscription = new Subscription();

  constructor(
    private reminderService: ReminderService,
    private router: Router
  ) {} 

  getStatusBadgeClass(statusName: string): string {
    switch(statusName) {
      case 'Новый':
        return 'bg-primary';
      case 'Исполнен':
        return 'bg-success';
      case 'Запланирован':
        return 'bg-info';
      case 'Просрочен':
        return 'bg-danger';
      default:
        return 'bg-secondary';
    }
  }


  onDoubleClick(reminder: Reminder): void{
    this.router.navigate(['/reminder', reminder.id]);
  }


  ngOnInit(): void {
    //подписываемся на изменения данных
    this.subscription = this.reminderService.getAllReminders()
      .subscribe(reminders => {
        this.reminders = reminders;
      });
  }

  ngOnDestroy(): void {
    //отписываемся при уничтожении компонента
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  trackByReminderId(index: number, reminder: Reminder): number {
    return reminder.id;
  }


}
