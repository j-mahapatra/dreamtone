import { LoaderCircle } from "lucide-react";

export default function Loading() {
  return (
    <div
      className="text-muted-foreground flex items-center gap-2 px-5 py-4 text-sm"
      role="status"
    >
      <LoaderCircle
        className="size-4 motion-safe:animate-spin"
        aria-hidden="true"
      />
      Loading page…
    </div>
  );
}
