"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";

export async function loginAction(formData: FormData) {
  try {
    await signIn("credentials", {
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      redirectTo: "/dasbor",
    });
  } catch (error) {
    if (error instanceof AuthError) return { error: "The email or password is incorrect." };
    throw error;
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: "/masuk" });
}
