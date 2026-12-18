"use client";

import { CircleUser, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut as nextAuthSignOut } from "next-auth/react";

import { Button } from "@repo/design/shadcn/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@repo/design/shadcn/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@repo/design/shadcn/sheet";
import { useConfig } from "../providers/config-provider";
import { cn } from "@repo/design/lib/utils";
import Image from "next/image";
import { RagRabbitSearch } from "./ragrabbit-search";

export function DashboardHeader({ signOut }: { signOut?: () => void | Promise<void> }) {
  const router = useRouter();
  const pathname = usePathname();
  const { sidebarMenu } = useConfig();
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";

  function handleSignOut() {
    const signOutAction = signOut ?? (() => nextAuthSignOut({ redirectTo: "/login" }));
    void signOutAction();
  }

  return (
    <header className="sticky z-50 top-0 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
      <div className="flex items-center gap-2">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="lg:hidden">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Open menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72">
            <SheetHeader>
              <SheetTitle>RagRabbit</SheetTitle>
            </SheetHeader>
            <nav className="mt-6 flex flex-col gap-4">
              {sidebarMenu?.map((group) => (
                <div key={group.groupLabel || group.menus[0]?.href} className="flex flex-col gap-1">
                  {group.groupLabel ? (
                    <p className="px-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      {group.groupLabel}
                    </p>
                  ) : null}
                  {group.menus.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "rounded-md px-2 py-2 text-sm hover:bg-muted",
                        pathname?.startsWith(item.href) && "bg-muted font-medium"
                      )}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
        <Link href="/" className="flex items-center gap-1">
          <Image
            src="/logo.svg"
            alt="RagRabbit"
            width={32}
            height={32}
            className="inline-block h-8 w-8 align-text-bottom"
          />
          <h1 className="hidden text-2xl font-bold text-accent-foreground sm:block">RagRabbit</h1>
        </Link>
      </div>
      <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
        <RagRabbitSearch />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="icon" className="rounded-full">
              <CircleUser className="h-5 w-5" />
              <span className="sr-only">Toggle user menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{isAuthenticated ? "My Account" : "Account"}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {status === "loading" ? (
              <DropdownMenuItem disabled>Checking session…</DropdownMenuItem>
            ) : isAuthenticated ? (
              <>
                <DropdownMenuItem onClick={() => router.push("/dashboard/user/profile")}>Settings</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut}>Logout</DropdownMenuItem>
              </>
            ) : (
              <DropdownMenuItem asChild>
                <Link href="/login">Sign in</Link>
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
