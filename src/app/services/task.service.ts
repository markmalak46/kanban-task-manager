import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Task, Status } from '../models/task.model';

const STORAGE_KEY = 'KANBAN_TASKS_V1';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private subject = new BehaviorSubject<Task[]>(this.load());

  get tasks(): Task[] {
    return this.subject.value;
  }

getByStatus(status: Status): Task[] {
  const result: Task[] = [];
  for (let task of this.tasks) {
    if (task.status === status) {
      result.push(task);
    }
  }

  result.sort((a, b) => a.order - b.order);
  return result;
}

  add(data: { title: string; description?: string; priority: 'low' | 'medium' | 'high'; dueDate?: string }): void {
    const now = new Date().toISOString();

    const newTask: Task = {
      id: crypto.randomUUID(),
      title: data.title.trim(),
      description: data.description?.trim() || undefined,
      status: 'todo',
      priority: data.priority,
      dueDate: data.dueDate || undefined,
      createdAt: now,
      updatedAt: now,
      order: this.nextOrder('todo'),
    };

    this.save([...this.tasks, newTask]);
  }

update(
  id: string,
  patch: Partial<Pick<Task, 'title' | 'description' | 'priority' | 'dueDate'>>
): void {
  const now = new Date().toISOString();

  const updatedTasks: Task[] = [];

  for (const task of this.tasks) {
    if (task.id !== id) {
      updatedTasks.push(task);
      continue;
    }

    updatedTasks.push({
      ...task,
      title: patch.title ? patch.title.trim() : task.title,
      description: patch.description ? patch.description.trim() : task.description,
      priority: patch.priority || task.priority,
      dueDate: patch.dueDate || task.dueDate,
      updatedAt: now,
    });
  }

  this.save(updatedTasks);
}


remove(id: string): void {
  for (let i = 0; i < this.tasks.length; i++) {
    if (this.tasks[i].id === id) {
      this.tasks.splice(i, 1);
      break;
    }
  }

  this.save([...this.tasks]);
}


move(id: string, toStatus: Status, toIndex: number): void {
  const all = this.tasks; 

  let task: Task | undefined;
  for (const t of all) {
    if (t.id === id) {
      task = t;
      break;
    }
  }
  if (!task) return;

  const fromStatus = task.status;
  const fromList: Task[] = [];
  const toList: Task[] = [];
  const others: Task[] = [];

  for (const t of all) {
    if (t.id === id) continue;

    if (t.status === fromStatus) {
      fromList.push(t);
    } else if (t.status === toStatus) {
      toList.push(t);
    } else {
      others.push(t);
    }
  }

  fromList.sort((a, b) => a.order - b.order);
  toList.sort((a, b) => a.order - b.order);

  let index = toIndex;
  if (index < 0)
    index = 0;
  if (index > toList.length) 
    index = toList.length;

  const movedTask: Task = { ...task, status: toStatus };
  toList.splice(index, 0, movedTask);

  const now = new Date().toISOString();

  const result: Task[] = [];

  for (const t of others) {
    result.push(t);
  }

  for (let i = 0; i < fromList.length; i++) {
    const t = fromList[i];
    result.push({ ...t, order: i });
  }

  for (let i = 0; i < toList.length; i++) {
    const t = toList[i];

    if (t.id === id) {
      result.push({ ...t, order: i, updatedAt: now });
    } else {
      result.push({ ...t, order: i });
    }
  }

  this.save(result);
}


private nextOrder(status: Status): number {
  let maxOrder = -1;

  for (const task of this.tasks) {
    if (task.status === status && task.order > maxOrder) {
      maxOrder = task.order;
    }
  }

  return maxOrder + 1;
}

private load(): Task[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [];
  }

  const parsed = JSON.parse(raw);

  if (Array.isArray(parsed)) {
    return parsed as Task[];
  }

  return [];
}

private save(tasks: Task[]): void {
  this.subject.next(tasks);

  const json = JSON.stringify(tasks);
  localStorage.setItem(STORAGE_KEY, json);
}


}
