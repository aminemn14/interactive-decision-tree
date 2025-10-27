import { Circle, Square, Triangle } from "lucide-react";

export const typeIcons = {
  Feature: Triangle,
  "User Story": Square,
  Task: Circle,
} as const;

export const statusColors: Record<string, string> = {
  "Not Started": "bg-muted text-muted-foreground",
  "In Progress": "bg-blue-500/10 text-blue-500 border-blue-500/20",
  "In Review": "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  Completed: "bg-green-500/10 text-green-500 border-green-500/20",
  Blocked: "bg-red-500/10 text-red-500 border-red-500/20",
};
