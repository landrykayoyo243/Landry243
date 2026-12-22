interface LandrySignatureProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

const fontSizes = {
  sm: "26px",
  md: "34px",
  lg: "40px",
};

/**
 * Signature cursive officielle de Landry Net.
 * Réutilisable dans les articles, newsletters, e-mails et pages publiques.
 */
export function LandrySignature({
  className = "",
  size = "lg",
}: LandrySignatureProps) {
  return (
    <div
      className={`w-full py-3 text-right select-none ${className}`.trim()}
      style={{ textAlign: "right", padding: "12px 0" }}
    >
      <span
        style={{
          fontFamily: "'Segoe Script', 'Brush Script MT', cursive",
          fontSize: fontSizes[size],
          fontWeight: 600,
          fontStyle: "italic",
          letterSpacing: "-1.5px",
          color: "#1a4bff",
          textShadow: "1px 1px 1px rgba(26,75,255,0.12)",
          display: "inline-block",
        }}
      >
        Landry Net
      </span>
    </div>
  );
}

/** Signature HTML réutilisable pour les e-mails (contact, newsletters, notifications). */
export const EMAIL_SIGNATURE_HTML = `
<div style="margin-top:28px;padding-top:16px;border-top:1px solid #e5e7eb;">
  <span style="font-family:'Segoe Script','Brush Script MT',cursive;font-size:28px;font-weight:600;font-style:italic;letter-spacing:-0.5px;color:#1a4bff;display:inline-block;line-height:1.15;">
    Landry Net
  </span>
  <p style="margin:4px 0 0;font-size:13px;color:#64748b;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    Landry Kayoyo
  </p>
</div>`;
