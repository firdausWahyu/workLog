import type { users } from "@/types";

const BASE_URL = "https://reqres.in/api/users";

export async function getUsers(year: number): Promise<users[]> {
  const response = await fetch(`${BASE_URL}`);

  if (!response.ok) {
    return Promise.reject(
      new Error(`Gagal memuat (${response.status})`),
    );
  }

  const data: users[] = await response.json();

  return data;
}