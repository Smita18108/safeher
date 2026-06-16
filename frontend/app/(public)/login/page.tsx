"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/providers/auth-provider";
import { useToast } from "@/providers/toast-provider";
import { getErrorMessage } from "@/lib/utils";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const { login } = useAuth();
  const { toast } = useToast();
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { email: "", password: "" } });

  return (
    <section className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md items-center px-4 py-12">
      <Card className="w-full shadow-soft">
        <CardHeader>
          <ShieldCheck className="h-9 w-9 text-primary" />
          <CardTitle className="text-2xl">Welcome back</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            className="grid gap-4"
            onSubmit={form.handleSubmit(async (values) => {
              try {
                const user = await login(values);
                toast({ title: "Logged in", description: `Welcome, ${user.name}` });
                router.push(user.role === "admin" ? "/admin/analytics" : params.get("next") ?? "/dashboard");
              } catch (error) {
                toast({ title: "Login failed", description: getErrorMessage(error), variant: "error" });
              }
            })}
          >
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...form.register("email")} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" {...form.register("password")} />
            </div>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Signing in..." : "Login"}
            </Button>
          </form>
          <div className="mt-5 flex justify-between text-sm">
            <Link className="text-primary" href="/forgot-password">
              Forgot password?
            </Link>
            <Link className="text-primary" href="/register">
              Create account
            </Link>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
