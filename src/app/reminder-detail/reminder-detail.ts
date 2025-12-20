import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Route, Router } from '@angular/router';
import { Reminder } from '../models/reminder.model';
import { ReminderService } from '../services/reminder.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-reminder-detail',
  imports: [CommonModule],
  templateUrl: './reminder-detail.html',
  styleUrl: './reminder-detail.css',
})
export class ReminderDetail implements OnInit{
  reminder: Reminder | undefined;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private reminderService: ReminderService
  ){ }


  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'))
    this.reminder = this.reminderService.getReminderById(id);


    if (!this.reminder) {
      this.router.navigate(['/']);
    }
  }

  goBack(): void{
    this.router.navigate(['/reminders']);
  }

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

}
