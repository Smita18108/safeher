"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/providers/toast-provider";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  message: z.string().min(10)
});

export function ContactForm() {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", message: "" }
  });

  return (
    <form
      className="grid gap-4"
      onSubmit={form.handleSubmit(() => {
        toast({
          title: "Message ready",
          description: "The backend contact endpoint is not available yet, so no message was sent."
        });
        form.reset();
      })}
    >
      <div className="grid gap-2">
        <Label htmlFor="contact-name">Name</Label>
        <Input id="contact-name" {...form.register("name")} placeholder="Your name" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="contact-email">Email</Label>
        <Input id="contact-email" type="email" {...form.register("email")} placeholder="you@example.com" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="contact-message">Message</Label>
        <Textarea id="contact-message" {...form.register("message")} placeholder="How can SafeHer help?" />
      </div>
      <Button type="submit">Send Message</Button>
    </form>
  );
}
