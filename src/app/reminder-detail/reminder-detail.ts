import { Component, OnInit, OnDestroy, NgZone } from '@angular/core';
import { ActivatedRoute, Router, ParamMap } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Reminder } from '../models/reminder.model';
import { Status } from '../models/status.model';
import { ReminderService } from '../services/reminder.service';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil, switchMap } from 'rxjs/operators';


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
    private fb: FormBuilder,
    private zone: NgZone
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
    console.log('🔍 ReminderDetail ngOnInit');
    
    // 1. Сначала загружаем статусы
    this.loadStatuses();
    
    // 2. Затем отслеживаем изменения параметров маршрута
    this.route.paramMap
      .pipe(takeUntil(this.destroy$))
      .subscribe((params: ParamMap) => {
        this.handleRouteParams(params);
      });
  }

  ngOnDestroy(): void {
    console.log('🧹 Cleaning up ReminderDetail');
    this.destroy$.next();
    this.destroy$.complete();
  }

  private handleRouteParams(params: ParamMap): void {
    // Сбрасываем состояние при изменении параметров
    this.resetState();
    
    const idParam = params.get('id');
    console.log('📌 Route param changed:', idParam);
    
    if (idParam === 'new') {
      console.log('🆕 Creating new reminder');
      this.isNewReminder = true;
      this.isEditMode = true;
      this.initializeFormForNewReminder();
    } else if (idParam) {
      const id = Number(idParam);
      if (isNaN(id)) {
        console.error('❌ Invalid ID:', idParam);
        this.router.navigate(['/reminders']);
        return;
      }
      console.log(`🔍 Loading reminder ID: ${id}`);
      this.loadReminder(id);
    } else {
      console.error('❌ No ID parameter');
      this.router.navigate(['/reminders']);
    }
  }

  private resetState(): void {
    console.log('🔄 Resetting component state');
    this.reminder = null;
    this.isNewReminder = false;
    this.isEditMode = false;
    this.isLoading = false;
    this.errorMessage = '';
    
    // Сбрасываем форму
    this.reminderForm.reset();
  }

  private loadStatuses(): void {
    console.log('📥 Loading statuses...');
    
    this.reminderService.getAllStatuses()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (statuses) => {
          console.log('✅ Statuses loaded:', statuses);
          this.statuses = statuses;
          
          // Если это создание нового, инициализируем форму
          if (this.isNewReminder) {
            this.initializeFormForNewReminder();
          }
        },
        error: (error) => {
          console.error('❌ Error loading statuses:', error);
          // Fallback статусы
          this.statuses = [
            new Status('Новый'),
            new Status('Запланирован'),
            new Status('Исполнен'),
            new Status('Просрочен')
          ];
        }
      });
  }

  loadReminder(id: number): void {
    console.log(`📥 Loading reminder ${id}...`);
    this.isLoading = true;
    this.errorMessage = '';
    
    this.reminderService.getReminderById(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (foundReminder) => {
          console.log('✅ Reminder loaded:', foundReminder);
          this.isLoading = false;
          this.reminder = foundReminder;
          this.patchFormWithReminderData();
        },
        error: (error) => {
          console.error(`❌ Error loading reminder ${id}:`, error);
          this.isLoading = false;
          this.errorMessage = `Не удалось загрузить напоминание: ${error.message}`;
          
          setTimeout(() => {
            this.router.navigate(['/reminders']);
          }, 3000);
        }
      });
  }

  initializeFormForNewReminder(): void {
    console.log('🆕 Initializing form for new reminder');
    const now = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    // Ждем загрузки статусов
    if (this.statuses.length === 0) {
      console.log('⏳ Waiting for statuses to load...');
      return;
    }
    
    this.reminderForm.patchValue({
      shortDescription: '',
      fullDescription: '',
      creationDateTime: this.formatDateForInput(now),
      dueDateTime: this.formatDateForInput(tomorrow),
      status: this.statuses[0] || new Status('Новый')
    });
    
    console.log('✅ Form initialized for new reminder');
  }

  patchFormWithReminderData(): void {
    if (!this.reminder) {
      console.error('❌ No reminder to patch form with');
      return;
    }
    
    console.log('📝 Patching form with reminder data:', this.reminder);
    
    // Находим соответствующий статус в массиве
    const statusObj = this.statuses.find(s => s.name === this.reminder!.status.name) || this.reminder.status;
    
    this.reminderForm.patchValue({
      shortDescription: this.reminder.shortDescription,
      fullDescription: this.reminder.fullDescription,
      creationDateTime: this.formatDateForInput(this.reminder.creationDate),
      dueDateTime: this.formatDateForInput(this.reminder.completionDate),
      status: statusObj
    });
    
    this.reminderForm.disable();
    console.log('✅ Form patched successfully');
  }

  toggleEditMode(): void {
    this.isEditMode = !this.isEditMode;
    
    if (this.isEditMode) {
      this.reminderForm.enable();
      this.reminderForm.get('creationDateTime')?.disable();
    } else {
      this.reminderForm.disable();
      if (!this.isNewReminder && this.reminder) {
        this.patchFormWithReminderData();
      }
    }
  }

  saveReminder(): void {
    console.log('💾 Saving reminder...');
    
    if (this.reminderForm.invalid) {
      console.warn('❌ Form is invalid');
      Object.keys(this.reminderForm.controls).forEach(key => {
        const control = this.reminderForm.get(key);
        control?.markAsTouched();
      });
      return;
    }

    const formValue = this.reminderForm.value;
    console.log('📋 Form values:', formValue);
    
    // Маппинг статуса на ID
    const statusIdMap: { [key: string]: number } = {
      'Новый': 1,
      'Запланирован': 2,
      'Исполнен': 3,
      'Просрочен': 4
    };
    
    const statusName = formValue.status.name || formValue.status;
    const statusId = statusIdMap[statusName] || 1;
    
    console.log(`🔧 Status mapping: "${statusName}" -> ${statusId}`);

    if (this.isNewReminder) {
      console.log('🆕 Creating new reminder on server');
      
      const reminderData = {
        short_description: formValue.shortDescription,
        full_description: formValue.fullDescription || '',
        creation_date: this.parseDateFromInput(formValue.creationDateTime).toISOString(),
        due_date: this.parseDateFromInput(formValue.dueDateTime).toISOString(),
        status_id: statusId
      };
      
      console.log('📤 Sending to server:', reminderData);
      
      this.reminderService.createReminder(reminderData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            console.log('✅ Reminder created:', response);
            alert('Напоминание успешно создано!');
            this.router.navigate(['/reminders']);
          },
          error: (error) => {
            console.error('❌ Error creating reminder:', error);
            alert(`Ошибка создания напоминания: ${error.message}`);
          }
        });
    } else {
      console.log(`✏️ Updating reminder ${this.reminder?.id}`);
      
      const reminderData: any = {
        short_description: formValue.shortDescription,
        full_description: formValue.fullDescription || '',
        due_date: this.parseDateFromInput(formValue.dueDateTime).toISOString(),
        status_id: statusId
      };
      
      console.log('📤 Sending to server:', reminderData);
      
      this.reminderService.updateReminder(this.reminder!.id, reminderData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            console.log('✅ Reminder updated:', response);
            alert('Напоминание успешно обновлено!');
            
            // Обновляем локальные данные
            if (this.reminder) {
              this.reminder.shortDescription = formValue.shortDescription;
              this.reminder.fullDescription = formValue.fullDescription || '';
              this.reminder.completionDate = this.parseDateFromInput(formValue.dueDateTime);
              this.reminder.status = formValue.status;
            }
            
            this.isEditMode = false;
            this.reminderForm.disable();
          },
          error: (error) => {
            console.error('❌ Error updating reminder:', error);
            alert(`Ошибка обновления напоминания: ${error.message}`);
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
    console.log('🔙 Going back to reminders list');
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