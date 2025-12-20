import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Status } from '../models/status.model';
import { Reminder } from '../models/reminder.model';
import { ReminderService } from '../services/reminder.service';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-reminder-new',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './reminder-new.html',
  styleUrl: './reminder-new.css',
})
export class ReminderNew implements OnInit {
  reminderForm: FormGroup;
  statuses: Status[] = [];
  isSubmitted = false;

  constructor(
    private fb: FormBuilder,
    private reminderService: ReminderService,
    private router: Router
  ) {
    // Инициализируем форму с валидацией
    this.reminderForm = this.fb.group({
      shortDescription: ['', [Validators.required, Validators.maxLength(100)]],
      fullDescription: [''],
      creationDateTime: ['', Validators.required],
      dueDateTime: ['', Validators.required],
      status: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.statuses = this.reminderService.getAllStatuses();
    this.initializeForm();
  }

  // Инициализация формы значениями по умолчанию
  initializeForm(): void {
    const now = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    this.reminderForm.patchValue({
      shortDescription: '',
      fullDescription: '',
      creationDateTime: this.formatDateForInput(now),
      dueDateTime: this.formatDateForInput(tomorrow),
      status: this.statuses[0] // Статус "Новый" по умолчанию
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
    
    // Создаем новое напоминание
    this.reminderService.createReminder({
      shortDescription: formValue.shortDescription,
      fullDescription: formValue.fullDescription,
      creationDateTime: this.parseDateFromInput(formValue.creationDateTime),
      dueDateTime: this.parseDateFromInput(formValue.dueDateTime),
      status: formValue.status
    });

    // Переходим к списку напоминаний
    this.router.navigate(['/reminders']);
  }

  // Отмена и возврат к списку
  cancel(): void {
    this.router.navigate(['/reminders']);
  }
}