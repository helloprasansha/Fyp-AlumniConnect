"use client";

import { startTransition, useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registerCollege } from "@/server/college/register-college";
export default function RegisterCollegePage() {
  const [state, formAction, pending] = useActionState(registerCollege, {
    message: "",
  });

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-6 text-2xl font-bold">Register your college</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          startTransition(() => formAction(data));
        }}
        className="space-y-4"
      >
        <div className="space-y-2">
          <Label htmlFor="name">College name</Label>
          <Input id="name" name="name" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="emailDomain">Email domain</Label>
          <Input id="emailDomain" name="emailDomain" placeholder="college.edu.np" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="address">Address</Label>
          <Input id="address" name="address" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="contactEmail">Contact email</Label>
          <Input id="contactEmail" name="contactEmail" type="email" required />
        </div>

        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : "Register"}
        </Button>
        <p>{state.message}</p>
      </form>
    </main>
  );
}