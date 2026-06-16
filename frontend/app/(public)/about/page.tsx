import { Card, CardContent } from "@/components/ui/card";
import { ShieldCheck, Target, Users } from "lucide-react";

export default function AboutPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold text-primary">About SafeHer</p>
        <h1 className="mt-3 text-4xl font-bold text-secondary dark:text-white">A safety platform designed for real emergencies.</h1>
        <p className="mt-5 text-lg text-muted-foreground">
          SafeHer connects people, trusted contacts, live location history, SOS sessions, and administrator monitoring into one focused safety system.
        </p>
      </div>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {[
          { icon: ShieldCheck, title: "Protection", text: "SOS flows prioritize clear activation and fast response." },
          { icon: Target, title: "Precision", text: "GPS events and incident status updates are stored through backend APIs." },
          { icon: Users, title: "Coordination", text: "Admins and contacts receive updates through sockets and emergency emails." }
        ].map((item) => (
          <Card key={item.title}>
            <CardContent className="p-6">
              <item.icon className="h-8 w-8 text-primary" />
              <h2 className="mt-5 text-xl font-bold">{item.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{item.text}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
