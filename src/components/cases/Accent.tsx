import { Fragment } from "react";

/** Renders "De 5 a *56 ventas* por día." with the starred words as gold <em> (v2 heading accent). */
export default function Accent({ text }: { text: string }) {
  return (
    <>
      {text.replace(/\*([.,:;!?]+)/g, "$1*").split(/(\*[^*]+\*)/g).map((chunk, i) =>
        chunk.startsWith("*") && chunk.endsWith("*") ? <em key={i}>{chunk.slice(1, -1)}</em> : <Fragment key={i}>{chunk}</Fragment>,
      )}
    </>
  );
}

export const plain = (text: string) => text.replace(/\*/g, "");
