import { Routes } from '@angular/router';
import { RouterModule } from '@angular/router';
import { RemindersList } from './reminders-list/reminders-list';
import { ReminderDetail } from './reminder-detail/reminder-detail';
import { Home } from './home/home';



export const routes: Routes = [
    { path: '', component: Home},
    { path: 'reminders', component: RemindersList},
    { path: 'reminder/:id', component: ReminderDetail },
    { path: '**', redirectTo: '' }
];
