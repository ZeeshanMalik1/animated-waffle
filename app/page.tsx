import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function DashboardPage() {
  return (
    <div className="flex-1 overflow-auto p-6 animate-in fade-in">
        <h1 className="text-3xl font-bold">Welcome to Society OS</h1>
        <p className="mt-2 text-muted-foreground">Your unified workspace for the student software engineering society.</p>
        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="card p-6">
                <h3 className="text-2xl font-semibold">Projects</h3>
                <p className="text-sm text-muted-foreground">Manage projects and milestones.</p>
                <div className="text-2xl font-bold my-4">0</div>
                <Button className="w-full">Create Project</Button>
            </div>
            <div className="card p-6">
                <h3 className="text-2xl font-semibold">Tasks</h3>
                <p className="text-sm text-muted-foreground">Track your tasks and progress.</p>
                <div className="text-2xl font-bold my-4">0</div>
                <Button className="w-full">Add Task</Button>
            </div>
        </div>
    </div>
  );
}
