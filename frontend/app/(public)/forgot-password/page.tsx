"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authService } from "@/services/auth.service";
import { useToast } from "@/providers/toast-provider";
import { getErrorMessage } from "@/lib/utils";

const schema = z.object({ email: z.string().email() });

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { email: "" } });

  return (
    <section className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md items-center px-4 py-12">
      <Card className="w-full shadow-soft">
        <CardHeader>
          <CardTitle className="text-2xl">Reset password</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            className="grid gap-4"
            onSubmit={form.handleSubmit(async ({ email }) => {
              try {
                await authService.forgotPassword(email);
                toast({ title: "Check your email", description: "If the account exists, a reset link has been sent." });
              } catch (error) {
                toast({ title: "Request failed", description: getErrorMessage(error), variant: "error" });
              }
            })}
          >
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...form.register("email")} />
            </div>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              Send Reset Link
            </Button>
          </form>
        </CardContent>
      </Card>
    </section>
  );
}
