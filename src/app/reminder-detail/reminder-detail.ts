import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { Reminder } from '../models/reminder.model';
import { Status } from '../models/status.model';
import { ReminderService } from '../services/reminder.service';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-reminder-detail',
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './reminder-detail.html',
  styleUrl: './reminder-detail.css',
})
export class ReminderDetail implements OnInit, OnDestroy {
  reminderForm: FormGroup;
  reminder: Reminder | null = null;
  statuses: Status[] = [];
  isEditMode = false;
  isNewReminder = false;
  isLoading = false;
  errorMessage = '';
  
  private destroy$ = new Subject<void>();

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
    // Получаем статусы
    this.reminderService.getAllStatuses().subscribe(statuses => {
      this.statuses = statuses;
    });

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
        this.goBack();
        return;
      }
      this.loadReminder(id);
    } else {
      this.goBack();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadReminder(id: number): void {
    this.isLoading = true;
    
    this.reminderService.getReminderById(id).subscribe({
      next: (foundReminder) => {
        this.isLoading = false;
        this.reminder = foundReminder;
        this.patchFormWithReminderData();
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'Не удалось загрузить напоминание';
        console.error('Error loading reminder:', error);
      }
    });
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
      status: this.statuses[0] || new Status('Новый')
    });
  }

  patchFormWithReminderData(): void {
    if (!this.reminder) return;
    
    const statusObj = this.statuses.find(s => s.name === this.reminder!.status.name) || this.reminder.status;
    
    this.reminderForm.patchValue({
      shortDescription: this.reminder.shortDescription,
      fullDescription: this.reminder.fullDescription,
      creationDateTime: this.formatDateForInput(this.reminder.creationDate),
      dueDateTime: this.formatDateForInput(this.reminder.completionDate),
      status: statusObj
    });
    
    this.reminderForm.disable();
  }

  toggleEditMode(): void {
    this.isEditMode = !this.isEditMode;
    
    if (this.isEditMode) {
      this.reminderForm.enable();
      this.reminderForm.get('creationDateTime')?.disable();
    } else {
      this.reminderForm.disable();
      if (this.reminder) {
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
    
    // Маппинг статуса на ID
    const statusIdMap: { [key: string]: number } = {
      'Новый': 1,
      'Запланирован': 2,
      'Исполнен': 3,
      'Просрочен': 4
    };
    
    const statusId = statusIdMap[formValue.status.name] || 1;

    if (this.isNewReminder) {
      const reminderData = {
        short_description: formValue.shortDescription,
        full_description: formValue.fullDescription,
        creation_date: this.parseDateFromInput(formValue.creationDateTime).toISOString(),
        due_date: this.parseDateFromInput(formValue.dueDateTime).toISOString(),
        status_id: statusId
      };
      
      this.reminderService.createReminder(reminderData).subscribe({
        next: () => {
          this.router.navigate(['/reminders']);
        },
        error: (error) => {
          console.error('Error creating reminder:', error);
          this.errorMessage = 'Ошибка при создании напоминания';
        }
      });
    } else {
      const updatedReminder = {
        short_description: formValue.shortDescription,
        full_description: formValue.fullDescription,
        due_date: this.parseDateFromInput(formValue.dueDateTime).toISOString(),
        status_id: statusId
      };
      
      this.reminderService.updateReminder(this.reminder!.id, updatedReminder).subscribe({
        next: () => {
          if (this.reminder) {
            this.reminder.shortDescription = formValue.shortDescription;
            this.reminder.fullDescription = formValue.fullDescription;
            this.reminder.completionDate = this.parseDateFromInput(formValue.dueDateTime);
            this.reminder.status = formValue.status;
          }
          
          this.isEditMode = false;
          this.reminderForm.disable();
        },
        error: (error) => {
          console.error('Error updating reminder:', error);
          this.errorMessage = 'Ошибка при обновлении напоминания';
        }
      });
    }
  }

  // Вспомогательные методы для даты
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
}