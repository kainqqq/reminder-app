import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Reminder } from '../models/reminder.model';
import { ReminderService } from '../services/reminder.service';
import { DatePipe } from '@angular/common';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-reminders-list',
  imports: [DatePipe, CommonModule, RouterModule],
  templateUrl: './reminders-list.html',
  styleUrl: './reminders-list.css',
})
export class RemindersList implements OnInit, OnDestroy {
  reminders: Reminder[] = [];
  isLoading = false;
  private subscription: Subscription = new Subscription();

  constructor(
    private reminderService: ReminderService,
    private router: Router
  ) {}

  ngOnInit(): void {
    console.log('📋 RemindersList ngOnInit');
    
    // Подписываемся на обновления данных
    this.subscription.add(
      this.reminderService.reminders$.subscribe({
        next: (reminders) => {
          console.log(`📋 Received ${reminders.length} reminders in list`);
          this.reminders = reminders;
        },
        error: (error) => {
          console.error('❌ Error in reminders subscription:', error);
        }
      })
    );
    
    // Принудительно загружаем данные
    this.loadReminders();
  }

  private loadReminders(): void {
    console.log('📥 Loading reminders in component');
    this.isLoading = true;
    
    // Просто подписываемся на сервис, он сам загрузит данные
    setTimeout(() => {
      this.isLoading = false;
    }, 1000);
  }

  // Метод для badge статусов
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

  onDoubleClick(reminder: Reminder): void {
    console.log(`🖱️ Double-click on reminder ${reminder.id}`);
    this.router.navigate(['/reminder', reminder.id]);
  }

  ngOnDestroy(): void {
    console.log('🧹 Cleaning up RemindersList subscriptions');
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  trackByReminderId(index: number, reminder: Reminder): number {
    return reminder.id;
  }
}