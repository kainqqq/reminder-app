import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { RemindersList } from './reminders-list/reminders-list';


@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RemindersList],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('reminder-app');
}
