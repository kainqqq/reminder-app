import { Component, OnInit } from '@angular/core';
import { Reminder } from '../models/reminder.model';
import { ReminderService } from '../services/reminder.service';
import { DatePipe } from '@angular/common';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-reminders-list',
  imports: [DatePipe, CommonModule],
  templateUrl: './reminders-list.html',
  styleUrl: './reminders-list.css',
})

export class RemindersList implements OnInit {

  reminders: Reminder[] = [];

  constructor(private reminderService: ReminderService) {} 

  loadReminders(): void {
    this.reminders = this.reminderService.getAllReminders();
  }

  ngOnInit(): void {
    this.loadReminders();
  }

}
