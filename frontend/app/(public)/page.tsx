"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Activity, BellRing, MapPin, Mic, RadioTower, ShieldAlert, ShieldCheck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ContactForm } from "@/components/public/contact-form";

const fade = {
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.55 }
};

const features = [
  { icon: ShieldAlert, title: "Instant SOS", text: "Trigger an emergency session with one action and notify responders in real time." },
  { icon: MapPin, title: "Live Location", text: "Store GPS history and track active incidents with Google Maps-ready coordinates." },
  { icon: Mic, title: "Voice SOS", text: "Designed for hands-free activation using configured safety phrases." },
  { icon: RadioTower, title: "Real-Time Monitoring", text: "Socket.IO updates keep dashboards synchronized as incidents unfold." }
];

export default function LandingPage() {
  return (
    <div className="bg-background">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(230,57,70,0.12),rgba(29,53,87,0.12))]" />
        <div className="relative mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
          <motion.div {...fade}>
            <p className="mb-4 inline-flex rounded-full border bg-white/70 px-3 py-1 text-sm font-semibold text-secondary dark:bg-white/10">
              Personal safety, built for urgency
            </p>
            <h1 className="max-w-3xl text-5xl font-bold leading-tight text-secondary dark:text-white sm:text-6xl">
              SafeHer
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
              Activate SOS alerts, share live location, notify trusted contacts, and help administrators monitor emergency incidents in real time.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/register">Create Account</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/login">Open Dashboard</Link>
              </Button>
            </div>
          </motion.div>
          <motion.div {...fade} className="rounded-lg border bg-card p-4 shadow-soft">
            <div className="rounded-lg bg-secondary p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-white/70">Active safety status</p>
                  <p className="mt-1 text-2xl font-bold">Protected</p>
                </div>
                <ShieldCheck className="h-10 w-10 text-primary" />
              </div>
              <div className="mt-8 grid gap-3">
                {["SOS armed", "GPS ready", "Contacts synced", "Admin feed live"].map((item) => (
                  <div key={item} className="flex items-center justify-between rounded-md bg-white/10 p-3">
                    <span>{item}</span>
                    <span className="h-2 w-2 rounded-full bg-primary" />
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <motion.div {...fade} className="max-w-2xl">
          <h2 className="text-3xl font-bold">Features</h2>
          <p className="mt-3 text-muted-foreground">A production-focused safety stack connected to real backend APIs.</p>
        </motion.div>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <Card key={feature.title}>
              <CardHeader>
                <feature.icon className="h-7 w-7 text-primary" />
                <CardTitle>{feature.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">{feature.text}</CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="bg-muted/40 py-20">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
          {[
            ["1", "Activate", "Tap SOS or use a configured voice trigger."],
            ["2", "Track", "GPS coordinates are stored as location history."],
            ["3", "Respond", "Admins and contacts receive real-time alerts."]
          ].map(([step, title, text]) => (
            <motion.div key={step} {...fade} className="rounded-lg border bg-card p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-white">{step}</span>
              <h3 className="mt-5 text-xl font-bold">{title}</h3>
              <p className="mt-2 text-muted-foreground">{text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
        <motion.div {...fade}>
          <h2 className="text-3xl font-bold">SOS Workflow</h2>
          <p className="mt-3 text-muted-foreground">
            SafeHer creates an emergency session, opens an alert, stores the first GPS point, emits socket events, and sends email notifications.
          </p>
          <div className="mt-6 grid gap-3">
            {["Emergency session", "Alert record", "Location event", "Admin broadcast", "Emergency emails"].map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-md border bg-card p-3">
                <Activity className="h-5 w-5 text-primary" />
                <span className="font-medium">{item}</span>
              </div>
            ))}
          </div>
        </motion.div>
        <motion.div {...fade} className="rounded-lg bg-secondary p-8 text-white">
          <Mic className="h-10 w-10 text-primary" />
          <h2 className="mt-5 text-3xl font-bold">Voice SOS</h2>
          <p className="mt-3 text-white/75">
            Add phrases like "help me" or "safeher alert" and use them as voice trigger metadata when activating SOS.
          </p>
        </motion.div>
      </section>

      <section className="bg-card py-20">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
          {[
            ["24/7", "Real-time monitoring readiness"],
            ["< 1s", "Socket event fan-out after activation"],
            ["100%", "API-driven dashboard data"]
          ].map(([value, label]) => (
            <div key={label} className="rounded-lg border p-6 text-center">
              <p className="text-4xl font-bold text-primary">{value}</p>
              <p className="mt-2 text-sm text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-20 sm:px-6 lg:grid-cols-3 lg:px-8">
        {["The dashboard feels calm in a crisis.", "Live updates make response coordination easier.", "Voice SOS is the feature families ask for first."].map(
          (quote, index) => (
            <Card key={quote}>
              <CardContent className="p-6">
                <p className="text-muted-foreground">"{quote}"</p>
                <p className="mt-4 font-semibold">Safety partner {index + 1}</p>
              </CardContent>
            </Card>
          )
        )}
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 pb-20 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div>
          <h2 className="text-3xl font-bold">Contact SafeHer</h2>
          <p className="mt-3 text-muted-foreground">Questions about deployment, safety flows, or incident response?</p>
          <div className="mt-6 flex items-center gap-3 text-sm text-muted-foreground">
            <Users className="h-5 w-5 text-primary" />
            Built for users, trusted contacts, and administrators.
          </div>
        </div>
        <Card>
          <CardContent className="p-6">
            <ContactForm />
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
