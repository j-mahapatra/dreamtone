"use client";

import { createSong, type GenerateRequest } from "@/actions/generation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { lyricStyleTags, sampleSongDescriptions } from "@/lib/constants";
import {
  AudioLines,
  Check,
  LoaderCircle,
  PenLine,
  Plus,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import styles from "./studio.module.css";

type Mode = "simple" | "custom";
type LyricsMode = "user-generated" | "auto-generated";

function parseStyleTags(value: string) {
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export function SongPanel() {
  const [mode, setMode] = useState<Mode>("simple");
  const [description, setDescription] = useState("");
  const [instrumental, setInstrumental] = useState(false);
  const [lyricsMode, setLyricsMode] = useState<LyricsMode>("user-generated");
  const [lyricsDrafts, setLyricsDrafts] = useState({
    "user-generated": "",
    "auto-generated": "",
  });
  const [styleText, setStyleText] = useState("");
  const [loading, setLoading] = useState(false);

  const autoLyrics = lyricsMode === "auto-generated";
  const lyrics = lyricsDrafts[lyricsMode];
  const styleTags = parseStyleTags(styleText);

  async function generateSong(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    let request: GenerateRequest;
    if (mode === "simple") {
      if (!description.trim()) {
        toast.error("Please enter a song description.");
        return;
      }
      request = { fullSongDescription: description, instrumental };
    } else {
      if (!lyrics.trim()) {
        toast.error("Please enter lyrics or describe them.");
        return;
      }
      if (styleTags.length === 0) {
        toast.error("Please enter at least one style tag.");
        return;
      }
      const prompt = styleTags.join(", ");
      request = autoLyrics
        ? { lyricsDescription: lyrics, prompt, instrumental }
        : { lyrics, prompt, instrumental };
    }

    setLoading(true);
    try {
      await createSong(request);
      setDescription("");
      setLyricsDrafts({ "user-generated": "", "auto-generated": "" });
      setStyleText("");
      setInstrumental(false);
      toast.success("Your song is queued");
    } catch {
      toast.error("Failed to generate song");
    } finally {
      setLoading(false);
    }
  }

  function toggleTag(tag: string) {
    setStyleText((value) => {
      const tags = parseStyleTags(value);
      return (
        tags.includes(tag)
          ? tags.filter((selected) => selected !== tag)
          : [...tags, tag]
      ).join(", ");
    });
  }

  return (
    <section className={styles.panel} aria-labelledby="song-setup-title">
      <header className={styles.panelHeader}>
        <span className={styles.panelIcon}>
          <SlidersHorizontal size={19} aria-hidden="true" />
        </span>
        <h2 id="song-setup-title">Song setup</h2>
      </header>

      <form onSubmit={generateSong}>
        <div className={styles.composerBody}>
          <Tabs value={mode} onValueChange={(value) => setMode(value as Mode)}>
            <TabsList className={styles.modeList} aria-label="Creation mode">
              <TabsTrigger
                className={styles.modeTab}
                value="simple"
                disabled={loading}
              >
                <AudioLines aria-hidden="true" />
                Simple
              </TabsTrigger>
              <TabsTrigger
                className={styles.modeTab}
                value="custom"
                disabled={instrumental || loading}
              >
                <PenLine aria-hidden="true" />
                Custom
              </TabsTrigger>
            </TabsList>

            <TabsContent className={styles.fields} value="simple">
              <div className={styles.field}>
                <Label htmlFor="song-description">Describe your song</Label>
                <Textarea
                  id="song-description"
                  className={styles.writingArea}
                  placeholder="A late-night synth-pop track with soft vocals and a driving bassline"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  disabled={loading}
                />
              </div>

              <div className={styles.field}>
                <p className={styles.fieldHint}>Try a starting point</p>
                <div className={styles.chips}>
                  {sampleSongDescriptions.map((example) => (
                    <button
                      className={styles.chip}
                      type="button"
                      key={example}
                      onClick={() => setDescription(example)}
                      disabled={loading}
                    >
                      <Plus size={14} aria-hidden="true" />
                      {example}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.instrumental}>
                <div>
                  <Label htmlFor="instrumental-toggle">Instrumental</Label>
                  <p className={styles.fieldHint} id="instrumental-hint">
                    Generate a track without vocals.
                  </p>
                </div>
                <Switch
                  id="instrumental-toggle"
                  aria-describedby="instrumental-hint"
                  className="cursor-pointer"
                  checked={instrumental}
                  onCheckedChange={setInstrumental}
                  disabled={loading}
                />
              </div>
            </TabsContent>

            <TabsContent className={styles.fields} value="custom">
              <div className={styles.field}>
                <div
                  className={styles.lyricsModes}
                  aria-label="Lyrics source"
                  role="group"
                >
                  <button
                    className={styles.chip}
                    type="button"
                    aria-pressed={!autoLyrics}
                    onClick={() => setLyricsMode("user-generated")}
                    disabled={loading}
                  >
                    <PenLine size={14} aria-hidden="true" />
                    Write lyrics
                  </button>
                  <button
                    className={styles.chip}
                    type="button"
                    aria-pressed={autoLyrics}
                    onClick={() => setLyricsMode("auto-generated")}
                    disabled={loading}
                  >
                    <Sparkles size={14} aria-hidden="true" />
                    Auto-generate
                  </button>
                </div>
                <Label htmlFor="song-lyrics">
                  {autoLyrics ? "Describe your lyrics" : "Your lyrics"}
                </Label>
                <Textarea
                  id="song-lyrics"
                  className={styles.writingArea}
                  placeholder={
                    autoLyrics
                      ? "A chorus about leaving a city you’ve outgrown"
                      : "Paste or write your verses and chorus"
                  }
                  value={lyrics}
                  onChange={(event) => {
                    const value = event.target.value;
                    setLyricsDrafts((drafts) => ({
                      ...drafts,
                      [lyricsMode]: value,
                    }));
                  }}
                  disabled={loading}
                />
              </div>

              <div className={styles.field}>
                <Label htmlFor="song-styles">Style tags</Label>
                <Textarea
                  id="song-styles"
                  className={styles.styleArea}
                  placeholder="Dream pop, warm vocals, slow build"
                  value={styleText}
                  onChange={(event) => setStyleText(event.target.value)}
                  disabled={loading}
                />
                <div className={styles.chips}>
                  {lyricStyleTags.map((tag) => {
                    const selected = styleTags.includes(tag);
                    const Icon = selected ? Check : Plus;
                    return (
                      <button
                        className={styles.chip}
                        type="button"
                        key={tag}
                        aria-pressed={selected}
                        onClick={() => toggleTag(tag)}
                        disabled={loading}
                      >
                        <Icon size={14} aria-hidden="true" />
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        <footer className={styles.composerFooter}>
          <p className={styles.fieldHint}>One track per generation</p>
          <Button className={styles.generate} type="submit" disabled={loading}>
            {loading ? (
              <LoaderCircle
                className="motion-safe:animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Sparkles aria-hidden="true" />
            )}
            {loading ? "Queueing…" : "Generate song"}
          </Button>
        </footer>
      </form>
    </section>
  );
}
