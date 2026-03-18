import api from "./api";
import type { PublicMatch, PublicOverview } from "../types/public";

export async function fetchPublicOverview() {
  const response = await api.get<{ success: boolean; data: PublicOverview }>("/public/overview");
  return response.data.data;
}

export async function fetchPublicMatches(status?: string) {
  const response = await api.get<{ success: boolean; data: { matches: PublicMatch[] } }>("/public/matches", {
    params: status ? { status } : undefined,
  });

  return response.data.data;
}
