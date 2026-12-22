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

export interface ServiceMethodStep {
  step: string;
  title: string;
  detail: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  tag: string;
  title: string;
  subtitle: string;
  description: string;
  overview: string;
  approach: string;
  coverImage: string;
  deliverables: string[];
  benefits: string[];
  methodology: ServiceMethodStep[];
  useCases: string[];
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
      "Une infrastructure informatique mal dimensionnée ralentit toute l'organisation : coupures Wi-Fi répétées, accès lents aux fichiers partagés ou pannes serveur bloquantes. Nous concevons des réseaux locaux segmentés (VLAN), des serveurs virtualisés haute disponibilité et des interconnexions multi-sites fiables.",
    approach:
      "Chaque déploiement repose sur une topologie claire, un adressage IP documenté et une redondance adaptée à vos contraintes terrain (multi-WAN, onduleurs, supervision en temps réel), afin que vos équipes travaillent sans friction au quotidien.",
    coverImage: "/images/services/systemes-reseaux.svg",
    deliverables: [
      "Architecture réseau segmentée (LAN, VLAN, Wi-Fi d'entreprise)",
      "Installation et administration de serveurs Windows / Linux",
      "Virtualisation (Proxmox, VMware, Hyper-V) et stockage centralisé",
      "Interconnexion VPN multi-sites et basculement automatique (Failover)",
      "Documentation complète du câblage, des plages IP et des accès",
    ],
    benefits: [
      "Réduction nette des coupures et congestions réseau",
      "Ressources centralisées, sauvegardables et faciles à superviser",
      "Architecture évolutive prête pour l'arrivée de nouveaux postes ou sites",
    ],
    methodology: [
      {
        step: "01",
        title: "Audit de l'existant",
        detail: "Cartographie des équipements, analyse des goulots d'étranglement et évaluation des besoins de charge.",
      },
      {
        step: "02",
        title: "Architecture & Segmentation",
        detail: "Séparation des flux (serveurs, bureautique, IoT/caméras, invités) et dimensionnement de la redondance.",
      },
      {
        step: "03",
        title: "Déploiement & Recette",
        detail: "Installation sans interruption majeure, tests de bascule et remise d'un dossier technique complet.",
      },
    ],
    useCases: [
      "PME en croissance souhaitant structurer son réseau",
      "Entreprise multi-sites (siège + entrepôt ou agences)",
      "Clinique, école ou institution nécessitant un réseau stable",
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
      "Les ransomwares, le vol d'identifiants et les erreurs de manipulation touchent toutes les organisations, quelle que soit leur taille. Nous auditons vos points d'exposition, durcissons vos pare-feu et accès distants (VPN, MFA), et isolons les flux latéraux pour contenir tout incident.",
    approach:
      "La protection technique s'accompagne d'une véritable stratégie de reprise d'activité : mise en place de sauvegardes automatisées, chiffrées et immuables selon la règle 3-2-1-1-0, avec tests réguliers de restauration.",
    coverImage: "/images/services/cybersecurite.jpg",
    deliverables: [
      "Audit de sécurité réseau, postes et comptes à privilèges",
      "Durcissement pare-feu, filtrage des flux et accès VPN + MFA",
      "Déploiement de sauvegardes automatisées 3-2-1-1-0 (NAS + hors-site)",
      "Chiffrement des données sensibles et gestion des droits d'accès",
      "Plan de reprise d'activité (PRA) et tests de restauration documentés",
    ],
    benefits: [
      "Surface d'attaque fortement réduite contre les ransomwares et intrusions",
      "Capacité de restauration rapide et vérifiée en cas de sinistre",
      "Maîtrise claire de qui accède à quelles données dans l'organisation",
    ],
    methodology: [
      {
        step: "01",
        title: "Diagnostic des vulnérabilités",
        detail: "Revue des ports exposés, des droits Active Directory / locaux et de l'état réel des sauvegardes.",
      },
      {
        step: "02",
        title: "Durcissement & Cloisonnement",
        detail: "Application du moindre privilège, fermeture des services inutiles et sécurisation des accès distants.",
      },
      {
        step: "03",
        title: "Sauvegarde & Tests de reprise",
        detail: "Automatisation des copies immuables et validation pratique du délai de restauration.",
      },
    ],
    useCases: [
      "Protection des dossiers financiers, RH ou médicaux",
      "Sécurisation du télétravail et des accès distants",
      "Mise en conformité et prévention post-incident",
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
      "Beaucoup d'entreprises perdent du temps entre fichiers Excel dispersés, validations manuelles et outils génériques mal adaptés. Nous concevons des plateformes web sur mesure, rapides et sécurisées, appuyées sur Next.js, TypeScript et PostgreSQL.",
    approach:
      "Chaque interface est pensée pour vos équipes réelles (bureau comme mobile), avec des workflows simples, des rôles utilisateurs clairs, une base de données relationnelle rigoureuse et un hébergement optimisé pour la performance et le SEO.",
    coverImage: "/images/services/developpement-web.svg",
    deliverables: [
      "Sites vitrines professionnels rapides et optimisés SEO",
      "Applications web métier (gestion, facturation, suivi, portails clients)",
      "Conception d'API sécurisées et bases de données PostgreSQL",
      "Espaces d'administration sur mesure avec gestion des droits",
      "Déploiement continu, certificat SSL et supervision de disponibilité",
    ],
    benefits: [
      "Outil ergonomique parfaitement aligné sur vos processus internes",
      "Données centralisées, fiables et accessibles en temps réel sur mobile et PC",
      "Base technique moderne, maintenable et sans verrouillage propriétaire",
    ],
    methodology: [
      {
        step: "01",
        title: "Cadrage métier",
        detail: "Analyse de vos processus actuels, définition des écrans clés et modélisation des données.",
      },
      {
        step: "02",
        title: "Développement itératif",
        detail: "Construction de l'interface, des API et des tests avec démonstrations régulières sur environnement de prévisualisation.",
      },
      {
        step: "03",
        title: "Mise en ligne & Prise en main",
        detail: "Déploiement sécurisé en production, formation de vos utilisateurs et suivi post-lancement.",
      },
    ],
    useCases: [
      "Digitalisation de processus internes (stocks, demandes, suivi)",
      "Lancement d'une plateforme de services, marketplace ou portail client",
      "Refonte d'un site institutionnel avec CMS intégré",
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
      "Un parc informatique sans suivi finit par accumuler lenteurs, pannes matérielles et failles logicielles. Nous assurons la maintenance préventive et corrective de vos postes de travail, imprimantes réseau, serveurs et logiciels bureautiques.",
    approach:
      "Nous privilégions la clarté et la réactivité : diagnostic méthodique, intervention sur site ou à distance, suivi des mises à jour critiques et conseil objectif avant tout renouvellement matériel.",
    coverImage: "/images/services/support-maintenance.jpg",
    deliverables: [
      "Diagnostic matériel et logiciel approfondi sur postes et serveurs",
      "Assistance technique à distance et interventions sur site",
      "Maintenance préventive (nettoyage, mises à jour OS, vérification disques)",
      "Préparation et déploiement standardisé de nouveaux postes de travail",
      "Suivi de parc et recommandations d'évolution matérielle",
    ],
    benefits: [
      "Résolution rapide des incidents bloquants pour vos collaborateurs",
      "Allongement concret de la durée de vie de votre parc informatique",
      "Interlocuteur unique qui connaît déjà votre environnement technique",
    ],
    methodology: [
      {
        step: "01",
        title: "Prise en charge & Diagnostic",
        detail: "Identification rapide de la cause racine (matérielle, réseau ou logicielle) sans bricolage.",
      },
      {
        step: "02",
        title: "Résolution & Sécurisation",
        detail: "Correction durable du problème, mise à jour du système et vérification des sauvegardes.",
      },
      {
        step: "03",
        title: "Prévention continue",
        detail: "Contrôles périodiques programmés pour anticiper l'usure matérielle et éviter les arrêts imprévus.",
      },
    ],
    useCases: [
      "PME sans service informatique interne dédié",
      "Remise à niveau d'un parc informatique ralenti ou instable",
      "Accompagnement récurrent de équipes bureautiques et direction",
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
