"use client";

import { DashboardLayout } from "@repo/design/components/dashboard/layout";
import { signOutToLogin } from "@repo/auth/react";

export default function Layout({ children }) {
  return <DashboardLayout signOut={signOutToLogin}>{children}</DashboardLayout>;
}
