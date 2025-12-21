import { Routes } from '@angular/router';
import { RouterModule } from '@angular/router';
import { RemindersList } from './reminders-list/reminders-list';
import { ReminderDetail } from './reminder-detail/reminder-detail';
import { Home } from './home/home';
import { ReminderNew } from './reminder-new/reminder-new';



export const routes: Routes = [
    { path: '', component: RemindersList},
    { path: 'reminders', component: RemindersList},
    //{ path: 'reminder/new', component: ReminderNew },
    { path: 'reminder/new', component: ReminderNew },
    { path: 'reminder/:id', component: ReminderDetail },
    { path: '**', redirectTo: '' }
];
