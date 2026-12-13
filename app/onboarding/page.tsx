"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { createOrgAction } from "./actions";

/**
 * Organization onboarding page (P1-T11).
 * Users are redirected here after registration if they don't have an active org.
 * Allows creating a new society or (eventually) accepting an invite.
 */
export default function OnboardingPage() {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const slug = formData.get("slug") as string;

    try {
      const result = await createOrgAction({ name, slug });
      if (!result.ok) {
        setError(result.error.message);
        setLoading(false);
      } else {
        router.push(`/${result.data.slug}/overview`);
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 bg-card p-8 shadow-sm rounded-lg border">
        <div>
          <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-foreground">
            Welcome to Society OS
          </h2>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            Create a workspace for your student society to get started.
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <div className="space-y-4 rounded-md shadow-sm">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-foreground">
                Society Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Software Engineering Society"
              />
            </div>

            <div>
              <label htmlFor="slug" className="block text-sm font-medium text-foreground">
                Workspace URL
              </label>
              <div className="mt-1 flex rounded-md shadow-sm">
                <span className="inline-flex items-center rounded-l-md border border-r-0 border-input bg-muted px-3 text-sm text-muted-foreground">
                  societyos.app/
                </span>
                <input
                  id="slug"
                  name="slug"
                  type="text"
                  required
                  className="block w-full min-w-0 flex-1 rounded-none rounded-r-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="ses-uol"
                />
              </div>
              <p className="mt-1 text-[10px] text-muted-foreground">
                Lowercase letters, numbers, and dashes only.
              </p>
            </div>
          </div>

          <div>
            <Button
              type="submit"
              className="w-full"
              disabled={loading}
            >
              {loading ? "Creating workspace..." : "Create Workspace"}
            </Button>
          </div>
        </form>

        <div className="mt-4 border-t pt-4">
          <p className="text-center text-xs text-muted-foreground">
            Have an invitation? Check your email for a join link.
          </p>
        </div>
      </div>
    </div>
  );
}
