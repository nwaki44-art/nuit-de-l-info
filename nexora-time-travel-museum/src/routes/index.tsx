import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { NexoraEntrance, NexoraLoading } from "@/nexora/Entrance";

const NexoraApp = lazy(() => import("@/nexora/App"));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NEXORA — The Future Is Not What You Expect | Digital Museum" },
      {
        name: "description",
        content:
          "NEXORA — An interactive 3D digital museum, scientific Time Machine, Mystery Rooms, AI guide, and Nuit de l'Info 2026 challenge platform by NOVARA.",
      },
      { property: "og:title", content: "NEXORA — The Future Is Not What You Expect" },
      {
        property: "og:description",
        content:
          "Explore living 3D scientific chambers, chronological archives, digital anomalies, and Nuit de l'Info 2026 engineering challenges.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <ClientOnly fallback={<NexoraLoading />}>
      <Suspense fallback={<NexoraLoading />}>
        <NexoraApp />
        <NexoraEntrance />
      </Suspense>
    </ClientOnly>
  );
}
