export const siteProfile = {
  name: "Landry Kayoyo",
  fullName: "Ngoy Bahati Kayoyo Landry",
  brandName: "Landry Net",
  title: "Administrateur systèmes & réseaux | Développeur web",
  tagline:
    "Des solutions informatiques et numériques pour accompagner les entreprises et les organisations dans leurs activités.",
  email: "kayoyolandry@gmail.com",
  phone: "+243 906 619 747",
  phoneHref: "tel:+243906619747",
  whatsappNumber: "243906619747",
  whatsappMessage: "Bonjour Landry Net, je vous contacte depuis votre site web.",
  location: "Lubumbashi, RD Congo",
  availabilityStatus: "Disponible pour missions",
  linkedinUrl: "https://cd.linkedin.com/in/landry-kayoyo-48141534b",
  youtubeUrl: "https://www.youtube.com/@LandryNet",
  xUrl: "https://x.com/Landrykayoyo",
  facebookUrl: "https://www.facebook.com/profile.php?id=61596234915347",
  portraitImage: "/images/landry-portrait.jpg",
  heroImage: "/images/landry-hero.jpg",
  logoImage: "/images/landry-net-logo.jpg",
};

export const brands = [
  { name: "XSECURITY", role: "Cybersécurité & Réseaux", city: "Lubumbashi" },
  { name: "CNSS", role: "Systèmes de production", city: "Lubumbashi" },
  { name: "Université Don Bosco", role: "Sciences Informatiques", city: "Lubumbashi" },
  { name: "PayLix", role: "Plateforme Fintech & Web", city: "RDC" },
  { name: "Cisco Networking", role: "Validation académique", city: "Academy" },
];

export interface ServiceItem {
  id: string;
  slug: string;
  tag: string;
  title: string;
  subtitle: string;
  description: string;
  overview: string;
  coverImage: string;
  deliverables: string[];
  benefits: string[];
  relatedCategory?: string;
  icon: "network" | "shield" | "code" | "wrench";
}

export const servicesList: ServiceItem[] = [
  {
    id: "srv-reseaux",
    slug: "systemes-reseaux-infrastructures",
    tag: "Infrastructures",
    title: "Systèmes, réseaux et infrastructures",
    subtitle: "Des infrastructures fiables pour travailler sans interruption.",
    description:
      "Conception de réseaux, installation de serveurs et virtualisation pour assurer une communication fluide et stable entre vos équipements.",
    overview:
      "Une infrastructure informatique mal dimensionnée ralentit toute l'organisation. Nous concevons des réseaux segmentés (VLAN), des serveurs virtualisés haute disponibilité et des interconnexions multi-sites fiables pour garantir la continuité de vos opérations.",
    coverImage: "/images/services/systemes-reseaux.svg",
    deliverables: [
      "Installation et configuration de réseaux",
      "Mise en place et administration de serveurs",
      "Virtualisation et gestion des infrastructures",
      "Configuration et optimisation des équipements",
    ],
    benefits: [
      "Réduction drastique des coupures et congestions réseau",
      "Centralisation des ressources et supervision proactive",
      "Architecture évolutive prête pour la croissance de vos équipes",
    ],
    relatedCategory: "Infrastructures",
    icon: "network",
  },
  {
    id: "srv-cyber",
    slug: "cybersecurite-protection-donnees",
    tag: "Protection",
    title: "Cybersécurité et protection des données",
    subtitle: "Protéger vos systèmes et garder le contrôle de vos données.",
    description:
      "Sécurisation des accès, protection des réseaux et sauvegardes fiables pour prévenir les incidents et limiter les interruptions.",
    overview:
      "Les menaces informatiques touchent toutes les organisations, quelle que soit leur taille. Nous auditons vos points d'exposition, durcissons vos accès distants (VPN, pare-feu, MFA) et déployons des sauvegardes chiffrées et testées selon la règle 3-2-1.",
    coverImage: "/images/services/cybersecurite.jpg",
    deliverables: [
      "Analyse et vérification de la sécurité",
      "Sécurisation des réseaux et des accès",
      "Mise en place de sauvegardes",
      "Protection et gestion des données",
    ],
    benefits: [
      "Protection efficace contre les ransomwares et accès non autorisés",
      "Restauration rapide et vérifiée en cas d'incident matériel",
      "Conformité et maîtrise complète de vos actifs sensibles",
    ],
    relatedCategory: "Cybersécurité",
    icon: "shield",
  },
  {
    id: "srv-web",
    slug: "developpement-web-solutions-numeriques",
    tag: "Solutions numériques",
    title: "Développement web et solutions numériques",
    subtitle: "Des outils numériques pensés pour votre activité.",
    description:
      "Création de sites web, applications et plateformes métier simples à utiliser, fiables et adaptées à votre façon de travailler.",
    overview:
      "Nous développons des plateformes web modernes, rapides et connectées à des bases de données PostgreSQL robustes. Chaque outil est conçu autour de vos processus réels pour remplacer les fichiers dispersés par une interface claire et sécurisée.",
    coverImage: "/images/services/developpement-web.svg",
    deliverables: [
      "Conception de sites web",
      "Développement d'applications web",
      "Création de plateformes métier",
      "Conception et gestion de bases de données",
    ],
    benefits: [
      "Interface sur mesure adaptée au terrain et au mobile",
      "Données centralisées, fiables et traçables en temps réel",
      "Code maintenable et performant basé sur TypeScript et Next.js",
    ],
    relatedCategory: "Ingénierie Web",
    icon: "code",
  },
  {
    id: "srv-support",
    slug: "support-maintenance-informatique",
    tag: "Accompagnement",
    title: "Support et maintenance informatique",
    subtitle: "Un accompagnement technique quand vous en avez besoin.",
    description:
      "Diagnostic, dépannage et entretien de vos équipements pour résoudre rapidement les pannes et maintenir vos outils opérationnels.",
    overview:
      "Un parc informatique performant exige un suivi régulier. Nous intervenons en maintenance préventive et corrective pour diagnostiquer les pannes matérielles ou logicielles, optimiser vos postes et assister vos collaborateurs au quotidien.",
    coverImage: "/images/services/support-maintenance.jpg",
    deliverables: [
      "Diagnostic et dépannage informatique",
      "Assistance technique",
      "Maintenance préventive et corrective",
      "Suivi et entretien des équipements",
    ],
    benefits: [
      "Intervention rapide et diagnostic précis sans perte de temps",
      "Allongement de la durée de vie de votre matériel",
      "Interlocuteur unique et réactif pour vos équipes",
    ],
    icon: "wrench",
  },
];

export const aboutContent = {
  eyebrow: "À propos · Landry Net",
  titleLead: "Concevoir simple,",
  titleAccent: "bâtir fiable.",
  intro:
    "Des infrastructures réseaux stables, des systèmes protégés et des outils web clairs pour vos équipes.",
  principles: [
    {
      title: "Comprendre avant d'agir",
      text: "Identifier clairement les enjeux opérationnels et les contraintes de chaque organisation avant de bâtir.",
    },
    {
      title: "Solutions sur mesure",
      text: "Déployer des architectures cohérentes, dimensionnées pour vos besoins réels et faciles à faire évoluer.",
    },
    {
      title: "Exigence de fiabilité",
      text: "Livrer des systèmes sécurisés, documentés et résilients pour garantir la continuité de vos activités.",
    },
  ],
  founderParagraphs: [
    "À travers Landry Net, j'accompagne les entreprises et organisations pour bâtir des environnements informatiques fiables, protégés et adaptés à leurs opérations quotidiennes.",
    "De l'architecture réseau à la cybersécurité en passant par le développement d'applications web sur mesure, chaque intervention privilégie la clarté, la performance et la pérennité.",
  ],
};

export const skillsList = [
  {
    category: "Systèmes",
    items: ["Windows Server", "Linux / Ubuntu", "Virtualisation", "Haute disponibilité"],
  },
  {
    category: "Réseaux",
    items: ["Architecture LAN / VLAN", "Adressage IP", "Routage & pare-feu", "Supervision"],
  },
  {
    category: "Cybersécurité",
    items: ["Durcissement systèmes", "Gestion des accès", "Sauvegardes immuables", "Continuité d'activité"],
  },
  {
    category: "Ingénierie web",
    items: ["TypeScript & Next.js", "Applications métiers", "API & PostgreSQL", "Déploiement sécurisé"],
  },
];

export const experiencesFallback = [
  {
    role: "Fondateur & Consultant Principal IT",
    organization: "Landry Net",
    location: "Lubumbashi, RD Congo",
    period: "2023 — Présent",
    description:
      "Accompagnement des PME et institutions en architecture réseau, cybersécurité opérationnelle et développement d'outils numériques.",
    highlights: [
      "Audit et sécurisation d'infrastructures critiques",
      "Développement d'applications web full-stack avec PostgreSQL",
    ],
  },
  {
    role: "Spécialiste Cybersécurité & Réseaux",
    organization: "XSECURITY",
    location: "Lubumbashi",
    period: "2022 — 2025",
    description:
      "Déploiement de solutions de sécurité périmétrique, segmentation réseau et protection des systèmes d'information.",
    highlights: [
      "Mise en place de pare-feu et tunnels VPN sécurisés",
      "Supervision et réponse aux incidents",
    ],
  },
];
