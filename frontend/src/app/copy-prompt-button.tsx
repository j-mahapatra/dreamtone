"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";
import styles from "./landing.module.css";

export function CopyPromptButton({
  title,
  prompt,
}: {
  title: string;
  prompt: string;
}) {
  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      toast.success("Prompt copied");
    } catch {
      toast.error(
        "Couldn’t access the clipboard. Select the prompt to copy it.",
      );
    }
  }

  return (
    <button
      className={styles.copyPrompt}
      type="button"
      aria-label={"Copy prompt for " + title}
      onClick={copyPrompt}
    >
      <Copy size={15} aria-hidden="true" />
      Copy prompt
    </button>
  );
}
