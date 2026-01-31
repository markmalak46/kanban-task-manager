import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task, Status } from '../../models/task.model';
import { TaskService } from '../../services/task.service';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './task-card.component.html',
  styleUrls: ['./task-card.component.css'],
})
export class TaskCardComponent {
  @Input({ required: true }) task!: Task;

  @Output() editClick = new EventEmitter<string>();

  constructor(private tasks: TaskService) {}

  edit(): void {
    this.editClick.emit(this.task.id);
  }

  remove(): void {
    if (!confirm(`Delete "${this.task.title}"?`)) return;
    this.tasks.remove(this.task.id);
  }

  moveTo(status: Status): void {
    this.tasks.move(this.task.id, status, 999999);
  }

  getTimeAgo(date: string): string {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);

  if (seconds < 60)
    return 'just now';

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) 
    return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) 
    return `${hours} h ago`;

  const days = Math.floor(hours / 24);
  return `${days} d ago`;
}

}
