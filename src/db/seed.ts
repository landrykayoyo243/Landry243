import bcrypt from "bcryptjs";
import { db } from "./index";
import {
  siteProfile,
  projects,
  articles,
  contactMessages,
  newsletterSubscribers,
  adminUsers,
} from "./schema";
import { eq } from "drizzle-orm";
import { migrateRealProjects } from "./migrate-real-projects";
import { migrateRealArticles } from "./migrate-real-articles";

async function seed() {
  console.log("Seeding PostgreSQL database landry_portfolio...");

  // 1. Admin user
  const adminEmail = process.env.ADMIN_EMAIL || "landrykayoyo243@gmail.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "LandryAdmin@2025!";
  const existingAdmin = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.email, adminEmail));

  if (existingAdmin.length === 0) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await db.insert(adminUsers).values({
      email: adminEmail,
      name: "Landry Kayoyo",
      passwordHash,
    });
    console.log("✓ Admin user created:", adminEmail);
  }

  // 2. Site Profile
  const existingProfile = await db.select().from(siteProfile);
  if (existingProfile.length === 0) {
    await db.insert(siteProfile).values({
      name: "Landry Kayoyo",
      fullName: "Ngoy Bahati Kayoyo Landry",
      brandName: "Landry Net",
      title: "Administrateur Systèmes & Réseaux • Cybersécurité • Développeur Web",
      headline:
        "J'architecte des infrastructures résilientes et des plateformes numériques fiables.",
      bio: "Basé à Lubumbashi, j'accompagne les entreprises et institutions dans la conception d'infrastructures réseau haute disponibilité, la sécurisation de leurs systèmes critiques et le développement d'applications web sur mesure.",
      email: "kayoyolandry@gmail.com",
      phone: "+243 906 619 747",
      whatsappNumber: "243906619747",
      location: "Lubumbashi, RD Congo",
      linkedinUrl: "https://cd.linkedin.com/in/landry-kayoyo-48141534b",
      youtubeUrl: "https://www.youtube.com/@LandryNet",
      xUrl: "https://x.com/Landrykayoyo",
      facebookUrl: "https://www.facebook.com/profile.php?id=61596234915347",
      availabilityStatus: "Disponible pour missions & conseil",
      heroImageUrl: "/images/landry-hero.jpg",
      portraitImageUrl: "/images/landry-portrait.jpg",
    });
    console.log("✓ Site profile seeded");
  }

  // 3. Projects
  const existingProjects = await db.select().from(projects);
  if (existingProjects.length === 0) {
    await migrateRealProjects();
  }

  // 5. Articles / Insights
  const existingArticles = await db.select().from(articles);
  if (existingArticles.length === 0) {
    await migrateRealArticles();
  }

  // 5. Sample Contact Messages (Test Data)
  const existingMessages = await db.select().from(contactMessages);
  if (existingMessages.length === 0) {
    await db.insert(contactMessages).values([
      {
        fullName: "Jean-Marc Kabongo",
        email: "jmkabongo@entreprise-cd.com",
        organization: "Katanga Logistics SARL",
        serviceType: "Infrastructures & Réseaux",
        subject: "Interconnexion sécurisée de 2 agences à Lubumbashi",
        message:
          "Bonjour Landry, nous souhaitons relier notre siège et notre entrepôt via un VPN fiable avec redondance internet. Pouvons-nous planifier un audit cette semaine ?",
        status: "new",
        emailSent: true,
      },
      {
        fullName: "Clarisse Mwamba",
        email: "c.mwamba@clinique-espoir.org",
        organization: "Clinique Espoir",
        serviceType: "Cybersécurité & Audit",
        subject: "Sécurisation des dossiers patients et sauvegardes",
        message:
          "Nous cherchons un accompagnement pour sécuriser notre serveur local et automatiser des sauvegardes chiffrées.",
        status: "read",
        emailSent: true,
      },
    ]);
    console.log("✓ Test contact messages seeded (2)");
  }

  // 8. Sample Newsletter Subscribers
  const existingSubs = await db.select().from(newsletterSubscribers);
  if (existingSubs.length === 0) {
    await db.insert(newsletterSubscribers).values([
      { email: "tech.lubumbashi@example.com", active: true },
      { email: "direction@katangatech.example.com", active: true },
    ]);
    console.log("✓ Test newsletter subscribers seeded (2)");
  }

  console.log("✅ Seed completed successfully!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
