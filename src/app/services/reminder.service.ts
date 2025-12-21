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
    this.refreshData();
  }

  refreshData(): void {
    this.loadStatuses();
    this.loadReminders();
  }

  private loadReminders(): void {
    this.isLoadingSubject.next(true);
    
    this.http.get<ApiReminder[]>(`${this.apiUrl}/reminders`)
      .pipe(
        tap(response => console.log('📊 API Response for reminders:', response)),
        map(apiReminders => {
          return apiReminders.map(apiReminder => this.mapApiReminderToReminder(apiReminder));
        }),
        catchError((error: HttpErrorResponse) => {
          //возвращаем пустой массив при ошибке
          return of([]);
        })
      )
      .subscribe({
        next: (reminders) => {
          this.remindersSubject.next(reminders);
          this.isLoadingSubject.next(false);
        },
        error: (error) => {
          this.isLoadingSubject.next(false);
        }
      });
  }

  private loadStatuses(): void {
    
    this.http.get<any[]>(`${this.apiUrl}/statuses`)
      .pipe(
        tap(response => console.log('📊 API Response for statuses:', response)),
        map(apiStatuses => {
          console.log(`📋 Mapping ${apiStatuses.length} statuses`);
          return apiStatuses.map(apiStatus => new Status(apiStatus.name));
        }),
        catchError((error: HttpErrorResponse) => {
          //fallback статусы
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
          this.statusesSubject.next(statuses);
        },
        error: (error) => {
          console.error('Fatal error in statuses subscription:', error);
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

  getAllReminders(): Observable<Reminder[]> {
    console.log('📤 Getting all reminders from subject');
    return this.reminders$;
  }

  getReminderById(id: number): Observable<Reminder> {
    
    return this.http.get<ApiReminder>(`${this.apiUrl}/reminders/${id}`)
      .pipe(
        map(apiReminder => {
          console.log(`Loaded reminder ${id} from API:`, apiReminder);
          return this.mapApiReminderToReminder(apiReminder);
        }),
        catchError((error: HttpErrorResponse) => {
          console.error(`Error loading reminder ${id}:`, error);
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
          //jбновляем локальный список
          const currentReminders = this.remindersSubject.getValue();
          const reminder = this.mapApiReminderToReminder(newReminder);
          this.remindersSubject.next([...currentReminders, reminder]);
        }),
        catchError((error: HttpErrorResponse) => {
          console.error('Error creating reminder:', error);
          return throwError(() => new Error(`Ошибка создания: ${error.message}`));
        })
      );
  }

  updateReminder(id: number, reminderData: any): Observable<ApiReminder> {
    console.log(`✏️ Updating reminder ${id}:`, reminderData);
    
    return this.http.put<ApiReminder>(`${this.apiUrl}/reminders/${id}`, reminderData)
      .pipe(
        tap(updatedReminder => {
          console.log('Reminder updated on server:', updatedReminder);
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
          console.error(`Error updating reminder ${id}:`, error);
          return throwError(() => new Error(`Ошибка обновления: ${error.message}`));
        })
      );
  }

  getAllStatuses(): Observable<Status[]> {
    return this.statuses$;
  }

  getStatusesArray(): Status[] {
    return this.statusesSubject.getValue();
  }
}