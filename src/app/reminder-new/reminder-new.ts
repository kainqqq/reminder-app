import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Status } from '../models/status.model';
import { Reminder } from '../models/reminder.model';
import { ReminderService } from '../services/reminder.service';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Subscription, take } from 'rxjs';

@Component({
  selector: 'app-reminder-new',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './reminder-new.html',
  styleUrl: './reminder-new.css',
})
export class ReminderNew implements OnInit, OnDestroy {
  reminderForm: FormGroup;
  statuses: Status[] = []; // Изменили на обычный массив
  isSubmitted = false;
  isLoading = false;
  private subscription: Subscription = new Subscription();

  constructor(
    private fb: FormBuilder,
    private reminderService: ReminderService,
    private router: Router
  ) {
    this.reminderForm = this.fb.group({
      shortDescription: ['', [Validators.required, Validators.maxLength(100)]],
      fullDescription: [''],
      creationDateTime: ['', Validators.required],
      dueDateTime: ['', Validators.required],
      status: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadStatuses();
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  // Загружаем статусы
  private loadStatuses(): void {
    this.isLoading = true;
    
    this.subscription.add(
      this.reminderService.getAllStatuses()
        .pipe(take(1))
        .subscribe({
          next: (statuses) => {
            console.log('Statuses loaded in ReminderNew:', statuses);
            this.statuses = statuses;
            this.initializeForm();
            this.isLoading = false;
          },
          error: (error) => {
            console.error('Error loading statuses in ReminderNew:', error);
            // Fallback статусы
            this.statuses = [
              new Status('Новый'),
              new Status('Запланирован'),
              new Status('Исполнен'),
              new Status('Просрочен')
            ];
            this.initializeForm();
            this.isLoading = false;
          }
        })
    );
  }

  // Инициализация формы значениями по умолчанию
  initializeForm(): void {
    const now = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    // Убедимся, что статусы загружены
    const defaultStatus = this.statuses.length > 0 ? this.statuses[0] : new Status('Новый');
    
    this.reminderForm.patchValue({
      shortDescription: '',
      fullDescription: '',
      creationDateTime: this.formatDateForInput(now),
      dueDateTime: this.formatDateForInput(tomorrow),
      status: defaultStatus
    });
  }

  // Форматирование Date в строку для input[type="datetime-local"]
  formatDateForInput(date: Date): string {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = ('0' + (d.getMonth() + 1)).slice(-2);
    const day = ('0' + d.getDate()).slice(-2);
    const hours = ('0' + d.getHours()).slice(-2);
    const minutes = ('0' + d.getMinutes()).slice(-2);
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  // Парсинг строки из input в Date
  parseDateFromInput(dateString: string): Date {
    return new Date(dateString);
  }

  // Создание нового напоминания
  createReminder(): void {
    this.isSubmitted = true;
    
    if (this.reminderForm.invalid) {
      // Помечаем все поля как "touched" для отображения ошибок
      Object.keys(this.reminderForm.controls).forEach(key => {
        const control = this.reminderForm.get(key);
        control?.markAsTouched();
      });
      return;
    }

    const formValue = this.reminderForm.value;
    console.log('Form values for new reminder:', formValue);
    
    // Маппинг статуса на ID
    const statusIdMap: { [key: string]: number } = {
      'Новый': 1,
      'Запланирован': 2,
      'Исполнен': 3,
      'Просрочен': 4
    };
    
    const statusName = formValue.status.name || formValue.status;
    const statusId = statusIdMap[statusName] || 1;
    
    const reminderData = {
      short_description: formValue.shortDescription,
      full_description: formValue.fullDescription || '',
      creation_date: this.parseDateFromInput(formValue.creationDateTime).toISOString(),
      due_date: this.parseDateFromInput(formValue.dueDateTime).toISOString(),
      status_id: statusId
    };
    
    console.log('Sending to server:', reminderData);
    
    this.isLoading = true;
    
    this.reminderService.createReminder(reminderData).subscribe({
      next: (response) => {
        console.log('Reminder created successfully:', response);
        this.isLoading = false;
        alert('Напоминание успешно создано!');
        this.router.navigate(['/reminders']);
      },
      error: (error) => {
        console.error('Error creating reminder:', error);
        this.isLoading = false;
        alert(`Ошибка при создании напоминания: ${error.message}`);
      }
    });
  }

  // Отмена и возврат к списку
  cancel(): void {
    this.router.navigate(['/reminders']);
  }
}