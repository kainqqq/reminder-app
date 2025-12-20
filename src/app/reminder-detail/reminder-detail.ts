import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Route, Router } from '@angular/router';
import { Reminder } from '../models/reminder.model';
import { ReminderService } from '../services/reminder.service';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Status } from '../models/status.model';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-reminder-detail',
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './reminder-detail.html',
  styleUrl: './reminder-detail.css',
})
export class ReminderDetail implements OnInit{
  reminderForm: FormGroup; //форма редакт
  reminder: Reminder | undefined;
  statuses: Status[] = [];
  isEditMode = false;
  isNewReminder = false;


  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private reminderService: ReminderService,
    private fb: FormBuilder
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
    // Получаем статусы из сервиса
    this.statuses = this.reminderService.getAllStatuses();
    
    // Получаем ID из URL
    const idParam = this.route.snapshot.paramMap.get('id');
    
    if (idParam === 'new') {
      // Режим создания нового напоминания
      this.isNewReminder = true;
      this.isEditMode = true;
      this.initializeFormForNewReminder();
    } else if (idParam) {
      // Режим редактирования существующего
      const id = Number(idParam);
      if (isNaN(id)) {
        // Если id не число (например, строка), перенаправляем
        this.goBack();
        return;
      }
      this.loadReminder(id);
    } else {
      // Если нет параметра id, это ошибка маршрута
      this.goBack();
    }
  }

  private isNumeric(value: string): boolean {
    return !isNaN(Number(value)) && !isNaN(parseFloat(value));
  }

  loadReminder(id: number): void {
    const foundReminder = this.reminderService.getReminderById(id);
    if (foundReminder) {
      this.reminder = foundReminder;
      this.patchFormWithReminderData();
    } else {
      this.goBack();
    }
  }


  initializeFormForNewReminder(): void {
    const now = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    this.reminderForm.patchValue({
      shortDescription: '',
      fullDescription: '',
      creationDateTime: this.formatDateForInput(now),
      dueDateTime: this.formatDateForInput(tomorrow),
      status: this.statuses[0]
    });
  }

  patchFormWithReminderData(): void {
    if (!this.reminder) return;
    
    this.reminderForm.patchValue({
      shortDescription: this.reminder.shortDescription,
      fullDescription: this.reminder.fullDescription,
      creationDateTime: this.formatDateForInput(this.reminder.creationDate),
      dueDateTime: this.formatDateForInput(this.reminder.completionDate),
      status: this.reminder.status
    });
    
    this.reminderForm.disable();
  }

  toggleEditMode(): void {
    this.isEditMode = !this.isEditMode;
    
    if (this.isEditMode) {
      this.reminderForm.enable();
      this.reminderForm.get('creationDate')?.disable();
    } else {
      this.reminderForm.disable();
      //eсли вышли из режима редактирования и это существующее напоминание, возвращаем исходные данные
      if (!this.isNewReminder && this.reminder) {
        this.patchFormWithReminderData();
      }
    }
  }

  saveReminder(): void {
    if (this.reminderForm.invalid) {
      Object.keys(this.reminderForm.controls).forEach(key => {
        const control = this.reminderForm.get(key);
        control?.markAsTouched();
      });
      return;
    }

    const formValue = this.reminderForm.value;
  
  if (this.isNewReminder) {
    // Для нового напоминания
    this.reminderService.createReminder({
      shortDescription: formValue.shortDescription,
      fullDescription: formValue.fullDescription,
      creationDateTime: this.parseDateFromInput(formValue.creationDateTime),
      dueDateTime: this.parseDateFromInput(formValue.dueDateTime),
      status: formValue.status
    });
    
    this.router.navigate(['/reminders']);
  } else {
    // Для существующего напоминания
    const updatedReminder = new Reminder(
      this.reminder!.id,
      formValue.shortDescription,
      formValue.fullDescription,
      this.parseDateFromInput(formValue.creationDateTime),
      this.parseDateFromInput(formValue.dueDateTime),
      formValue.status
    );
    
    this.reminderService.updateReminder(updatedReminder);
    this.reminder = updatedReminder;
    
    // Выходим из режима редактирования
    this.isEditMode = false;
    this.reminderForm.disable();
    this.reminderForm.get('creationDate')?.disable();
  }
}

  //вспомогательные методы для даты

  //форматирование Date в строку
  formatDateForInput(date: Date): string {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = ('0' + (d.getMonth() + 1)).slice(-2);
    const day = ('0' + d.getDate()).slice(-2);
    const hours = ('0' + d.getHours()).slice(-2);
    const minutes = ('0' + d.getMinutes()).slice(-2);
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  parseDateFromInput(dateString: string): Date {
    return new Date(dateString);
  }

  goBack(): void {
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

