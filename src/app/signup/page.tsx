"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { signUp, type AuthState } from "@/app/actions/auth";

const initial: AuthState = {};

export default function SignupPage() {
  const [role, setRole] = useState<"parent" | "school_admin">("parent");
  const [state, action, pending] = useActionState(signUp, initial);

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-bold text-slate-900">Create account</h1>
      <p className="mt-2 text-sm text-slate-600">
        Already registered?{" "}
        <Link href="/login" className="font-medium text-teal-700 hover:underline">
          Log in
        </Link>
      </p>

      <form action={action} className="mt-8 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700">I am a</label>
          <div className="mt-2 flex gap-3">
            <label className="flex flex-1 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm">
              <input
                type="radio"
                name="role"
                value="parent"
                checked={role === "parent"}
                onChange={() => setRole("parent")}
              />
              Parent
            </label>
            <label className="flex flex-1 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm">
              <input
                type="radio"
                name="role"
                value="school_admin"
                checked={role === "school_admin"}
                onChange={() => setRole("school_admin")}
              />
              School admin
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Full name</label>
          <input name="fullName" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>

        {role === "school_admin" && (
          <div>
            <label className="block text-sm font-medium text-slate-700">School name</label>
            <input
              name="schoolName"
              required
              placeholder="e.g. Delhi Public School, Sector 45"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700">Email</label>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Password</label>
          <input
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <p className="mt-1 text-xs text-slate-500">At least 6 characters</p>
        </div>

        {state.error && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800">{state.error}</p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
        >
          {pending ? "Creating…" : "Sign up"}
        </button>
      </form>
    </div>
  );
}
