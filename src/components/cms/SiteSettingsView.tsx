"use client";

import { useState, type FormEvent } from "react";
import { KeyRound, Save } from "lucide-react";
import { Alert, Button, Card, ConfirmModal, Input } from "@/components/ui";
import type { SiteProfileRow } from "./types";

interface SiteSettingsViewProps {
  initialProfile: SiteProfileRow | null;
  onNotify: (variant: "success" | "error", msg: string) => void;
}

export function SiteSettingsView({
  initialProfile,
  onNotify,
}: SiteSettingsViewProps) {
  const [profile, setProfile] = useState<SiteProfileRow>(
    initialProfile ?? {
      id: 1,
      name: "Landry Kayoyo",
      fullName: "Landry Kayoyo",
      brandName: "Landry Net",
      title: "Administrateur Systèmes & Réseaux · Cybersécurité · Développeur Web",
      headline: "Infrastructures fiables. Sécurité & solutions web.",
      bio: "",
      email: "kayoyolandry@gmail.com",
      phone: "+243 906 619 747",
      whatsappNumber: "243906619747",
      location: "Lubumbashi, RD Congo",
      linkedinUrl: "",
      youtubeUrl: "",
      xUrl: "",
      facebookUrl: "",
      availabilityStatus: "Disponible pour missions",
      heroImageUrl: "/images/landry-hero.jpg",
      portraitImageUrl: "/images/landry-portrait.jpg",
    }
  );
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  // Admin password change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  async function handlePasswordChange(e: FormEvent) {
    e.preventDefault();
    setPasswordError(null);
    if (!currentPassword || !newPassword) {
      setPasswordError("Veuillez remplir tous les champs.");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("Le nouveau mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("La confirmation ne correspond pas au nouveau mot de passe.");
      return;
    }

    setChangingPassword(true);
    try {
      const res = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Impossible de modifier le mot de passe.");
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      onNotify("success", data.message || "Mot de passe mis à jour.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erreur réseau.";
      setPasswordError(msg);
      onNotify("error", msg);
    } finally {
      setChangingPassword(false);
    }
  }

  async function executeSave() {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "profile", profile }),
      });
      if (!res.ok) throw new Error();
      setConfirmOpen(false);
      onNotify("success", "Paramètres enregistrés.");
    } catch {
      onNotify("error", "Impossible d'enregistrer les paramètres.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setConfirmOpen(true);
      }}
      className="space-y-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="ds-h3">Paramètres du site</h2>
          <p className="ds-caption">
            Gérez vos coordonnées de contact et votre statut de disponibilité.
          </p>
        </div>
        <Button type="submit" size="md" loading={saving} className="w-full sm:w-auto">
          <Save className="h-4 w-4" />
          Enregistrer
        </Button>
      </div>

      <Card className="max-w-2xl p-6 space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
          Coordonnées &amp; Disponibilité
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="E-mail de contact"
            type="email"
            value={profile.email}
            onChange={(e) => setProfile({ ...profile, email: e.target.value })}
          />
          <Input
            label="Téléphone"
            value={profile.phone}
            onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
          />
          <Input
            label="Numéro WhatsApp (sans +)"
            value={profile.whatsappNumber}
            onChange={(e) =>
              setProfile({ ...profile, whatsappNumber: e.target.value })
            }
          />
          <Input
            label="Localisation"
            value={profile.location}
            onChange={(e) => setProfile({ ...profile, location: e.target.value })}
          />
        </div>
        <Input
          label="Statut de disponibilité"
          value={profile.availabilityStatus}
          onChange={(e) =>
            setProfile({ ...profile, availabilityStatus: e.target.value })
          }
        />
      </Card>

      <ConfirmModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        loading={saving}
        confirmVariant="primary"
        confirmLabel="Enregistrer"
        title="Enregistrer les paramètres ?"
        description="Ces modifications seront immédiatement appliquées."
        onConfirm={executeSave}
      />
    </form>

    <Card className="mt-6 max-w-4xl p-6 sm:p-8">
      <div className="mb-5 flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
          <KeyRound className="h-4 w-4" />
        </div>
        <div>
          <h3 className="ds-h4">Sécurité &amp; Mot de passe administrateur</h3>
          <p className="ds-caption">
            Modifiez le mot de passe de connexion à votre espace d&apos;administration.
          </p>
        </div>
      </div>

      <form onSubmit={handlePasswordChange} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            label="Mot de passe actuel"
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="••••••••"
          />
          <Input
            label="Nouveau mot de passe (min. 8 car.)"
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="••••••••"
          />
          <Input
            label="Confirmer le nouveau mot de passe"
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>

        {passwordError && <Alert variant="error">{passwordError}</Alert>}

        <div className="flex justify-end">
          <Button type="submit" variant="outline" loading={changingPassword}>
            <KeyRound className="h-4 w-4" />
            Mettre à jour le mot de passe
          </Button>
        </div>
      </form>
    </Card>
  </>
  );
}
