import { Github, Linkedin } from "lucide-react";
import Stage from "@/components/ye-wedding/stage";
import styles from "./stage.module.css";

export default function Portfolio() {
  return (
    <main className={styles.stage}>
      <link
        rel="author"
        href="/models/credits.txt"
        title="Stage model credits"
      />
      <div aria-hidden="true" className={styles.scene}>
        <Stage />
      </div>
      <nav aria-label="Projects" className={styles.projects}>
        {["Rayna", "miwa", "iCantRecall"].map((name) => (
          <a key={name} href={`https://github.com/ibb2/${name}`}>
            {name}
          </a>
        ))}
      </nav>
      <footer className={styles.footer}>
        <span>Ibrahim Ibrahim</span>
        <nav aria-label="Social profiles">
          <a href="https://github.com/ibb2">
            <span className="sr-only">GitHub</span>
            <Github aria-hidden="true" size={15} />
          </a>
          <a href="https://www.linkedin.com/in/ibrahimib">
            <span className="sr-only">LinkedIn</span>
            <Linkedin aria-hidden="true" size={15} />
          </a>
          <a href="https://x.com/anonemousedev">
            <span className="sr-only">X</span>
            <svg
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M18.9 2H22l-7.2 8.2L23.3 22h-6.7l-5.25-7.1L5.1 22H2l7.9-9.03L1.7 2h6.9l4.75 6.5L18.9 2Zm-1.1 18h1.85L7.6 3.9H5.65L17.8 20Z" />
            </svg>
          </a>
        </nav>
      </footer>
    </main>
  );
}
