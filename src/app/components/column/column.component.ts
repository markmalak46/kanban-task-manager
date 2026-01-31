import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskService } from '../../services/task.service';
import { Task, Status } from '../../models/task.model';
import { TaskCardComponent } from '../task-card/task-card.component';

@Component({
  selector: 'app-column',
  standalone: true,
  imports: [CommonModule, TaskCardComponent],
  templateUrl: './column.component.html',
  styleUrls: ['./column.component.css'],
})
export class ColumnComponent {

  constructor(private tasks: TaskService) {}
  
  @Input({ required: true }) title: string = '';
  @Input({ required: true }) status!: Status;
  @Output() editTask = new EventEmitter<Task>();

  get list(): Task[] {
    return this.tasks.getByStatus(this.status);
  }

onEditId(id: string): void {
  const task = this.tasks.tasks.find(t => t.id === id);
  if (!task) return;
  this.editTask.emit({ ...task }); 
}


}
