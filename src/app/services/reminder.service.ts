import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { Reminder } from '../models/reminder.model';
import { Status } from '../models/status.model';

interface ApiReminder {
  id: number;
  short_description: string;
  full_description: string;
  creation_date: string;
  due_date: string;
  status_id: number;
  status_name: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReminderService {
  private apiUrl = 'http://localhost:3000/api';
  
  private remindersSubject = new BehaviorSubject<Reminder[]>([]);
  public reminders$ = this.remindersSubject.asObservable();
  
  private statusesSubject = new BehaviorSubject<Status[]>([]);
  public statuses$ = this.statusesSubject.asObservable();
  
  private isLoadingSubject = new BehaviorSubject<boolean>(false);
  public isLoading$ = this.isLoadingSubject.asObservable();

  constructor(private http: HttpClient) {
    console.log('✅ ReminderService initialized');
    this.refreshData();
  }

  // Обновляем все данные
  refreshData(): void {
    this.loadStatuses();
    this.loadReminders();
  }

  private loadReminders(): void {
    this.isLoadingSubject.next(true);
    console.log('📥 Loading reminders from API...');
    
    this.http.get<ApiReminder[]>(`${this.apiUrl}/reminders`)
      .pipe(
        tap(response => console.log('📊 API Response for reminders:', response)),
        map(apiReminders => {
          console.log(`📋 Mapping ${apiReminders.length} reminders`);
          return apiReminders.map(apiReminder => this.mapApiReminderToReminder(apiReminder));
        }),
        catchError((error: HttpErrorResponse) => {
          console.error('❌ Error loading reminders:', error);
          // Возвращаем пустой массив при ошибке
          return of([]);
        })
      )
      .subscribe({
        next: (reminders) => {
          console.log('🎉 Reminders loaded successfully:', reminders);
          this.remindersSubject.next(reminders);
          this.isLoadingSubject.next(false);
        },
        error: (error) => {
          console.error('💥 Fatal error in reminders subscription:', error);
          this.isLoadingSubject.next(false);
        }
      });
  }

  private loadStatuses(): void {
    console.log('📥 Loading statuses from API...');
    
    this.http.get<any[]>(`${this.apiUrl}/statuses`)
      .pipe(
        tap(response => console.log('📊 API Response for statuses:', response)),
        map(apiStatuses => {
          console.log(`📋 Mapping ${apiStatuses.length} statuses`);
          return apiStatuses.map(apiStatus => new Status(apiStatus.name));
        }),
        catchError((error: HttpErrorResponse) => {
          console.error('❌ Error loading statuses:', error);
          console.log('🔄 Using fallback statuses');
          // Fallback статусы
          return of([
            new Status('Новый'),
            new Status('Запланирован'),
            new Status('Исполнен'),
            new Status('Просрочен')
          ]);
        })
      )
      .subscribe({
        next: (statuses) => {
          console.log('🎉 Statuses loaded successfully:', statuses);
          this.statusesSubject.next(statuses);
        },
        error: (error) => {
          console.error('💥 Fatal error in statuses subscription:', error);
        }
      });
  }

  private mapApiReminderToReminder(apiReminder: ApiReminder): Reminder {
    return new Reminder(
      apiReminder.id,
      apiReminder.short_description || '',
      apiReminder.full_description || '',
      new Date(apiReminder.creation_date),
      new Date(apiReminder.due_date),
      new Status(apiReminder.status_name || 'Новый')
    );
  }

  // Получить все напоминания
  getAllReminders(): Observable<Reminder[]> {
    console.log('📤 Getting all reminders from subject');
    return this.reminders$;
  }

  // Получить напоминание по ID
  getReminderById(id: number): Observable<Reminder> {
    console.log(`📤 Getting reminder by ID: ${id}`);
    
    return this.http.get<ApiReminder>(`${this.apiUrl}/reminders/${id}`)
      .pipe(
        map(apiReminder => {
          console.log(`📥 Loaded reminder ${id} from API:`, apiReminder);
          return this.mapApiReminderToReminder(apiReminder);
        }),
        catchError((error: HttpErrorResponse) => {
          console.error(`❌ Error loading reminder ${id}:`, error);
          return throwError(() => new Error(`Не удалось загрузить напоминание: ${error.message}`));
        })
      );
  }

  // Создать новое напоминание
  createReminder(reminderData: any): Observable<ApiReminder> {
    console.log('📝 Creating new reminder:', reminderData);
    
    return this.http.post<ApiReminder>(`${this.apiUrl}/reminders`, reminderData)
      .pipe(
        tap(newReminder => {
          console.log('🎉 Reminder created on server:', newReminder);
          // Обновляем локальный список
          const currentReminders = this.remindersSubject.getValue();
          const reminder = this.mapApiReminderToReminder(newReminder);
          this.remindersSubject.next([...currentReminders, reminder]);
        }),
        catchError((error: HttpErrorResponse) => {
          console.error('❌ Error creating reminder:', error);
          return throwError(() => new Error(`Ошибка создания: ${error.message}`));
        })
      );
  }

  // Обновить напоминание
  updateReminder(id: number, reminderData: any): Observable<ApiReminder> {
    console.log(`✏️ Updating reminder ${id}:`, reminderData);
    
    return this.http.put<ApiReminder>(`${this.apiUrl}/reminders/${id}`, reminderData)
      .pipe(
        tap(updatedReminder => {
          console.log('✅ Reminder updated on server:', updatedReminder);
          // Обновляем локальный список
          const currentReminders = this.remindersSubject.getValue();
          const index = currentReminders.findIndex(r => r.id === id);
          
          if (index !== -1) {
            const updated = this.mapApiReminderToReminder(updatedReminder);
            const newReminders = [...currentReminders];
            newReminders[index] = updated;
            this.remindersSubject.next(newReminders);
          }
        }),
        catchError((error: HttpErrorResponse) => {
          console.error(`❌ Error updating reminder ${id}:`, error);
          return throwError(() => new Error(`Ошибка обновления: ${error.message}`));
        })
      );
  }

  // Получить все статусы как Observable
  getAllStatuses(): Observable<Status[]> {
    return this.statuses$;
  }

  // Получить статусы как массив (синхронно)
  getStatusesArray(): Status[] {
    return this.statusesSubject.getValue();
  }
}