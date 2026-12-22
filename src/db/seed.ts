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
    await db.insert(articles).values([
      {
        slug: "architecture-reseau-segmentee-pme-rdc",
        title: "Pourquoi segmenter votre réseau d'entreprise avant qu'il ne soit trop tard",
        category: "Réseaux & Sécurité",
        excerpt:
          "Un réseau plat expose chaque poste à la moindre compromission. Voici comment structurer vos VLANs sans bloquer vos équipes.",
        content: `La majorité des incidents critiques que j'audite dans les PME proviennent d'un même point faible : un réseau plat où serveurs, postes utilisateurs, caméras IP et invités partagent le même domaine de diffusion.\n\n### 1. Isoler par niveau de criticité\nSéparez au minimum : Administration/Serveurs, Utilisateurs métiers, IoT/Caméras et Réseau Invités. Chaque VLAN dispose de ses propres règles de pare-feu.\n\n### 2. Appliquer le moindre privilège\nUn poste comptable n'a pas besoin de communiquer directement avec le contrôleur des caméras ou les autres postes en SMB. Bloquer les flux latéraux stoppe la propagation des ransomwares.\n\n### 3. Documenter et superviser\nUne bonne architecture reste simple à maintenir : adressage logique, étiquetage clair et alertes automatiques en cas de saturation ou de perte de lien.`,
        readTime: "4 min",
        coverImage: "/images/articles/segmentation-reseau.png",
        featured: true,
        published: true,
      },
      {
        slug: "regle-3-2-1-sauvegardes-entreprises",
        title: "Sauvegardes en entreprise : passer de la copie manuelle à la résilience 3-2-1",
        category: "Continuité",
        excerpt:
          "Copier ses fichiers sur un disque dur externe au bureau ne suffit plus. Retour sur une stratégie de sauvegarde réellement fiable.",
        content: `Une sauvegarde qui n'a jamais été testée en restauration n'est qu'une illusion de sécurité. Trop d'organisations découvrent leurs fichiers corrompus le jour où un disque lâche ou qu'un chiffrement malveillant survient.\n\n### La règle 3-2-1 expliquée simplement\n- **3 copies** de vos données (production + 2 sauvegardes)\n- **2 supports différents** (ex: NAS local + stockage distant/cloud chiffré)\n- **1 copie hors-site** et déconnectée logiquement (immuable)\n\n### L'automatisation avant tout\nEn éliminant l'intervention humaine quotidienne grâce à des tâches planifiées vérifiées, vous garantissez la continuité de votre activité même en cas d'imprévu majeur.`,
        readTime: "3 min",
        coverImage: "/images/articles/regle-sauvegarde-321.png",
        featured: true,
        published: true,
      },
      {
        slug: "postgresql-coeur-applications-metier",
        title: "Pourquoi je choisis PostgreSQL pour les applications métier critiques",
        category: "Ingénierie Web",
        excerpt:
          "Fiabilité transactionnelle, intégrité des données et performances durables : les raisons concrètes d'un choix d'architecture éprouvé.",
        content: `Lorsqu'une entreprise passe d'outils dispersés à une application web centralisée, la base de données devient la colonne vertébrale de son activité.\n\n### Intégrité et rigueur\nPostgreSQL offre des contraintes strictes, des transactions ACID éprouvées et un typage riche (JSONB, index GIN, vues matérialisées) qui évitent les incohérences silencieuses.\n\n### Évolutivité maîtrisée\nAssocié à Drizzle ORM et TypeScript, le schéma reste lisible, versionné et auditable — un atout décisif pour la maintenance sur le long terme.`,
        readTime: "4 min",
        coverImage: "/images/articles/segmentation-reseau.png",
        featured: true,
        published: true,
      },
    ]);
    console.log("✓ Articles seeded (3)");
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
