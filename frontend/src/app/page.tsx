import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  ChevronDown,
  PencilLine,
  Sparkles,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import studioVinyl from "../../public/images/studio-vinyl.webp";
import { CopyPromptButton } from "./copy-prompt-button";
import styles from "./landing.module.css";

const creationModes = [
  {
    title: "Describe a song",
    description:
      "Name a mood, a genre, or a few instruments. Generate a track with vocals or keep it instrumental.",
    Icon: AudioLines,
  },
  {
    title: "Bring your lyrics",
    description:
      "Give your verses and choruses a sound. Add style tags to steer the arrangement.",
    Icon: PencilLine,
  },
  {
    title: "Generate lyrics",
    description:
      "Start with a story or a theme. Dreamtone writes the lyrics and turns them into a song.",
    Icon: Sparkles,
  },
];

const examplePrompts = [
  {
    genre: "Dream pop",
    title: "Night drive",
    prompt:
      "Dream pop for a late-night drive, with hazy guitars, soft vocals, and a chorus that slowly opens up.",
  },
  {
    genre: "Funk",
    title: "Kitchen disco",
    prompt:
      "Upbeat funk with a syncopated bassline, handclaps, bright brass, and a playful call-and-response hook.",
  },
  {
    genre: "Ambient",
    title: "First light",
    prompt:
      "A quiet instrumental with felt piano, warm strings, and a slow build that feels like sunrise.",
  },
];

const questions = [
  {
    question: "What should I put in a prompt?",
    answer:
      "Start with a genre and a mood, then add details that matter to you, like a drum pattern, a vocal style, or how you want the chorus to feel.",
  },
  {
    question: "Can I make a track without vocals?",
    answer:
      "Yes. In Simple mode, describe the sound you want and turn on Instrumental before creating your song.",
  },
  {
    question: "Where do I find my tracks?",
    answer:
      "Your tracks appear in the song list on the Create page. While a track is queued or processing, use Refresh to check its status.",
  },
  {
    question: "Do I need an account?",
    answer:
      "Yes. Sign in or create a Dreamtone account to open the studio and generate tracks.",
  },
];

export default function DreamtoneLandingPage() {
  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.header}>
          <Link className={styles.brand} href="/" aria-label="Dreamtone home">
            <span className={styles.brandMark}>
              <AudioLines size={20} aria-hidden="true" />
            </span>
            Dreamtone
          </Link>

          <nav className={styles.navigation} aria-label="Main navigation">
            <a className={styles.navLink} href="#how-it-works">
              Learn More
            </a>
            <Link className={styles.signIn} href="/auth/sign-in">
              Sign in
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </nav>
        </header>

        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>
              <span className={styles.eyebrowLine} aria-hidden="true" />
              AI music studio
            </p>
            <h1 className={styles.title} id="hero-title">
              Make music
              <br />
              <em>from an idea.</em>
            </h1>
            <p className={styles.intro}>
              Turn a description or a set of lyrics into an original song.
              Choose the mood, shape the sound, and hear your idea come to life.
            </p>
            <div className={styles.heroActions}>
              <Link className={styles.primary} href="/create">
                Create a song
                <ArrowRight size={19} aria-hidden="true" />
              </Link>
              <Link className={styles.browse} href="/home">
                Explore songs
              </Link>
            </div>
          </div>

          <figure className={styles.heroArt}>
            <Image
              className={styles.artImage}
              src={studioVinyl}
              alt="Black vinyl record surrounded by ribbons of violet light"
              sizes="(max-width: 799px) calc(100vw - 40px), (max-width: 1340px) 52vw, 650px"
              priority
            />
            <figcaption className={styles.prompt}>
              <span className={styles.promptIcon}>
                <Sparkles size={19} aria-hidden="true" />
              </span>
              <div>
                <p className={styles.promptLabel}>Example prompt</p>
                <p>Dreamy synth-pop with soft vocals and a driving bassline.</p>
              </div>
            </figcaption>
          </figure>
        </section>

        <section
          className={styles.workflow}
          id="how-it-works"
          aria-labelledby="workflow-title"
        >
          <h2 className={styles.sectionTitle} id="workflow-title">
            Three ways to make a song
          </h2>
          <ul className={styles.modeList}>
            {creationModes.map(({ title, description, Icon }) => (
              <li key={title} className={styles.mode}>
                <span className={styles.modeIcon}>
                  <Icon size={22} aria-hidden="true" />
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.examples} aria-labelledby="examples-title">
          <h2 className={styles.sectionTitle} id="examples-title">
            Prompts to get you started
          </h2>
          <p className={styles.examplesIntro}>
            Copy a prompt into the studio and change a detail to make it yours.
          </p>
          <ul className={styles.exampleList}>
            {examplePrompts.map(({ genre, title, prompt }) => (
              <li className={styles.example} key={title}>
                <p className={styles.exampleGenre}>{genre}</p>
                <h3>{title}</h3>
                <p className={styles.exampleText}>{prompt}</p>
                <CopyPromptButton title={title} prompt={prompt} />
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.faq} aria-labelledby="faq-title">
          <h2 className={styles.sectionTitle} id="faq-title">
            Common questions
          </h2>
          <div className={styles.questions}>
            {questions.map(({ question, answer }) => (
              <details className={styles.question} key={question}>
                <summary>
                  {question}
                  <ChevronDown size={18} aria-hidden="true" />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section
          className={styles.studioCallout}
          aria-labelledby="studio-title"
        >
          <h2 className={styles.sectionTitle} id="studio-title">
            What will you make?
          </h2>
          <Link className={styles.primary} href="/create">
            Open the studio
            <ArrowRight size={19} aria-hidden="true" />
          </Link>
        </section>

        <footer className={styles.footer}>
          <p>© {new Date().getFullYear()} Dreamtone</p>
          <Link href="/auth/sign-up">
            Create an account
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </footer>
      </div>
    </div>
  );
}
