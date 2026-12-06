"use client";

import { getPlayUrl } from "@/actions/generation";
import { updateSongLike } from "@/actions/song";
import { usePlayerStore } from "@/stores/use-player-store";
import { Headphones, Heart, LoaderCircle, Play } from "lucide-react";
import Image from "next/image";
import { useOptimistic, useState, useTransition } from "react";
import { toast } from "sonner";
import styles from "./track-library.module.css";

export type SongCardTrack = {
  id: string;
  title: string;
  prompt: string | null;
  creatorName: string | null;
  thumbnailUrl: string | null;
  categories: { id: string; name: string }[];
  isLiked: boolean;
  likesCount: number;
  listenCount: number;
};

const compactCount = new Intl.NumberFormat("en", { notation: "compact" });

export default function SongCard({ track }: { track: SongCardTrack }) {
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdatingLike, startLikeUpdate] = useTransition();
  const [like, toggleOptimisticLike] = useOptimistic(
    { isLiked: track.isLiked, likesCount: track.likesCount },
    (current) => ({
      isLiked: !current.isLiked,
      likesCount: current.likesCount + (current.isLiked ? -1 : 1),
    }),
  );
  const setSong = usePlayerStore((state) => state.setSong);
  const attribution = [
    track.creatorName ?? "Unknown artist",
    track.categories[0]?.name,
  ]
    .filter(Boolean)
    .join(" · ");

  function addOrRemoveLike() {
    startLikeUpdate(async () => {
      toggleOptimisticLike(null);
      try {
        await updateSongLike(track.id);
      } catch {
        toast.error("Couldn’t update the like. Try again.");
      }
    });
  }

  async function playTrack() {
    setIsLoading(true);
    try {
      const url = await getPlayUrl(track.id);
      setSong({
        id: track.id,
        title: track.title,
        url,
        artwork: track.thumbnailUrl,
        prompt: track.prompt,
        createdByUsername: track.creatorName,
      });
    } catch {
      toast.error("Couldn’t play this track. Try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className={styles.track}>
      <button
        className={styles.playTrack}
        type="button"
        aria-label={`Play ${track.title}`}
        aria-busy={isLoading}
        disabled={isLoading}
        onClick={playTrack}
      >
        <span className={styles.artwork}>
          {track.thumbnailUrl && (
            <Image
              src={track.thumbnailUrl}
              width={48}
              height={48}
              alt=""
              unoptimized
            />
          )}
          <span className={styles.playIcon}>
            {isLoading ? (
              <LoaderCircle
                className="motion-safe:animate-spin"
                size={15}
                aria-hidden="true"
              />
            ) : (
              <Play size={14} fill="currentColor" aria-hidden="true" />
            )}
          </span>
        </span>
        <span className={styles.metadata}>
          <span className={styles.trackTitle} title={track.title}>
            {track.title}
          </span>
          <span className={styles.attribution} title={attribution}>
            {attribution}
          </span>
        </span>
      </button>
      <div className={styles.stats}>
        <span className={styles.listens} title={`${track.listenCount} plays`}>
          <Headphones size={15} aria-hidden="true" />
          <span aria-hidden="true">
            {compactCount.format(track.listenCount)}
          </span>
          <span className="sr-only">{track.listenCount} plays</span>
        </span>
        <button
          type="button"
          className={styles.like}
          aria-label={`Like ${track.title}, ${like.likesCount} likes`}
          aria-pressed={like.isLiked}
          disabled={isUpdatingLike}
          onClick={addOrRemoveLike}
        >
          <Heart size={16} aria-hidden="true" />
          <span aria-hidden="true">{compactCount.format(like.likesCount)}</span>
        </button>
      </div>
    </div>
  );
}
