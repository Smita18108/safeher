import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t bg-secondary text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr] lg:px-8">
        <div>
          <div className="flex items-center gap-2 font-bold">
            <ShieldCheck className="h-5 w-5 text-primary" />
            SafeHer
          </div>
          <p className="mt-3 max-w-md text-sm text-white/70">
            A real-time personal safety platform for SOS alerts, live monitoring, trusted contacts, and emergency response.
          </p>
        </div>
        <div>
          <p className="font-semibold">Company</p>
          <div className="mt-3 grid gap-2 text-sm text-white/70">
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
          </div>
        </div>
        <div>
          <p className="font-semibold">Access</p>
          <div className="mt-3 grid gap-2 text-sm text-white/70">
            <Link href="/login">Login</Link>
            <Link href="/register">Register</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
