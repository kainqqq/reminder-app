export interface Reminder {
    id: number;
    short_description: string;
    full_description: string;
    creation_date: Date;
    due_date: Date;
    status_id: number;
  }
  
  export interface ReminderWithStatus extends Reminder {
    status_name: string;
  }