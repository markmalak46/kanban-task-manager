import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskService } from '../../services/task.service';
import { Task, Status, Priority } from '../../models/task.model';
import { ColumnComponent } from '../column/column.component';
import { TaskModalComponent } from '../task-modal/task-modal.component';

@Component({
  selector: 'app-board',
  standalone: true,
  imports: [CommonModule, ColumnComponent, TaskModalComponent],
  templateUrl: './board.component.html',
  styleUrls: ['./board.component.css'],
})
export class BoardComponent {
  columns: { title: string; status: Status }[] = [
    { title: 'To Do', status: 'todo' },
    { title: 'In Progress', status: 'in-progress' },
    { title: 'Completed', status: 'done' },
  ];
  
  isModalOpen = false;
  modalMode: 'create' | 'edit' = 'create';
  selectedTask?: Task;

  constructor(private tasks: TaskService) {}

  createTask(): void {
    this.modalMode = 'create';
    this.selectedTask = undefined;
    this.isModalOpen = true;
  }

  EditTask(task: Task): void {
    this.modalMode = 'edit';
    this.selectedTask = task;
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  onModalSubmit(data: { title: string; priority: Priority; dueDate?: string; description?: string }): void {
    if (this.modalMode === 'create') {
      this.tasks.add(data);
    } else if (this.modalMode === 'edit' && this.selectedTask) {
      this.tasks.update(this.selectedTask.id, data);
    }
    this.closeModal();
  }
}
