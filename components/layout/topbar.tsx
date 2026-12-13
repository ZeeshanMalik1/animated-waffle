"use client";

import * as React from "react";
import { Search, Bell, ChevronDown, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Topbar() {
  const [orgOpen, setOrgOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b bg-background/95 px-4 backdrop-blur">
      <div className="flex items-center gap-4">
        {/* Org switcher */}
        <div className="relative">
          <button
            onClick={() => setOrgOpen(!orgOpen)}
            className="flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-accent"
          >
            <Building2 className="h-4 w-4 text-primary" />
            <span>Sample Society</span>
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </button>
          {orgOpen && (
            <div className="absolute left-0 mt-2 w-56 rounded-md border bg-card p-1 shadow-lg">
              <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                Organizations
              </div>
              <div className="flex items-center gap-2 rounded-sm bg-accent px-2 py-1.5 text-sm font-medium">
                <Building2 className="h-4 w-4" />
                <span className="flex-1 truncate">Sample Society</span>
                <span className="text-xs text-primary font-bold">Active</span>
              </div>
              <div className="my-1 border-t" />
              <button className="w-full text-left px-2 py-1.5 text-sm text-primary hover:bg-accent rounded-sm">
                + Create Organization
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Global search command palette trigger */}
      <div className="flex-1 max-w-md mx-4">
        <button className="flex w-full items-center gap-2 rounded-md border bg-muted/40 px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted/80">
          <Search className="h-4 w-4" />
          <span className="flex-1 text-left">Search docs, tasks, channels...</span>
          <kbd className="rounded border bg-background px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="relative h-9 w-9">
          <Bell className="h-4 w-4" />
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-primary" />
        </Button>
      </div>
    </header>
  );
}
