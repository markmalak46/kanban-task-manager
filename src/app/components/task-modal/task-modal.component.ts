import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Task, Priority } from '../../models/task.model';

@Component({
  selector: 'app-task-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './task-modal.component.html',
  styleUrls: ['./task-modal.component.css'],
})
export class TaskModalComponent {
  @Input() open = false;
  @Input() mode: 'create' | 'edit' = 'create';
  @Input() task?: Task;

  @Output() close = new EventEmitter<void>();
  @Output() submitForm = new EventEmitter<any>();

  form: any;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      priority: ['medium' as Priority],
      dueDate: [''],
      description: [''],
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['open'] && this.open === false) {
      this.form.reset({
        title: '',
        priority: 'medium',
        dueDate: '',
        description: '',
      });
      return;
    }

    if (this.open && (changes['open'] || changes['mode'] || changes['task'])) {
      this.fillForm();
    }
  }

  private fillForm(): void {
    if (this.mode === 'edit' && this.task) {
      this.form.setValue({
        title: this.task.title || '',
        priority: this.task.priority || 'medium',
        dueDate: this.task.dueDate || '',
        description: this.task.description || '',
      });
    } else {
      this.form.reset({
        title: '',
        priority: 'medium',
        dueDate: '',
        description: '',
      });
    }
  }

  onBackdropClick(e: MouseEvent): void {
    if ((e.target as HTMLElement).classList.contains('task-backdrop')) {
      this.close.emit();
    }
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    const v = this.form.value;
    const title = (v.title || '').trim();
    if (!title) return;

    this.submitForm.emit({
      title,
      priority: (v.priority || 'medium') as Priority,
      dueDate: v.dueDate || undefined,
      description: v.description || undefined,
    });
  }
}
