"use client";

import { Bold, Heading2, Italic, Link2, List, ListOrdered, Unlink, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const TOOLS: { label: string; icon: LucideIcon; command: string; value?: string }[] = [
  { label: "Bold", icon: Bold, command: "bold" },
  { label: "Italic", icon: Italic, command: "italic" },
  { label: "Bulleted list", icon: List, command: "insertUnorderedList" },
  { label: "Numbered list", icon: ListOrdered, command: "insertOrderedList" },
  { label: "Remove link", icon: Unlink, command: "unlink" },
];

const run = (command: string, value?: string) => document.execCommand(command, false, value);

/** Simple formatting for page text. The API removes anything else when it saves. */
export function RichTextEditor({
  id,
  label,
  hint,
  error,
  initialHtml,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  /** Only read once: after that the browser holds the text. */
  initialHtml: string;
  onChange: (html: string) => void;
}) {
  const editor = useRef<HTMLDivElement>(null);
  const selected = useRef<Range | null>(null);
  const [link, setLink] = useState<string | null>(null);
  const [start] = useState(initialHtml);

  useEffect(() => {
    if (editor.current) editor.current.innerHTML = start;
    run("defaultParagraphSeparator", "p");
  }, [start]);

  const changed = () => onChange(editor.current?.innerHTML ?? "");

  function toggleHeading() {
    const node = window.getSelection()?.anchorNode;
    const element = node instanceof Element ? node : node?.parentElement;
    run("formatBlock", element?.closest("h2") ? "p" : "h2");
    changed();
  }

  function openLink() {
    const selection = window.getSelection();
    selected.current =
      selection?.rangeCount && editor.current?.contains(selection.anchorNode)
        ? selection.getRangeAt(0).cloneRange()
        : null;
    setLink("");
  }

  function addLink() {
    const address = link?.trim();
    setLink(null);
    editor.current?.focus();
    const range = selected.current;
    if (!address || !range) return;
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    if (range.collapsed) run("insertText", address);
    if (range.collapsed) for (let i = 0; i < address.length; i++) selection?.modify("extend", "backward", "character");
    run("createLink", address);
    changed();
  }

  const button = (name: string, icon: LucideIcon, onClick: () => void) => (
    <button
      key={name}
      type="button"
      title={name}
      aria-label={name}
      className="inline-flex size-11 items-center justify-center text-stone-700 hover:bg-stone-100 sm:size-9"
      // Keeps the words selected.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
    >
      <Icon icon={icon} className="size-4" />
    </button>
  );

  return (
    <div>
      <p id={`${id}-label`} className="text-sm font-medium">
        {label}
      </p>
      <div className={`mt-1 border bg-white ${error ? "border-red-500" : "border-stone-300"}`}>
        <div role="toolbar" aria-label="Formatting" className="flex flex-wrap border-b border-stone-200">
          {button("Heading", Heading2, toggleHeading)}
          {TOOLS.map((tool) =>
            button(tool.label, tool.icon, () => {
              run(tool.command, tool.value);
              changed();
            }),
          )}
          {button("Link", Link2, openLink)}
        </div>
        {link !== null ? (
          <div className="flex flex-wrap items-end gap-2 border-b border-stone-200 p-3">
            <label className="min-w-0 flex-1 text-sm">
              Link address
              <Input
                autoFocus
                className="mt-1"
                placeholder="/policies/returns or https://…"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addLink();
                  }
                }}
              />
            </label>
            <Button type="button" variant="secondary" onClick={addLink}>
              Add link
            </Button>
          </div>
        ) : null}
        <div
          ref={editor}
          id={id}
          role="textbox"
          aria-multiline="true"
          aria-labelledby={`${id}-label`}
          aria-describedby={error || hint ? `${id}-below` : undefined}
          aria-invalid={Boolean(error)}
          contentEditable
          suppressContentEditableWarning
          tabIndex={0}
          onInput={changed}
          onPaste={(e) => {
            e.preventDefault();
            run("insertText", e.clipboardData.getData("text/plain"));
          }}
          className="max-h-[60vh] min-h-64 overflow-y-auto px-4 py-3 text-base leading-relaxed text-stone-800 outline-none focus-visible:ring-2 focus-visible:ring-stone-900 md:text-sm [&_a]:underline [&_h2]:mt-5 [&_h2]:font-serif [&_h2]:text-lg [&_h2]:font-bold [&_ol]:mt-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mt-2 [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5 [&>:first-child]:mt-0"
        />
      </div>
      {error || hint ? (
        <p id={`${id}-below`} className={`mt-1 text-xs ${error ? "text-red-700" : "text-stone-500"}`}>
          {error ?? hint}
        </p>
      ) : null}
    </div>
  );
}
