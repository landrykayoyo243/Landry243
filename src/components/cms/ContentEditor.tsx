"use client";

import { useEffect, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import LinkExtension from "@tiptap/extension-link";
import ImageExtension from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import Placeholder from "@tiptap/extension-placeholder";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  ChevronDown,
  Code2,
  Eye,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Maximize2,
  Minimize2,
  Minus,
  MousePointerClick,
  Quote,
  Redo2,
  Strikethrough,
  Table as TableIcon,
  Underline as UnderlineIcon,
  Undo2,
  X,
} from "lucide-react";
import { Button, Input, Modal } from "@/components/ui";
import { MediaPicker } from "./MediaPicker";
import { estimateWordStats } from "@/lib/sanitize";

interface ContentEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  saveState?: "idle" | "saving" | "saved" | "unsaved";
  lastSavedAt?: string | null;
  folder?: string;
  allowCtaButton?: boolean;
}

export function ContentEditor({
  value,
  onChange,
  placeholder = "Commencez à rédiger votre contenu ici...",
  saveState = "idle",
  lastSavedAt = null,
  folder = "general",
  allowCtaButton = false,
}: ContentEditorProps) {
  const [mode, setMode] = useState<"visual" | "html">("visual");
  const [htmlDraft, setHtmlDraft] = useState(value);
  const [fullscreen, setFullscreen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [moreToolsOpen, setMoreToolsOpen] = useState(false);

  // Link modal
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("https://");

  // CTA button modal (Newsletter)
  const [ctaModalOpen, setCtaModalOpen] = useState(false);
  const [ctaLabel, setCtaLabel] = useState("Découvrir l'article");
  const [ctaUrl, setCtaUrl] = useState("https://");

  // Image modal + MediaPicker
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [imgUrl, setImgUrl] = useState("");
  const [imgAlt, setImgAlt] = useState("");
  const [imgCaption, setImgCaption] = useState("");
  const [imgWidth, setImgWidth] = useState<"100%" | "75%" | "50%">("100%");
  const [imgAlign, setImgAlign] = useState<"center" | "left" | "right">("center");

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4] },
      }),
      Underline,
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: { rel: "noopener noreferrer" },
      }),
      ImageExtension.configure({
        HTMLAttributes: { class: "rounded-xl max-w-full h-auto" },
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      Placeholder.configure({ placeholder }),
    ],
    content: value || "",
    editorProps: {
      attributes: {
        class:
          "tiptap-prose min-h-[320px] sm:min-h-[400px] px-4 py-4 sm:px-6 sm:py-5 focus:outline-none text-[15px] leading-relaxed text-[var(--color-text-primary)]",
      },
    },
    onUpdate({ editor: ed }) {
      const html = ed.getHTML();
      setHtmlDraft(html);
      onChange(html);
    },
  });

  useEffect(() => {
    if (!editor) return;
    if (value !== editor.getHTML() && mode === "visual") {
      editor.commands.setContent(value || "", { emitUpdate: false });
      setHtmlDraft(value || "");
    }
  }, [value, editor, mode]);

  function switchToHtml() {
    if (editor) {
      const current = editor.getHTML();
      setHtmlDraft(current);
      onChange(current);
    }
    setMode("html");
  }

  function switchToVisual() {
    if (editor) {
      editor.commands.setContent(htmlDraft || "", { emitUpdate: false });
      onChange(htmlDraft || "");
    }
    setMode("visual");
  }

  function applyLink() {
    if (!editor) return;
    if (!linkUrl.trim()) {
      editor.chain().focus().unsetLink().run();
    } else {
      editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: linkUrl.trim() })
        .run();
    }
    setLinkModalOpen(false);
  }

  function insertConfiguredImage() {
    if (!editor || !imgUrl.trim()) return;
    const alignStyle =
      imgAlign === "center"
        ? "margin:0 auto;"
        : imgAlign === "right"
          ? "margin-left:auto;"
          : "";
    const figureHtml = imgCaption.trim()
      ? `<figure style="width:${imgWidth};${alignStyle}"><img src="${imgUrl.trim()}" alt="${imgAlt.trim()}" /><figcaption>${imgCaption.trim()}</figcaption></figure><p></p>`
      : `<img src="${imgUrl.trim()}" alt="${imgAlt.trim()}" style="width:${imgWidth};${alignStyle}" /><p></p>`;

    editor.chain().focus().insertContent(figureHtml).run();
    setImageModalOpen(false);
    setImgUrl("");
    setImgAlt("");
    setImgCaption("");
  }

  const stats = estimateWordStats(mode === "html" ? htmlDraft : value);

  const btnCls = (active?: boolean) =>
    `inline-flex h-9 w-9 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg text-xs transition-colors cursor-pointer ${
      active
        ? "bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
        : "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text-primary)]"
    }`;

  return (
    <div
      className={`flex min-w-0 w-full flex-col overflow-hidden bg-white shadow-[var(--shadow-sm)] ${
        fullscreen
          ? "fixed inset-0 z-50 h-[100dvh] w-screen rounded-none border-0 shadow-2xl"
          : "rounded-[var(--radius-lg)] border border-[var(--color-border)]"
      }`}
    >
      {/* Top Toolbar */}
      <div className="sticky top-0 z-10 border-b border-[var(--color-border)] bg-[var(--color-bg-subtle)]/90 px-3 py-2.5 backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Mode Switcher */}
          <div className="inline-flex rounded-full border border-[var(--color-border)] bg-white p-0.5">
            <button
              type="button"
              onClick={switchToVisual}
              className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                mode === "visual"
                  ? "bg-[var(--color-secondary)] text-white"
                  : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
              }`}
            >
              Visuel
            </button>
            <button
              type="button"
              onClick={switchToHtml}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                mode === "html"
                  ? "bg-[var(--color-secondary)] text-white"
                  : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
              }`}
            >
              <Code2 className="h-3 w-3" />
              HTML
            </button>
          </div>

          {/* Right Quick Actions */}
          <div className="flex items-center gap-1">
            {mode === "visual" && (
              <button
                type="button"
                onClick={() => setMoreToolsOpen((v) => !v)}
                className="inline-flex h-9 items-center gap-1 rounded-full border border-[var(--color-border)] bg-white px-3 text-[11px] font-medium text-[var(--color-text-primary)] md:hidden cursor-pointer"
                aria-expanded={moreToolsOpen}
              >
                <span>Outils</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    moreToolsOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
            )}
            <button
              type="button"
              title="Aperçu"
              onClick={() => setPreviewOpen(true)}
              className={btnCls(false)}
            >
              <Eye className="h-4 w-4" />
            </button>
            <button
              type="button"
              title={fullscreen ? "Quitter le plein écran" : "Plein écran"}
              onClick={() => setFullscreen((v) => !v)}
              className={btnCls(fullscreen)}
            >
              {fullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Formatting Controls */}
        {mode === "visual" && editor && (
          <div className="mt-2 space-y-1.5 border-t border-[var(--color-border)]/70 pt-2">
            {/* Primary Row (Always visible, wraps cleanly on 360px) */}
            <div className="flex flex-wrap items-center gap-0.5">
              <button
                type="button"
                title="Annuler"
                onClick={() => editor.chain().focus().undo().run()}
                disabled={!editor.can().undo()}
                className={btnCls(false)}
              >
                <Undo2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Rétablir"
                onClick={() => editor.chain().focus().redo().run()}
                disabled={!editor.can().redo()}
                className={btnCls(false)}
              >
                <Redo2 className="h-3.5 w-3.5" />
              </button>

              <span className="mx-1 h-4 w-px shrink-0 bg-[var(--color-border)]" />

              <button
                type="button"
                title="Gras"
                onClick={() => editor.chain().focus().toggleBold().run()}
                className={btnCls(editor.isActive("bold"))}
              >
                <Bold className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Italique"
                onClick={() => editor.chain().focus().toggleItalic().run()}
                className={btnCls(editor.isActive("italic"))}
              >
                <Italic className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Souligné"
                onClick={() => editor.chain().focus().toggleUnderline().run()}
                className={btnCls(editor.isActive("underline"))}
              >
                <UnderlineIcon className="h-3.5 w-3.5" />
              </button>

              <span className="mx-1 h-4 w-px shrink-0 bg-[var(--color-border)]" />

              <button
                type="button"
                title="Titre H2"
                onClick={() =>
                  editor.chain().focus().toggleHeading({ level: 2 }).run()
                }
                className={btnCls(editor.isActive("heading", { level: 2 }))}
              >
                <Heading2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Titre H3"
                onClick={() =>
                  editor.chain().focus().toggleHeading({ level: 3 }).run()
                }
                className={btnCls(editor.isActive("heading", { level: 3 }))}
              >
                <Heading3 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Liste à puces"
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                className={btnCls(editor.isActive("bulletList"))}
              >
                <List className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Liste numérotée"
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                className={btnCls(editor.isActive("orderedList"))}
              >
                <ListOrdered className="h-3.5 w-3.5" />
              </button>

              <span className="mx-1 h-4 w-px shrink-0 bg-[var(--color-border)]" />

              <button
                type="button"
                title="Insérer un lien"
                onClick={() => {
                  const prev = editor.getAttributes("link").href || "https://";
                  setLinkUrl(prev);
                  setLinkModalOpen(true);
                }}
                className={btnCls(editor.isActive("link"))}
              >
                <Link2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Insérer une image"
                onClick={() => setImageModalOpen(true)}
                className={btnCls(false)}
              >
                <ImagePlus className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Secondary Row (Always visible on md+, toggleable on mobile) */}
            <div
              className={`flex flex-wrap items-center gap-0.5 ${
                moreToolsOpen ? "flex" : "hidden md:flex"
              }`}
            >
              <button
                type="button"
                title="Titre H1"
                onClick={() =>
                  editor.chain().focus().toggleHeading({ level: 1 }).run()
                }
                className={btnCls(editor.isActive("heading", { level: 1 }))}
              >
                <Heading1 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Titre H4"
                onClick={() =>
                  editor.chain().focus().toggleHeading({ level: 4 }).run()
                }
                className={btnCls(editor.isActive("heading", { level: 4 }))}
              >
                <Heading4 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Barré"
                onClick={() => editor.chain().focus().toggleStrike().run()}
                className={btnCls(editor.isActive("strike"))}
              >
                <Strikethrough className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Citation"
                onClick={() => editor.chain().focus().toggleBlockquote().run()}
                className={btnCls(editor.isActive("blockquote"))}
              >
                <Quote className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Séparateur"
                onClick={() => editor.chain().focus().setHorizontalRule().run()}
                className={btnCls(false)}
              >
                <Minus className="h-3.5 w-3.5" />
              </button>

              <span className="mx-1 h-4 w-px bg-[var(--color-border)]" />

              <button
                type="button"
                title="Aligner à gauche"
                onClick={() =>
                  editor.chain().focus().setTextAlign("left").run()
                }
                className={btnCls(editor.isActive({ textAlign: "left" }))}
              >
                <AlignLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Centrer"
                onClick={() =>
                  editor.chain().focus().setTextAlign("center").run()
                }
                className={btnCls(editor.isActive({ textAlign: "center" }))}
              >
                <AlignCenter className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Aligner à droite"
                onClick={() =>
                  editor.chain().focus().setTextAlign("right").run()
                }
                className={btnCls(editor.isActive({ textAlign: "right" }))}
              >
                <AlignRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Justifier"
                onClick={() =>
                  editor.chain().focus().setTextAlign("justify").run()
                }
                className={btnCls(editor.isActive({ textAlign: "justify" }))}
              >
                <AlignJustify className="h-3.5 w-3.5" />
              </button>

              <span className="mx-1 h-4 w-px bg-[var(--color-border)]" />

              <button
                type="button"
                title="Insérer un tableau"
                onClick={() =>
                  editor
                    .chain()
                    .focus()
                    .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
                    .run()
                }
                className={btnCls(editor.isActive("table"))}
              >
                <TableIcon className="h-3.5 w-3.5" />
              </button>

              {allowCtaButton && (
                <button
                  type="button"
                  title="Insérer un bouton d'action (CTA)"
                  onClick={() => setCtaModalOpen(true)}
                  className={btnCls(false)}
                >
                  <MousePointerClick className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Editor Surface */}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-white">
        {mode === "visual" ? (
          <EditorContent editor={editor} className="flex-1" />
        ) : (
          <textarea
            value={htmlDraft}
            onChange={(e) => {
              setHtmlDraft(e.target.value);
              onChange(e.target.value);
            }}
            spellCheck={false}
            aria-label="Code source HTML"
            className={`w-full flex-1 bg-[#0b1233] p-4 sm:p-6 font-mono text-xs leading-relaxed text-slate-100 focus:outline-none ${
              fullscreen ? "min-h-full resize-none" : "min-h-[340px] sm:min-h-[400px] resize-y"
            }`}
          />
        )}
      </div>

      {/* Bottom Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] bg-[var(--color-bg-subtle)]/50 px-4 py-2.5 text-[11px] text-[var(--color-text-secondary)]">
        <div className="flex items-center gap-2.5">
          <span>{stats.words} mots</span>
          <span>·</span>
          <span>Lecture : {stats.readTime}</span>
        </div>

        <div className="flex items-center gap-2">
          {saveState === "saving" && (
            <span className="font-medium text-[var(--color-primary)]">
              Enregistrement...
            </span>
          )}
          {saveState === "saved" && (
            <span className="font-medium text-[var(--color-success)]">
              Enregistré{lastSavedAt ? ` à ${lastSavedAt}` : ""}
            </span>
          )}
          {saveState === "unsaved" && (
            <span className="font-medium text-[var(--color-warning)]">
              Modifications non enregistrées
            </span>
          )}
        </div>
      </div>

      {/* Link Modal */}
      <Modal
        open={linkModalOpen}
        onClose={() => setLinkModalOpen(false)}
        title="Insérer un lien hypertexte"
        description="Saisissez l'URL de destination (laissez vide pour supprimer le lien)."
      >
        <div className="space-y-4">
          <Input
            label="URL"
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://..."
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setLinkModalOpen(false)}
            >
              Annuler
            </Button>
            <Button type="button" size="sm" onClick={applyLink}>
              Appliquer
            </Button>
          </div>
        </div>
      </Modal>

      {/* Image Insert Modal */}
      <Modal
        open={imageModalOpen}
        onClose={() => setImageModalOpen(false)}
        title="Insérer une image"
        description="Choisissez une image depuis la bibliothèque média ou collez son URL."
      >
        <div className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <div className="flex-1">
              <Input
                label="URL de l'image"
                value={imgUrl}
                onChange={(e) => setImgUrl(e.target.value)}
                placeholder="/uploads/... ou https://..."
              />
            </div>
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => setMediaPickerOpen(true)}
            >
              Bibliothèque
            </Button>
          </div>

          <Input
            label="Texte alternatif (Alt)"
            value={imgAlt}
            onChange={(e) => setImgAlt(e.target.value)}
            placeholder="Description de l'image"
          />

          <Input
            label="Légende (optionnel)"
            value={imgCaption}
            onChange={(e) => setImgCaption(e.target.value)}
            placeholder="Légende affichée sous l'image"
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-text-primary)]">
                Largeur
              </label>
              <select
                value={imgWidth}
                onChange={(e) =>
                  setImgWidth(e.target.value as "100%" | "75%" | "50%")
                }
                className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] px-3 py-2 text-xs"
              >
                <option value="100%">Pleine largeur (100%)</option>
                <option value="75%">Grande (75%)</option>
                <option value="50%">Moyenne (50%)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-text-primary)]">
                Alignement
              </label>
              <select
                value={imgAlign}
                onChange={(e) =>
                  setImgAlign(e.target.value as "center" | "left" | "right")
                }
                className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] px-3 py-2 text-xs"
              >
                <option value="center">Centré</option>
                <option value="left">Gauche</option>
                <option value="right">Droite</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setImageModalOpen(false)}
            >
              Annuler
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={!imgUrl.trim()}
              onClick={insertConfiguredImage}
            >
              Insérer
            </Button>
          </div>
        </div>
      </Modal>

      <MediaPicker
        open={mediaPickerOpen}
        onClose={() => setMediaPickerOpen(false)}
        defaultFolder={folder}
        onSelect={(asset) => {
          setImgUrl(asset.url);
          if (!imgAlt) setImgAlt(asset.altText || asset.filename);
        }}
      />

      {/* CTA Button Modal */}
      <Modal
        open={ctaModalOpen}
        onClose={() => setCtaModalOpen(false)}
        title="Insérer un bouton d'appel à l'action"
        size="sm"
      >
        <div className="space-y-4">
          <Input
            label="Texte du bouton"
            value={ctaLabel}
            onChange={(e) => setCtaLabel(e.target.value)}
            placeholder="Ex: Lire l'article complet"
          />
          <Input
            label="Lien de destination"
            type="url"
            value={ctaUrl}
            onChange={(e) => setCtaUrl(e.target.value)}
            placeholder="https://..."
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCtaModalOpen(false)}
            >
              Annuler
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={!ctaLabel.trim() || !ctaUrl.trim()}
              onClick={() => {
                if (!editor) return;
                const safeLabel = ctaLabel
                  .replace(/&/g, "&amp;")
                  .replace(/</g, "&lt;")
                  .replace(/>/g, "&gt;");
                const safeUrl = ctaUrl.trim().replace(/"/g, "&quot;");
                editor
                  .chain()
                  .focus()
                  .insertContent(
                    `<p style="text-align: center;"><a href="${safeUrl}" class="nl-cta-btn">${safeLabel}</a></p>`
                  )
                  .run();
                setCtaModalOpen(false);
              }}
            >
              Insérer le bouton
            </Button>
          </div>
        </div>
      </Modal>

      {/* Preview Modal */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-secondary)]/50 p-3 backdrop-blur-xs sm:p-4"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="flex max-h-[88dvh] w-full max-w-3xl flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-3.5 sm:px-6">
              <h3 className="ds-h4">Aperçu du contenu</h3>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="rounded-full p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-subtle)] cursor-pointer"
                aria-label="Fermer l'aperçu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div
              className="tiptap-prose flex-1 overflow-y-auto p-5 sm:p-8"
              dangerouslySetInnerHTML={{
                __html: mode === "html" ? htmlDraft : value,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
