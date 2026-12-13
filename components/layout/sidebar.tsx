"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  MessageSquare,
  FileText,
  Calendar,
  CheckSquare,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight,
  Plus,
  Inbox,
  Activity,
  FolderOpen
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface SidebarItemProps {
  href: string;
  icon: React.ElementType;
  label: string;
  collapsed?: boolean;
  active?: boolean;
  count?: number;
}

function SidebarItem({
  href,
  icon: Icon,
  label,
  collapsed,
  active,
  count
}: SidebarItemProps) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground",
        active ? "bg-accent text-accent-foreground" : "text-muted-foreground",
        collapsed && "justify-center px-2"
      )}
      title={collapsed ? label : undefined}
    >
      <Icon className={cn("h-4 w-4", active ? "text-primary" : "")} />
      {!collapsed && <span className="flex-1 truncate">{label}</span>}
      {!collapsed && count !== undefined && count > 0 && (
        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
          {count}
        </span>
      )}
    </Link>
  );
}

export function Sidebar({ className }: { className?: string }) {
  const [collapsed, setCollapsed] = React.useState(false);
  const pathname = usePathname();

  const sections = [
    {
      title: "Workspace",
      items: [
        { href: "/overview", icon: LayoutDashboard, label: "Overview" },
        { href: "/inbox", icon: Inbox, label: "Inbox", count: 2 },
        { href: "/activity", icon: Activity, label: "Activity" },
      ],
    },
    {
      title: "Communication",
      items: [
        { href: "/channels", icon: MessageSquare, label: "Channels" },
        { href: "/messages", icon: MessageSquare, label: "Direct Messages" },
      ],
    },
    {
      title: "Work",
      items: [
        { href: "/projects", icon: FolderOpen, label: "Projects" },
        { href: "/tasks/my", icon: CheckSquare, label: "My Tasks" },
        { href: "/tasks", icon: CheckSquare, label: "All Tasks" },
      ],
    },
    {
      title: "Knowledge",
      items: [
        { href: "/docs", icon: FileText, label: "Documents" },
        { href: "/kb", icon: FileText, label: "Knowledge Base" },
      ],
    },
    {
      title: "Schedule",
      items: [
        { href: "/calendar", icon: Calendar, label: "Calendar" },
        { href: "/meetings", icon: Calendar, label: "Meetings" },
      ],
    },
    {
      title: "Administration",
      items: [
        { href: "/members", icon: Users, label: "Members" },
        { href: "/teams", icon: Users, label: "Teams" },
        { href: "/settings", icon: Settings, label: "Settings" },
      ],
    },
  ];

  return (
    <aside
      className={cn(
        "group relative flex flex-col border-r bg-card transition-all duration-300",
        collapsed ? "w-16" : "w-64",
        className
      )}
    >
      <div className="flex h-14 items-center justify-between px-4 border-b">
        {!collapsed && <span className="font-bold text-primary">Society OS</span>}
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 ml-auto"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-hidden p-2">
        <div className="space-y-4">
          {sections.map((section) => (
            <div key={section.title} className="space-y-1">
              {!collapsed && (
                <h4 className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70">
                  {section.title}
                </h4>
              )}
              {section.items.map((item) => (
                <SidebarItem
                  key={item.href}
                  {...item}
                  collapsed={collapsed}
                  active={pathname?.startsWith(item.href)}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="border-t p-2">
        <div className={cn("flex items-center gap-3 p-2", collapsed && "justify-center")}>
          <div className="h-8 w-8 rounded-full bg-accent flex items-center justify-center font-bold text-xs">
            JD
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-medium truncate">John Doe</span>
              <span className="text-[10px] text-muted-foreground truncate">john@example.com</span>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
