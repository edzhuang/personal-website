import type { ComponentProps, ReactElement } from "react";

/** Where a line that is too long continues: after its "=", or a step in. */
function hangingIndent(line: string) {
  const equals = line.indexOf(" = ");
  return equals === -1 ? line.search(/\S|$/) + 2 : equals + 3;
}

/** A fenced code block, with each line wrapped on its own. */
export function CodeBlock({ children }: ComponentProps<"pre">) {
  const code = (children as ReactElement<{ children: string }>).props.children;
  return (
    <pre>
      {code
        .trimEnd()
        .split("\n")
        .map((line, index) => {
          const indent = hangingIndent(line);
          return (
            <code
              key={index}
              style={{ paddingLeft: `${indent}ch`, textIndent: `-${indent}ch` }}
            >
              {line}
            </code>
          );
        })}
    </pre>
  );
}
