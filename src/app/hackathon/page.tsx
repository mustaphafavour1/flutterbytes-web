import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HackathonContent from "./HackathonContent";

// Re-render regularly so the server-rendered state (open → closed → ended)
// stays in step with the deadline; the client also re-checks live.
export const revalidate = 60;

export const metadata = {
  title: "FlutterBytes × Serverpod Hackathon 2026",
  description:
    "The FlutterBytes × Serverpod Hackathon 2026: a one-week solo hackathon, built on Serverpod and shipped to Serverpod Cloud. Meet the winners: MediLink, Pathfinder and Quiz Night.",
};

export default function HackathonPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen">
        <HackathonContent serverNow={Date.now()} />
      </main>
      <Footer />
    </>
  );
}
