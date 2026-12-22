"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  CalendarClock,
  Eye,
  Monitor,
  Save,
  Send,
  SlidersHorizontal,
  Smartphone,
  TestTube2,
  X,
} from "lucide-react";
import {
  Alert,
  Badge,
  Button,
  Card,
  ConfirmModal,
  Input,
  Modal,
  Select,
  Textarea,
} from "@/components/ui";
import { ContentEditor } from "@/components/cms/ContentEditor";
import { LandrySignature } from "@/components/LandrySignature";
import type {
  NewsletterCampaignRow,
  NewsletterSettingsData,
} from "./types";

interface NewsletterCampaignEditorProps {
  initial: NewsletterCampaignRow | null;
  settings: NewsletterSettingsData;
  activeSubscribersCount: number;
  onCancel: () => void;
  onSaved: (
    campaign: NewsletterCampaignRow,
    mode: "stay" | "close" | "sent"
  ) => void;
  onNotify: (variant: "success" | "error", text: string) => void;
}

function toLocalInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function NewsletterCampaignEditor({
  initial,
  settings,
  activeSubscribersCount,
  onCancel,
  onSaved,
  onNotify,
}: NewsletterCampaignEditorProps) {
  const [campaignId, setCampaignId] = useState<number | null>(
    initial?.id ?? null
  );
  const [name, setName] = useState(initial?.name ?? "");
  const [subject, setSubject] = useState(initial?.subject ?? "");
  const [preheader, setPreheader] = useState(initial?.preheader ?? "");
  const [content, setContent] = useState(initial?.content ?? "");
  const [senderName, setSenderName] = useState(
    initial?.senderName || settings.senderName
  );
  const [senderEmail, setSenderEmail] = useState(
    initial?.senderEmail || settings.senderEmail
  );
  const [replyTo, setReplyTo] = useState(initial?.replyTo || settings.replyTo);
  const [audience, setAudience] = useState(initial?.audience || "active");
  const [status, setStatus] = useState(initial?.status || "draft");

  const [saving, setSaving] = useState(false);
  const [saveState, setSaveState] = useState<
    "idle" | "saving" | "saved" | "unsaved"
  >("idle");
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Preview modal
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">(
    "desktop"
  );

  // Test email modal
  const [testModalOpen, setTestModalOpen] = useState(false);
  const [testEmail, setTestEmail] = useState(settings.replyTo || "");
  const [sendingTest, setSendingTest] = useState(false);

  // Schedule modal
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [scheduleError, setScheduleError] = useState<string | null>(null);
  const [scheduleDateTime, setScheduleDateTime] = useState(() => {
    if (initial?.scheduledAt) {
      return toLocalInputValue(new Date(initial.scheduledAt));
    }
    return toLocalInputValue(new Date(Date.now() + 2 * 60 * 60 * 1000));
  });

  // Real send confirmation
  const [sendConfirmOpen, setSendConfirmOpen] = useState(false);
  const [sendingCampaign, setSendingCampaign] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isReadOnly = status === "sent" || status === "sending";

  const contentDiagnostics = useMemo(() => {
    const imgMatches = content.match(/<img\b/gi) || [];
    const linkMatches = content.match(/<a\b[^>]*href=/gi) || [];
    return {
      images: imgMatches.length,
      links: linkMatches.length,
      hasSubject: subject.trim().length >= 2,
      hasBody: content.replace(/<[^>]+>/g, "").trim().length > 0,
    };
  }, [content, subject]);

  useEffect(() => {
    setSaveState("unsaved");
  }, [name, subject, preheader, content, senderName, senderEmail, replyTo]);

  async function persistCampaign(
    targetStatus?: "draft" | "scheduled",
    scheduledIso?: string | null,
    stayOnPage = true
  ): Promise<NewsletterCampaignRow | null> {
    const effectiveSubject = subject.trim();
    const effectiveName = name.trim() || effectiveSubject;
    if (!effectiveSubject || effectiveSubject.length < 2) {
      const msg = "L'objet de l'e-mail est obligatoire (2 caractères minimum).";
      setError(msg);
      onNotify("error", msg);
      return null;
    }
    if (!name.trim()) {
      setName(effectiveName);
    }

    setSaving(true);
    setSaveState("saving");
    setError(null);

    try {
      const payload = {
        name: effectiveName,
        subject: effectiveSubject,
        preheader: preheader.trim(),
        content,
        senderName: senderName.trim() || settings.senderName,
        senderEmail: senderEmail.trim() || settings.senderEmail,
        replyTo: replyTo.trim() || settings.replyTo,
        audience: audience as "active",
        status: targetStatus ?? (status === "scheduled" ? "scheduled" : "draft"),
        ...(scheduledIso !== undefined ? { scheduledAt: scheduledIso } : {}),
      };

      const res = await fetch(
        campaignId
          ? `/api/admin/newsletter/campaigns/${campaignId}`
          : "/api/admin/newsletter/campaigns",
        {
          method: campaignId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        campaign?: NewsletterCampaignRow;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.campaign) {
        throw new Error(data.error || "Impossible d'enregistrer la campagne.");
      }

      setCampaignId(data.campaign.id);
      setStatus(data.campaign.status);
      setSaveState("saved");
      setLastSavedAt(
        new Date().toLocaleTimeString("fr-FR", {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
      onSaved(data.campaign, stayOnPage ? "stay" : "close");
      return data.campaign;
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Erreur d'enregistrement.";
      setError(msg);
      setSaveState("unsaved");
      onNotify("error", msg);
      return null;
    } finally {
      setSaving(false);
    }
  }

  async function handleSendTest() {
    if (!testEmail.trim()) return;
    setSendingTest(true);
    try {
      const saved = await persistCampaign(undefined, undefined, true);
      if (!saved) return;

      const res = await fetch(
        `/api/admin/newsletter/campaigns/${saved.id}/send`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "test", testEmail: testEmail.trim() }),
        }
      );
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Échec de l'envoi de test.");
      }
      setTestModalOpen(false);
      onNotify("success", data.message || "E-mail de test envoyé !");
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Impossible d'envoyer le test."
      );
    } finally {
      setSendingTest(false);
    }
  }

  async function handleScheduleConfirm() {
    setScheduleError(null);
    if (!scheduleDateTime) {
      setScheduleError("Veuillez choisir une date et une heure d'envoi.");
      return;
    }
    const chosen = new Date(scheduleDateTime);
    if (Number.isNaN(chosen.getTime()) || chosen <= new Date()) {
      setScheduleError("La date et l'heure doivent être dans le futur.");
      return;
    }
    if (!subject.trim() || subject.trim().length < 2) {
      setScheduleError("Veuillez d'abord saisir l'objet de l'e-mail.");
      return;
    }
    const iso = chosen.toISOString();
    const saved = await persistCampaign("scheduled", iso, false);
    if (saved) {
      setScheduleModalOpen(false);
      onNotify("success", "Campagne programmée avec succès.");
    } else {
      setScheduleError("Impossible de programmer la campagne. Vérifiez les champs.");
    }
  }

  async function handleSendNow() {
    setSendingCampaign(true);
    try {
      const saved = await persistCampaign("draft", null, true);
      if (!saved) return;

      const res = await fetch(
        `/api/admin/newsletter/campaigns/${saved.id}/send`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "send" }),
        }
      );
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Échec de l'envoi de la campagne.");
      }
      setSendConfirmOpen(false);
      onNotify("success", data.message || "Campagne envoyée !");
      onSaved({ ...saved, status: "sent" }, "sent");
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Erreur lors de l'envoi."
      );
    } finally {
      setSendingCampaign(false);
    }
  }

  const campaignSidebarContent = (
    <div className="space-y-4">
      <Card className="space-y-4 p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
            Paramètres de campagne
          </h3>
          <Badge variant={status === "sent" ? "success" : "accent"}>
            {status}
          </Badge>
        </div>

        <Input
          label="Nom interne *"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex: Newsletter #12 — Cybersécurité"
          disabled={isReadOnly}
        />

        <Select
          label="Audience destinataire"
          value={audience}
          onChange={(e) => setAudience(e.target.value)}
          disabled={isReadOnly}
        >
          <option value="active">
            Abonnés actifs ({activeSubscribersCount})
          </option>
        </Select>

        <Input
          label="Nom de l'expéditeur"
          value={senderName}
          onChange={(e) => setSenderName(e.target.value)}
          disabled={isReadOnly}
        />

        <Input
          label="E-mail d'expédition"
          type="email"
          value={senderEmail}
          onChange={(e) => setSenderEmail(e.target.value)}
          disabled={isReadOnly}
        />

        <Input
          label="Adresse de réponse (Reply-To)"
          type="email"
          value={replyTo}
          onChange={(e) => setReplyTo(e.target.value)}
          disabled={isReadOnly}
        />
      </Card>

      <Card className="space-y-2.5 p-5">
        <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
          Vérification avant envoi
        </h3>
        <ul className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
          <li>
            Objet renseigné :{" "}
            <strong className="text-[var(--color-text-primary)]">
              {contentDiagnostics.hasSubject ? "Oui" : "Non"}
            </strong>
          </li>
          <li>
            Contenu rédigé :{" "}
            <strong className="text-[var(--color-text-primary)]">
              {contentDiagnostics.hasBody ? "Oui" : "Vide"}
            </strong>
          </li>
          <li>
            Liens détectés :{" "}
            <strong className="text-[var(--color-text-primary)]">
              {contentDiagnostics.links}
            </strong>
          </li>
          <li>
            Images insérées :{" "}
            <strong className="text-[var(--color-text-primary)]">
              {contentDiagnostics.images}
            </strong>
          </li>
          <li>
            Lien de désabonnement :{" "}
            <strong className="text-[var(--color-success)]">
              Inclus automatiquement
            </strong>
          </li>
        </ul>
      </Card>
    </div>
  );

  return (
    <div className="min-w-0 space-y-5">
      {/* Top Action Bar */}
      <Card className="space-y-3.5 p-4 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:space-y-0 sm:px-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Button type="button" variant="outline" size="sm" onClick={onCancel}>
              <ArrowLeft className="h-3.5 w-3.5" />
              Retour
            </Button>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold text-[var(--color-text-primary)]">
                {campaignId ? "Modifier la newsletter" : "Nouvelle newsletter"}
              </h2>
              <p className="truncate text-xs text-[var(--color-text-muted)]">
                {activeSubscribersCount} abonné(s) actif(s)
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setDrawerOpen(true)}
            className="shrink-0 lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--color-primary)]" />
            Paramètres
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setPreviewOpen(true)}
            className="w-full justify-center sm:w-auto"
          >
            <Eye className="h-3.5 w-3.5" />
            Prévisualiser
          </Button>
          {!isReadOnly && (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setTestModalOpen(true)}
                className="w-full justify-center sm:w-auto"
              >
                <TestTube2 className="h-3.5 w-3.5" />
                Test
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={saving}
                onClick={() => {
                  persistCampaign("draft", null, true).then((saved) => {
                    if (saved) onNotify("success", "Brouillon enregistré.");
                  });
                }}
                className="w-full justify-center sm:w-auto"
              >
                <Save className="h-3.5 w-3.5" />
                Brouillon
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setScheduleModalOpen(true)}
                className="w-full justify-center sm:w-auto"
              >
                <CalendarClock className="h-3.5 w-3.5" />
                Programmer
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={activeSubscribersCount === 0}
                onClick={() => setSendConfirmOpen(true)}
                className="col-span-2 w-full justify-center sm:col-span-1 sm:w-auto"
              >
                <Send className="h-3.5 w-3.5" />
                Envoyer la newsletter
              </Button>
            </>
          )}
        </div>
      </Card>

      {error && <Alert variant="error">{error}</Alert>}

      <div className="grid items-start gap-5 lg:grid-cols-12">
        {/* Main shared editor column */}
        <div className="min-w-0 space-y-4 lg:col-span-8">
          <Card className="space-y-4 p-5">
            <Input
              label="Objet de l'e-mail *"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Ex: Sécuriser vos sauvegardes d'entreprise en 2026"
              disabled={isReadOnly}
            />
            <Input
              label="Texte d'aperçu (preheader)"
              value={preheader}
              onChange={(e) => setPreheader(e.target.value)}
              placeholder="Phrase courte affichée à côté de l'objet dans la boîte de réception"
              disabled={isReadOnly}
            />
            <p className="text-[11px] text-[var(--color-text-muted)]">
              Personnalisation : écrivez{" "}
              <code className="rounded bg-[var(--color-bg-subtle)] px-1.5 py-0.5 font-semibold text-[var(--color-primary)]">
                @user
              </code>{" "}
              dans l&apos;objet ou le texte (ex. : <em>Bonjour @user,</em>) pour
              afficher automatiquement le nom de chaque abonné.
            </p>
          </Card>

          <ContentEditor
            value={content}
            onChange={setContent}
            placeholder="Rédigez votre newsletter ici (titres, paragraphes, images, boutons d'action)..."
            saveState={saveState}
            lastSavedAt={lastSavedAt}
            folder="articles"
            allowCtaButton
          />
        </div>

        {/* Desktop Right Configuration Panel */}
        <div className="hidden min-w-0 lg:col-span-4 lg:block">
          {campaignSidebarContent}
        </div>
      </div>

      {/* Mobile/Tablet Slide-Over Drawer for Campaign Settings */}
      <div
        onClick={() => setDrawerOpen(false)}
        aria-hidden={!drawerOpen}
        className={`fixed inset-0 z-50 bg-[var(--color-secondary)]/45 backdrop-blur-xs transition-opacity duration-200 lg:hidden ${
          drawerOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        aria-label="Paramètres de campagne"
        aria-hidden={!drawerOpen}
        className={`fixed inset-y-0 right-0 z-50 flex w-[90%] max-w-sm flex-col bg-[var(--color-bg-subtle)] shadow-2xl transition-transform duration-300 ease-out lg:hidden ${
          drawerOpen ? "translate-x-0" : "translate-x-full pointer-events-none"
        }`}
      >
        <div className="flex items-center justify-between border-b border-[var(--color-border)] bg-white px-5 py-4">
          <span className="text-sm font-semibold text-[var(--color-text-primary)]">
            Paramètres de campagne
          </span>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-subtle)] cursor-pointer"
            aria-label="Fermer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">{campaignSidebarContent}</div>
      </aside>

      {/* Preview Modal (Desktop & Mobile) */}
      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Prévisualisation de la newsletter"
        size="xl"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3">
            <div className="text-xs text-[var(--color-text-secondary)]">
              <strong>Objet :</strong>{" "}
              {(subject || "(Sans objet)").replace(/@user\b/gi, "Jean")}{" "}
              {preheader && (
                <span className="text-[var(--color-text-muted)]">
                  — {preheader.replace(/@user\b/gi, "Jean")}
                </span>
              )}
            </div>
            <div className="inline-flex rounded-full border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-0.5">
              <button
                type="button"
                onClick={() => setPreviewDevice("desktop")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium cursor-pointer ${
                  previewDevice === "desktop"
                    ? "bg-[var(--color-secondary)] text-white"
                    : "text-[var(--color-text-secondary)]"
                }`}
              >
                <Monitor className="h-3.5 w-3.5" />
                Ordinateur
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice("mobile")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium cursor-pointer ${
                  previewDevice === "mobile"
                    ? "bg-[var(--color-secondary)] text-white"
                    : "text-[var(--color-text-secondary)]"
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                Mobile
              </button>
            </div>
          </div>

          <div className="flex justify-center rounded-[var(--radius-md)] bg-[var(--color-bg-subtle)] p-3 sm:p-5">
            <div
              className={`w-full bg-white p-5 transition-all sm:p-7 ${
                previewDevice === "mobile" ? "max-w-[375px]" : "max-w-[640px]"
              }`}
            >
              {/* Header: Logo + Landry Net */}
              <div className="flex items-center gap-2.5 border-b border-[var(--color-border)] pb-4">
                <img
                  src="/images/landry-net-logo.jpg"
                  alt="Landry Net"
                  className="h-8 w-8 rounded-lg object-cover"
                />
                <span className="text-base font-bold tracking-tight text-[var(--color-secondary)]">
                  Landry <span className="text-[var(--color-primary)]">Net</span>
                </span>
              </div>

              <div className="pt-5">
                <div
                  className="tiptap-prose text-sm text-[var(--color-text-primary)]"
                  dangerouslySetInnerHTML={{
                    __html: (
                      content || "<p>Votre contenu apparaîtra ici...</p>"
                    ).replace(/@user\b/gi, "Jean"),
                  }}
                />
                <div className="mt-6 border-t border-[var(--color-border)] pt-4">
                  <LandrySignature size="sm" className="!text-left !p-0" />
                  <p className="text-xs text-[var(--color-text-secondary)]">
                    Landry Kayoyo
                  </p>
                </div>
              </div>

              <div className="mt-6 border-t border-[var(--color-border)] pt-4 text-xs text-[var(--color-text-secondary)]">
                <p>{settings.footerText}</p>
                <p className="mt-1">{settings.contactInfo}</p>
                <p className="mt-2.5 underline">Se désabonner</p>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* Send Test Email Modal */}
      <Modal
        open={testModalOpen}
        onClose={() => setTestModalOpen(false)}
        title="Envoyer un e-mail de test"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
            L&apos;envoi de test enregistre automatiquement votre brouillon et
            transmet un aperçu marqué <strong>[TEST]</strong> à l&apos;adresse
            ci-dessous.
          </p>
          <Input
            label="Adresse e-mail de test"
            type="email"
            value={testEmail}
            onChange={(e) => setTestEmail(e.target.value)}
            placeholder="votre@email.com"
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setTestModalOpen(false)}
            >
              Annuler
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              loading={sendingTest}
              onClick={handleSendTest}
            >
              Envoyer le test
            </Button>
          </div>
        </div>
      </Modal>

      {/* Schedule Modal */}
      <Modal
        open={scheduleModalOpen}
        onClose={() => {
          setScheduleModalOpen(false);
          setScheduleError(null);
        }}
        title="Programmer l'envoi de la campagne"
        size="sm"
      >
        <div className="space-y-4">
          <Input
            label="Date et heure d'envoi"
            type="datetime-local"
            value={scheduleDateTime}
            onChange={(e) => {
              setScheduleDateTime(e.target.value);
              setScheduleError(null);
            }}
          />
          {scheduleError && <Alert variant="error">{scheduleError}</Alert>}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setScheduleModalOpen(false);
                setScheduleError(null);
              }}
            >
              Annuler
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              loading={saving}
              onClick={handleScheduleConfirm}
            >
              Confirmer la programmation
            </Button>
          </div>
        </div>
      </Modal>

      {/* Final Real Send Confirmation Modal */}
      <ConfirmModal
        open={sendConfirmOpen}
        onClose={() => setSendConfirmOpen(false)}
        onConfirm={handleSendNow}
        loading={sendingCampaign}
        confirmVariant="primary"
        title="Confirmer l'envoi de la newsletter"
        confirmLabel={`Envoyer à ${activeSubscribersCount} abonné(s)`}
        description={`Campagne : "${name || "Sans nom"}" · Objet : "${
          subject || "Sans objet"
        }". Cette action va envoyer l'e-mail immédiatement à tous les abonnés actifs (${activeSubscribersCount} destinataire(s)).`}
      />
    </div>
  );
}
