import { Footer } from "@/components/public/footer";
import { PublicNav } from "@/components/public/public-nav";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PublicNav />
      <main>{children}</main>
      <Footer />
    </>
  );
}
