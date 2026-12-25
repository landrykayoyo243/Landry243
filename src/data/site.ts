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
    subtitle: "Des installations fiables pour travailler sans interruption.",
    description:
      "Mise en place de réseaux d'entreprise, de serveurs et de solutions de connexion stables pour permettre à vos équipes de travailler efficacement au quotidien.",
    overview:
      "Un réseau mal organisé ralentit toute l'entreprise : coupures Wi-Fi répétées, lenteurs d'accès aux fichiers ou pannes de serveur bloquantes. Nous concevons et installons des infrastructures stables, bien organisées et capables de relier vos bureaux, serveurs et équipements en toute fiabilité.",
    approach:
      "Chaque installation est planifiée avec un schéma clair, des accès bien séparés et des solutions de secours (double connexion internet, onduleurs, suivi en temps réel) afin d'éviter les blocages et de faciliter la maintenance.",
    coverImage: "/images/services/systemes-reseaux.png",
    deliverables: [
      "Réseau local et Wi-Fi d'entreprise structuré et sécurisé (séparation des usages)",
      "Installation et gestion de serveurs Windows et Linux",
      "Virtualisation et centralisation de vos fichiers et applications",
      "Connexion sécurisée entre plusieurs sites avec bascule automatique en cas de coupure",
      "Documentation claire du câblage, des équipements et des accès",
    ],
    benefits: [
      "Moins de coupures et une connexion plus fluide au quotidien",
      "Des données centralisées, plus faciles à sauvegarder et à surveiller",
      "Une installation prête à évoluer avec l'arrivée de nouveaux postes ou bureaux",
    ],
    methodology: [
      {
        step: "01",
        title: "Analyse de l'existant",
        detail: "État des lieux du matériel, repérage des points de lenteur et évaluation de vos besoins.",
      },
      {
        step: "02",
        title: "Conception du réseau",
        detail: "Organisation des différents accès (serveurs, bureaux, caméras, invités) et choix des solutions de secours.",
      },
      {
        step: "03",
        title: "Installation et vérification",
        detail: "Mise en place avec un minimum d'interruption, tests complets et remise de la documentation.",
      },
    ],
    useCases: [
      "PME en croissance qui souhaite structurer son réseau",
      "Entreprise avec plusieurs sites (siège, agences ou entrepôts)",
      "Clinique, école ou institution ayant besoin d'une connexion stable",
    ],
    relatedCategory: "Infrastructures",
    icon: "network",
  },
  {
    id: "srv-cyber",
    slug: "cybersecurite-protection-donnees",
    tag: "Protection",
    title: "Cybersécurité et protection des données",
    subtitle: "Protégez vos systèmes et gardez le contrôle de vos données.",
    description:
      "Sécurisation de vos accès, protection de vos réseaux et mise en place de sauvegardes fiables pour prévenir les pannes, pertes de données et piratages.",
    overview:
      "Les piratages, le vol de mots de passe et les erreurs de manipulation peuvent paralyser n'importe quelle organisation. Nous identifions vos points faibles, sécurisons vos équipements et contrôlons les accès (VPN, double validation) pour réduire les risques au quotidien.",
    approach:
      "La sécurité passe aussi par la capacité à repartir rapidement en cas de problème : nous mettons en place des sauvegardes automatiques, protégées et stockées à plusieurs endroits, avec des tests réguliers pour vérifier que tout se restaure correctement.",
    coverImage: "/images/services/cybersecurite.jpg",
    deliverables: [
      "Audit de sécurité de vos ordinateurs, réseaux et comptes sensibles",
      "Configuration du pare-feu, filtrage du trafic et accès à distance sécurisés",
      "Sauvegardes automatiques et protégées (en local et à distance)",
      "Protection des fichiers sensibles et gestion claire des droits d'accès",
      "Plan de reprise d'activité avec tests de restauration documentés",
    ],
    benefits: [
      "Risques fortement réduits face aux virus, ransomwares et intrusions",
      "Récupération rapide et vérifiée de vos données en cas d'incident",
      "Visibilité claire sur qui peut consulter ou modifier chaque information",
    ],
    methodology: [
      {
        step: "01",
        title: "Diagnostic de sécurité",
        detail: "Vérification des failles visibles, des droits d'accès et de l'état réel de vos sauvegardes.",
      },
      {
        step: "02",
        title: "Sécurisation",
        detail: "Limitation des accès au strict nécessaire, fermeture des failles et protection des connexions à distance.",
      },
      {
        step: "03",
        title: "Sauvegardes et tests",
        detail: "Automatisation des copies de sécurité et vérification pratique des délais de restauration.",
      },
    ],
    useCases: [
      "Protection des dossiers financiers, RH ou médicaux",
      "Sécurisation du télétravail et des accès à distance",
      "Remise en sécurité après un incident informatique",
    ],
    relatedCategory: "Cybersécurité",
    icon: "shield",
  },
  {
    id: "srv-web",
    slug: "developpement-web-solutions-numeriques",
    tag: "Solutions numériques",
    title: "Développement web et solutions numériques",
    subtitle: "Des outils numériques simples et pensés pour votre activité.",
    description:
      "Création de sites web et d'applications de gestion claires, rapides et adaptées à votre façon de travailler.",
    overview:
      "De nombreuses entreprises perdent du temps entre fichiers Excel dispersés, validations manuelles et outils peu adaptés. Nous créons des sites et applications web sur mesure, rapides, fiables et faciles à prendre en main, avec des technologies modernes (Next.js, TypeScript, PostgreSQL).",
    approach:
      "Chaque outil est conçu autour de vos vrais besoins (sur ordinateur comme sur téléphone), avec une navigation intuitive, des rôles utilisateurs bien définis, une base de données fiable et un hébergement optimisé pour la rapidité et la visibilité sur Google.",
    coverImage: "/images/services/developpement-web.png",
    deliverables: [
      "Sites web professionnels rapides, modernes et bien référencés",
      "Applications de gestion sur mesure (stocks, facturation, suivi, portails clients)",
      "Bases de données structurées et interfaces sécurisées",
      "Tableaux de bord d'administration avec gestion des droits par utilisateur",
      "Mise en ligne sécurisée (HTTPS) et suivi de disponibilité",
    ],
    benefits: [
      "Un outil simple qui correspond exactement à votre façon de travailler",
      "Des informations centralisées et accessibles partout, sur PC comme sur mobile",
      "Une solution moderne, évolutive et que vous pouvez faire grandir librement",
    ],
    methodology: [
      {
        step: "01",
        title: "Compréhension du besoin",
        detail: "Étude de vos habitudes de travail, définition des pages clés et organisation des données.",
      },
      {
        step: "02",
        title: "Création progressive",
        detail: "Développement de l'application avec des présentations régulières pour valider chaque étape.",
      },
      {
        step: "03",
        title: "Mise en ligne et formation",
        detail: "Déploiement sécurisé, prise en main avec vos équipes et suivi après le lancement.",
      },
    ],
    useCases: [
      "Remplacement des fichiers manuels par un outil de gestion interne",
      "Lancement d'une plateforme de services ou d'un portail client",
      "Refonte d'un site vitrine ou institutionnel avec espace de gestion",
    ],
    relatedCategory: "Ingénierie Web",
    icon: "code",
  },
  {
    id: "srv-support",
    slug: "support-maintenance-informatique",
    tag: "Accompagnement",
    title: "Support et maintenance informatique",
    subtitle: "Un accompagnement technique réactif quand vous en avez besoin.",
    description:
      "Diagnostic, dépannage et entretien régulier de votre matériel informatique pour régler vite les pannes et éviter les interruptions.",
    overview:
      "Un parc informatique sans entretien finit par ralentir, tomber en panne et devenir vulnérable. Nous assurons le suivi, la réparation et la mise à jour de vos ordinateurs, imprimantes réseau, serveurs et logiciels de bureau.",
    approach:
      "Nous misons sur la clarté et la rapidité : diagnostic précis, intervention à distance ou sur site, suivi des mises à jour importantes et conseils objectifs avant tout achat de matériel.",
    coverImage: "/images/services/support-maintenance.jpg",
    deliverables: [
      "Diagnostic complet (matériel et logiciel) sur postes et serveurs",
      "Assistance rapide à distance et interventions sur site",
      "Entretien préventif (nettoyage, mises à jour, vérification des disques)",
      "Préparation et installation propre de nouveaux ordinateurs",
      "Suivi du matériel et conseils pour son renouvellement",
    ],
    benefits: [
      "Moins d'attente lorsqu'un poste ou un logiciel bloque vos équipes",
      "Meilleure durée de vie pour vos ordinateurs et équipements",
      "Un interlocuteur unique qui connaît déjà votre installation",
    ],
    methodology: [
      {
        step: "01",
        title: "Prise en charge et diagnostic",
        detail: "Identification rapide de l'origine réelle de la panne.",
      },
      {
        step: "02",
        title: "Réparation et vérification",
        detail: "Correction durable, mise à jour du système et contrôle des sauvegardes.",
      },
      {
        step: "03",
        title: "Suivi préventif",
        detail: "Contrôles réguliers pour anticiper l'usure et éviter les pannes imprévues.",
      },
    ],
    useCases: [
      "PME ne disposant pas d'un service informatique interne",
      "Remise en forme d'un parc d'ordinateurs lents ou instables",
      "Accompagnement régulier des équipes bureautiques et de la direction",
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
