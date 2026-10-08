import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-6 px-6 py-24">
      <h1 className="text-5xl font-bold text-loom-700">J-Ease</h1>
      <p className="max-w-xl text-lg text-muted">
        Find someone in Coimbatore who can teach, fix or build the thing you need.
      </p>
      <div className="flex gap-3">
        <Button>Find help</Button>
        <Button variant="secondary">Offer a skill</Button>
      </div>
      <div className="flex gap-2">
        <Badge tone="leaf">Quiz-verified</Badge>
        <Badge tone="turmeric">Endorsed ×3</Badge>
        <Badge>Self-declared</Badge>
      </div>
    </main>
  );
}
