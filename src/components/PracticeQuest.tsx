"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { problem } from "@/lib/practice";
import { stagger } from "@/lib/style";
import { CheckIcon, ExternalIcon } from "./icons";
import RustText from "./RustText";

type Props = {
  next: number | null;
  /** The last done problem, the one "Undo" unticks; 0 if none. */
  undoable: number;
  onDone: (n: number, done: boolean, origin: Element) => void;
};

/** The one problem to work on now: what it practises, where to read it, how to test it, and "Solved it". */
export default function PracticeQuest({ next, undoable, onDone }: Props) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  if (next === null) {
    return (
      <section className="card quest is-finished rise" style={stagger(2)}>
        <p className="quest-label">{t.practice.quest}</p>
        <h3 className="quest-title">{t.practice.allDone}</h3>
      </section>
    );
  }

  const item = problem(next);
  const command = `cd learn_11_leetcode_practice/${item.level.dir} && cargo test practice::p${item.code}`;

  function copy() {
    navigator.clipboard?.writeText(command).then(
      () => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      },
      () => undefined,
    );
  }

  return (
    <section className="card quest rise" style={stagger(2)} aria-labelledby="quest-title">
      <div className="quest-top">
        <p className="quest-label">{t.practice.quest}</p>
        <span className={`difficulty-pill difficulty-${item.difficulty}`}>{t.practice.difficulty[item.difficulty]}</span>
      </div>
      <p className="count">{t.practice.questMeta(item.code, item.level.level, item.level.title)}</p>
      <h3 id="quest-title" className="quest-title">
        <RustText text={item.title} />
      </h3>
      <p className="quest-topics">
        <span>{t.practice.practises}: </span>
        <RustText text={item.topics} />
      </p>

      <div className="quest-links">
        <a className="button" href={item.url} target="_blank" rel="noreferrer">
          {t.practice.open}
          <ExternalIcon />
        </a>
        {item.leetcode && (
          <a className="button" href={item.leetcode.url} target="_blank" rel="noreferrer">
            {item.leetcode.adapted ? t.practice.adapted(item.leetcode.id) : t.practice.leetcode(item.leetcode.id)}
            <ExternalIcon />
          </a>
        )}
      </div>

      <div className="quest-cmd">
        <span className="count">{t.practice.testIt}</span>
        <pre>
          <code>{command}</code>
        </pre>
        <button type="button" className="button quest-copy" onClick={copy}>
          {copied ? t.practice.copied : t.practice.copy}
        </button>
      </div>

      <button
        type="button"
        className="button button-primary quest-solve"
        onClick={(event) => onDone(next, true, event.currentTarget)}
      >
        <CheckIcon />
        {t.practice.solvedIt}
      </button>
      {undoable > 0 && (
        <button
          type="button"
          className="link-button quest-undo"
          onClick={(event) => onDone(undoable, false, event.currentTarget)}
        >
          {t.practice.undo(problem(undoable).code)}
        </button>
      )}
    </section>
  );
}
