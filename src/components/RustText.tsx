import { Fragment } from "react";

/** Text with Rust names in backticks, shown as inline code. */
export default function RustText({ text }: { text: string }) {
  return text.split("`").map((part, i) => (i % 2 ? <code key={i}>{part}</code> : <Fragment key={i}>{part}</Fragment>));
}
