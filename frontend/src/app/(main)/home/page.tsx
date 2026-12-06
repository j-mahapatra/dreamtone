import { checkAuth } from "@/actions/auth";
import { getPresignedUrl } from "@/actions/aws";
import SongCard from "@/components/home/song-card";
import { TrackLibrary } from "@/components/home/track-library";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { AudioLines, LoaderCircle, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import studioVinyl from "../../../../public/images/studio-vinyl.webp";
import styles from "./home.module.css";

async function loadTracks() {
  const session = await checkAuth();
  const songs = await db.song.findMany({
    where: { published: true },
    select: {
      id: true,
      title: true,
      prompt: true,
      listenCount: true,
      thumbnailS3Key: true,
      User: { select: { name: true } },
      _count: { select: { likes: true } },
      categories: { select: { id: true, name: true } },
      likes: {
        where: { userId: session.user.id },
        select: { songId: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return Promise.all(
    songs.map(async ({ thumbnailS3Key, User, _count, likes, ...track }) => ({
      ...track,
      creatorName: User.name,
      likesCount: _count.likes,
      isLiked: likes.length > 0,
      thumbnailUrl: thumbnailS3Key
        ? await getPresignedUrl(thumbnailS3Key)
        : null,
    })),
  );
}

type TrackRequest = ReturnType<typeof loadTracks>;

async function FeaturedTrack({ tracks }: { tracks: TrackRequest }) {
  const results = await tracks;
  if (results.length < 2) return null;

  const featured = results.reduce((current, track) =>
    track.listenCount > current.listenCount ? track : current,
  );

  return (
    <aside className={styles.featured} aria-labelledby="featured-title">
      <h2 id="featured-title">
        {featured.listenCount > 0 ? "Popular track" : "Featured track"}
      </h2>
      <SongCard track={featured} />
    </aside>
  );
}

async function Library({ tracks }: { tracks: TrackRequest }) {
  const results = await tracks;
  return results.length > 0 ? (
    <TrackLibrary tracks={results} />
  ) : (
    <section className={styles.empty} aria-labelledby="empty-library">
      <AudioLines size={26} aria-hidden="true" />
      <div>
        <h2 id="empty-library">No published tracks yet</h2>
        <p>Create a song and publish it to share it here.</p>
      </div>
    </section>
  );
}

export default function HomePage() {
  const tracks = loadTracks();

  return (
    <div className={styles.page}>
      <header className={styles.intro}>
        <div className={styles.introArt}>
          <Image
            src={studioVinyl}
            alt=""
            fill
            sizes="(max-width: 650px) 100vw, 640px"
          />
        </div>
        <div className={styles.introCopy}>
          <h1>Discover music</h1>
          <p>Play tracks published by the Dreamtone community.</p>
          <Button asChild className={styles.create}>
            <Link href="/create">
              <Plus aria-hidden="true" />
              Create a song
            </Link>
          </Button>
        </div>
        <Suspense fallback={null}>
          <FeaturedTrack tracks={tracks} />
        </Suspense>
      </header>
      <Suspense
        fallback={
          <div
            className="text-muted-foreground mt-4 flex items-center gap-2 text-sm"
            role="status"
          >
            <LoaderCircle
              className="size-4 motion-safe:animate-spin"
              aria-hidden="true"
            />
            Loading tracks…
          </div>
        }
      >
        <Library tracks={tracks} />
      </Suspense>
    </div>
  );
}
