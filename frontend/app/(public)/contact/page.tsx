import { ContactForm } from "@/components/public/contact-form";
import { Card, CardContent } from "@/components/ui/card";

export default function ContactPage() {
  return (
    <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
      <div>
        <p className="text-sm font-semibold text-primary">Contact</p>
        <h1 className="mt-3 text-4xl font-bold text-secondary dark:text-white">Talk to SafeHer.</h1>
        <p className="mt-4 text-muted-foreground">
          Send a message for product, deployment, or safety operations questions.
        </p>
        <div className="mt-8 rounded-lg border bg-card p-5 text-sm text-muted-foreground">
          The current backend does not expose a public contact endpoint yet, so this form validates input and displays a local confirmation.
        </div>
      </div>
      <Card>
        <CardContent className="p-6">
          <ContactForm />
        </CardContent>
      </Card>
    </section>
  );
}
