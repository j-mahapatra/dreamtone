"use client";

import { ChevronDown, ListMusic } from "lucide-react";
import { useState } from "react";
import SongCard, { type SongCardTrack } from "./song-card";
import styles from "./track-library.module.css";

export function TrackLibrary({ tracks }: { tracks: SongCardTrack[] }) {
  const [categoryId, setCategoryId] = useState("");
  const categories = new Map(
    tracks.flatMap((track) =>
      track.categories.map(({ id, name }) => [id, name] as const),
    ),
  );
  const categoryOptions = Array.from(categories).sort(([, a], [, b]) =>
    a.localeCompare(b),
  );
  const activeCategory = categories.has(categoryId) ? categoryId : "";
  const visibleTracks = activeCategory
    ? tracks.filter((track) =>
        track.categories.some(({ id }) => id === activeCategory),
      )
    : tracks;

  return (
    <section className={styles.library} aria-labelledby="track-library-title">
      <div className={styles.toolbar}>
        <div className={styles.libraryHeading}>
          <ListMusic size={19} aria-hidden="true" />
          <h2 id="track-library-title">Published tracks</h2>
          <span aria-live="polite" className={styles.count}>
            {visibleTracks.length}{" "}
            {visibleTracks.length === 1 ? "track" : "tracks"}
          </span>
        </div>
        {categoryOptions.length > 0 && (
          <label className={styles.filter}>
            <span className="sr-only">Filter tracks by category</span>
            <select
              value={activeCategory}
              onChange={(event) => setCategoryId(event.target.value)}
            >
              <option value="">All categories</option>
              {categoryOptions.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
            <ChevronDown aria-hidden="true" size={15} />
          </label>
        )}
      </div>
      <ul className={styles.tracks} role="list">
        {visibleTracks.map((track) => (
          <li key={track.id}>
            <SongCard track={track} />
          </li>
        ))}
      </ul>
    </section>
  );
}
