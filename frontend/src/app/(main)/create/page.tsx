import { SongListFetcher } from "@/components/create-song/song-list-fetcher";
import { SongPanel } from "@/components/create-song/song-panel";
import styles from "@/components/create-song/studio.module.css";
import { LibraryBig, LoaderCircle } from "lucide-react";
import Image from "next/image";
import { Suspense } from "react";
import mixer from "../../../../public/images/studio-mixer.webp";

export default function CreatePage() {
  return (
    <div className={styles.page}>
      <header className={styles.banner}>
        <div className={styles.bannerImage}>
          <Image
            src={mixer}
            alt=""
            fill
            sizes="(max-width: 950px) 100vw, 760px"
          />
        </div>
        <div>
          <h1>Create music</h1>
          <p>Describe the sound you want, or start with lyrics.</p>
        </div>
      </header>

      <div className={styles.workbench}>
        <SongPanel />

        <section className={styles.panel} aria-labelledby="my-tracks-title">
          <header className={styles.panelHeader}>
            <span className={styles.panelIcon}>
              <LibraryBig size={19} aria-hidden="true" />
            </span>
            <h2 id="my-tracks-title">My tracks</h2>
          </header>
          <Suspense
            fallback={
              <div className={styles.listLoading} role="status">
                <LoaderCircle
                  className="size-4 motion-safe:animate-spin"
                  aria-hidden="true"
                />
                Loading tracks…
              </div>
            }
          >
            <SongListFetcher />
          </Suspense>
        </section>
      </div>
    </div>
  );
}
