import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import LibrarySection from "@/components/LibrarySection";
import HowItWorks from "@/components/HowItWorks";
import Footer from "@/components/Footer";
import AppShell from "@/components/AppShell";
import BookCatalog from "@/components/BookCatalog";
import { BOOKS } from "@/lib/books";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const user = data?.user;

  if (user) {
    return (
      <AppShell user={user}>
        <BookCatalog
          books={BOOKS}
          title="Library"
          subtitle="Every book here has a voice. Search the shelves or pick one to start a conversation."
        />
      </AppShell>
    );
  }

  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <LibrarySection />
        <HowItWorks />
      </main>
      <Footer />
    </>
  );
}
