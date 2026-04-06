export interface User {
  uid: string;
email?: string;
  displayName?: string;
}

export interface Assignment {
  id: string;
  title: string;
  description?: string;
  dueDate?: string; // ISO date
  status: 'pending' | 'in-progress' | 'completed';
  owner: string;
  createdAt: Date;
}

