"use server"

import { applicationsTable, referencesTable, type Application, type Reference, type ApplicationStatus, type VerificationStatus } from "@/lib/db";

export type { Application, Reference, ApplicationStatus, VerificationStatus };

export async function submitApplication(data: any) {
  const appUrl = process.env.APP_URL || "http://localhost:3000";
  const response = await fetch(`${appUrl}/api/applications`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error("Failed to submit application");
  }

  return response.json();
}

export async function getApplications() {
  const appUrl = process.env.APP_URL || "http://localhost:3000";
  const response = await fetch(`${appUrl}/api/applications`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch applications");
  }

  const data = await response.json();
  return data.applications;
}

export async function approveApplication(applicationId: string) {
  const appUrl = process.env.APP_URL || "http://localhost:3000";
  const response = await fetch(`${appUrl}/api/applications/${applicationId}/approve`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const data = await response.json();
  
  if (!response.ok) {
    return { success: false, message: data.message || "Failed to approve application" };
  }

  return data;
}
