"use client";

import { getPlayUrl } from "@/actions/generation";
import { publishSong, renameSong } from "@/actions/song";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { songStatuses } from "@/lib/constants";
import { usePlayerStore } from "@/stores/use-player-store";
import {
  AudioLines,
  CircleAlert,
  Clock3,
  Download,
  Ellipsis,
  Link2,
  Link2Off,
  LoaderCircle,
  Pencil,
  Play,
  RefreshCw,
  Search,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import RenameDialog from "./rename-dialog";
import styles from "./studio.module.css";

export interface Song {
  id: string;
  title: string | null;
  createdAt: Date;
  prompt: string | null;
  lyrics: string | null;
  fullSongDescription: string | null;
  lyricsDescription: string | null;
  isInstrumental: boolean;
  thumbnailUrl: string | null;
  playUrl: string | null;
  status: string | null;
  createdBy: string | null;
  published: boolean;
}

const generationStatuses = new Map<
  string,
  {
    label: string;
    message: string;
    tone: "pending" | "error";
    Icon: LucideIcon;
  }
>([
  [
    songStatuses.QUEUED,
    {
      label: "Queued",
      message: "Waiting to start",
      tone: "pending",
      Icon: Clock3,
    },
  ],
  [
    songStatuses.PROCESSING,
    {
      label: "Processing",
      message: "Refresh to check progress",
      tone: "pending",
      Icon: AudioLines,
    },
  ],
  [
    songStatuses.FAILED,
    {
      label: "Failed",
      message: "Try generating this song again",
      tone: "error",
      Icon: CircleAlert,
    },
  ],
  [
    songStatuses.NO_CREDITS,
    {
      label: "No credits",
      message: "Add credits before generating again",
      tone: "error",
      Icon: CircleAlert,
    },
  ],
]);

export function SongList({ songs }: { songs: Song[] }) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [isRefreshing, startRefresh] = useTransition();
  const [loadingSongId, setLoadingSongId] = useState<string | null>(null);
  const [songToRename, setSongToRename] = useState<Song | null>(null);
  const setSong = usePlayerStore((state) => state.setSong);

  const query = searchQuery.trim().toLowerCase();
  const visibleSongs = query
    ? songs.filter((song) =>
        [
          song.title,
          song.prompt,
          song.fullSongDescription,
          song.lyricsDescription,
        ].some((value) => value?.toLowerCase().includes(query)),
      )
    : songs;

  async function playSong(song: Song) {
    if (loadingSongId) return;
    setLoadingSongId(song.id);
    try {
      const url = await getPlayUrl(song.id);
      setSong({
        id: song.id,
        title: song.title,
        url,
        artwork: song.thumbnailUrl,
        prompt: song.prompt,
        createdByUsername: song.createdBy,
      });
    } catch {
      toast.error("Couldn’t play this track. Try again.");
    } finally {
      setLoadingSongId(null);
    }
  }

  async function downloadSong(song: Song) {
    try {
      const url = await getPlayUrl(song.id);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch {
      toast.error("Couldn’t download this track. Try again.");
    }
  }

  async function changeVisibility(song: Song) {
    try {
      await publishSong(song.id, !song.published);
    } catch {
      toast.error("Couldn’t update track visibility. Try again.");
    }
  }

  return (
    <div className={styles.libraryBody}>
      <div className={styles.libraryToolbar}>
        <div className={styles.search}>
          <Search size={16} aria-hidden="true" />
          <Input
            type="search"
            aria-label="Search your tracks"
            placeholder="Search your tracks"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </div>
        <Button
          type="button"
          variant="outline"
          className={styles.refresh}
          disabled={isRefreshing}
          onClick={() => startRefresh(() => router.refresh())}
        >
          <RefreshCw
            className={isRefreshing ? "motion-safe:animate-spin" : undefined}
            aria-hidden="true"
          />
          {isRefreshing ? "Refreshing…" : "Refresh"}
        </Button>
      </div>

      <p className={styles.trackCount} aria-live="polite">
        {visibleSongs.length} {query && "matching "}
        {visibleSongs.length === 1 ? "track" : "tracks"}
      </p>

      {visibleSongs.length > 0 ? (
        <ul className={styles.tracks} role="list">
          {visibleSongs.map((song) => {
            const title = song.title?.trim() ? song.title : "Untitled track";
            const status = generationStatuses.get(song.status ?? "");
            const details = [
              song.isInstrumental ? "Instrumental" : null,
              song.prompt ?? song.fullSongDescription ?? song.lyricsDescription,
            ]
              .filter(Boolean)
              .join(" · ");
            const isLoading = loadingSongId === song.id;

            return (
              <li className={styles.track} key={song.id}>
                {status ? (
                  <div className={styles.trackMain}>
                    <span
                      className={styles.trackArtwork}
                      data-tone={status.tone}
                    >
                      <status.Icon size={18} aria-hidden="true" />
                    </span>
                    <span className={styles.trackText}>
                      <span className={styles.trackTitle} title={title}>
                        {title}
                      </span>
                      <span className={styles.trackDetails}>
                        {status.message}
                      </span>
                    </span>
                  </div>
                ) : (
                  <button
                    className={styles.trackMain}
                    type="button"
                    onClick={() => playSong(song)}
                    aria-label={`Play ${title}`}
                    aria-busy={isLoading}
                    disabled={loadingSongId !== null}
                  >
                    <span className={styles.trackArtwork}>
                      {song.thumbnailUrl && (
                        <Image
                          src={song.thumbnailUrl}
                          width={44}
                          height={44}
                          alt=""
                          unoptimized
                        />
                      )}
                      <span className={styles.playIcon}>
                        {isLoading ? (
                          <LoaderCircle
                            className="motion-safe:animate-spin"
                            size={14}
                            aria-hidden="true"
                          />
                        ) : (
                          <Play
                            size={13}
                            fill="currentColor"
                            aria-hidden="true"
                          />
                        )}
                      </span>
                    </span>
                    <span className={styles.trackText}>
                      <span className={styles.trackTitle} title={title}>
                        {title}
                      </span>
                      {details && (
                        <span className={styles.trackDetails} title={details}>
                          {details}
                        </span>
                      )}
                    </span>
                  </button>
                )}

                <span
                  className={styles.status}
                  data-tone={
                    status?.tone ?? (song.published ? "published" : "ready")
                  }
                >
                  {status?.label ?? (song.published ? "Published" : "Ready")}
                </span>

                {!status && (
                  <DropdownMenu modal={false}>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className={styles.trackMenu}
                        aria-label={`Options for ${title}`}
                      >
                        <Ellipsis aria-hidden="true" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onSelect={() => downloadSong(song)}>
                        <Download aria-hidden="true" />
                        Download
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => setSongToRename(song)}>
                        <Pencil aria-hidden="true" />
                        Rename
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => changeVisibility(song)}>
                        {song.published ? (
                          <Link2Off aria-hidden="true" />
                        ) : (
                          <Link2 aria-hidden="true" />
                        )}
                        {song.published ? "Unpublish" : "Publish"}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <div className={styles.empty}>
          <span className={styles.panelIcon}>
            {query ? (
              <Search size={19} aria-hidden="true" />
            ) : (
              <AudioLines size={19} aria-hidden="true" />
            )}
          </span>
          <div>
            <h3>{query ? "No matching tracks" : "No tracks yet"}</h3>
            <p>
              {query
                ? "Try a different title or prompt."
                : "Your songs will appear here once you queue them."}
            </p>
          </div>
        </div>
      )}

      {songToRename && (
        <RenameDialog
          song={songToRename}
          onClose={() => setSongToRename(null)}
          onRename={renameSong}
        />
      )}
    </div>
  );
}
