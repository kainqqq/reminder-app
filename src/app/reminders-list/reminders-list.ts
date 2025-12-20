import { Component, OnInit } from '@angular/core';
import { Reminder } from '../models/reminder.model';
import { ReminderService } from '../services/reminder.service';
import { DatePipe } from '@angular/common';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-reminders-list',
  imports: [DatePipe, CommonModule],
  templateUrl: './reminders-list.html',
  styleUrl: './reminders-list.css',
})

export class RemindersList implements OnInit {

  reminders: Reminder[] = [];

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
    this.reminders = this.reminderService.getAllReminders();
  }

}
