/*
 * Les choix de Léo — source unique du scénario.
 * Utilisée par : les vidéos Remotion (narration, bulles), le générateur de voix
 * (scripts/export-script.ts → tools/tts.py) et le jeu (game/).
 *
 * Typographie : espaces insécables fines (\u202F) avant ! ? ; et dans les « ».
 */

export type CharId =
  | 'narr'
  | 'leo'
  | 'ines'
  | 'sami'
  | 'jade'
  | 'hugo'
  | 'yanis'
  | 'theo'
  | 'maman'
  | 'papa'
  | 'mamie'
  | 'fred'
  | 'lucas'
  | 'lily'
  | 'diallo';

export type Seg = {
  id: string;
  who: CharId;
  text: string;
  /** Texte envoyé à la synthèse vocale si la prononciation doit être aidée. */
  say?: string;
  /** Silence après le segment (secondes). */
  pause?: number;
  /** Présentation : pensée, message sur téléphone, panneau… */
  kind?: 'thought' | 'phone' | 'ad' | 'notif';
};

export type Video = {id: string; title: string; segs: Seg[]};

export type SkillId =
  | 'pression'
  | 'emotions'
  | 'confiance'
  | 'critique'
  | 'communiquer'
  | 'aide';

export type Skill = {
  id: SkillId;
  label: string;
  power: string;
  short: string;
  color: string;
  description: string;
};

export const SKILLS: Record<SkillId, Skill> = {
  pression: {
    id: 'pression',
    label: 'Résister à la pression des pairs',
    power: 'Le bouclier',
    short: 'Dire non',
    color: '#5B6CFF',
    description:
      "Savoir refuser ce qu'on ne veut pas faire, même quand un groupe insiste : dire non clairement, répéter calmement, utiliser l'humour, proposer autre chose ou s'éloigner.",
  },
  emotions: {
    id: 'emotions',
    label: 'Gérer ses émotions et son stress',
    power: 'La météo intérieure',
    short: 'Mes émotions',
    color: '#FF8A3D',
    description:
      "Repérer ce que l'on ressent (peur, honte, stress, colère…), l'accepter, puis trouver des moyens sains de se calmer : respirer, bouger, parler, faire une pause.",
  },
  confiance: {
    id: 'confiance',
    label: 'Avoir confiance en soi',
    power: "L'étoile",
    short: 'Confiance',
    color: '#F5B700',
    description:
      'Connaître ses qualités et ses envies, rester soi-même face aux autres, se parler avec bienveillance plutôt que se dire « je suis nul ».',
  },
  critique: {
    id: 'critique',
    label: 'Développer son esprit critique',
    power: 'La loupe',
    short: 'Esprit critique',
    color: '#16B3A3',
    description:
      'Prendre du recul sur les publicités, les « tout le monde le fait » et les pièges des jeux en ligne : se demander qui parle, ce qu’on veut nous faire faire, et ce qui est vrai.',
  },
  communiquer: {
    id: 'communiquer',
    label: 'Savoir communiquer',
    power: 'La bulle',
    short: 'Communiquer',
    color: '#EC4F9C',
    description:
      'Exprimer ce que l’on pense et ressent sans blesser (parler en « je »), écouter vraiment l’autre, choisir le bon moment pour parler.',
  },
  aide: {
    id: 'aide',
    label: "Demander de l'aide",
    power: 'La main tendue',
    short: "Demander de l'aide",
    color: '#2FA84F',
    description:
      "Savoir vers qui se tourner (parents, infirmière, CPE, professeurs, lignes d'écoute) et comprendre qu'alerter pour protéger, ce n'est pas « balancer ».",
  },
};

export const SKILL_ORDER: SkillId[] = [
  'pression',
  'emotions',
  'confiance',
  'critique',
  'communiquer',
  'aide',
];

export type CharInfo = {id: CharId; name: string; role: string};

export const CHARACTERS: Record<CharId, CharInfo> = {
  narr: {id: 'narr', name: 'Narratrice', role: 'La voix qui raconte'},
  leo: {id: 'leo', name: 'Léo', role: '11 ans, en 6e. Fan de basket et de dessin.'},
  ines: {id: 'ines', name: 'Inès', role: 'Sa meilleure amie. Franche et drôle.'},
  sami: {id: 'sami', name: 'Sami', role: 'Son copain depuis l’école primaire. Fan de jeux vidéo.'},
  jade: {id: 'jade', name: 'Jade', role: 'Une camarade de classe qui fête ses 12 ans.'},
  hugo: {id: 'hugo', name: 'Hugo', role: '15 ans, le grand frère de Jade.'},
  yanis: {id: 'yanis', name: 'Yanis', role: 'Un copain d’Hugo.'},
  theo: {id: 'theo', name: 'Théo', role: 'Un autre copain d’Hugo.'},
  maman: {id: 'maman', name: 'Maman', role: 'La mère de Léo.'},
  papa: {id: 'papa', name: 'Papa', role: 'Le père de Léo.'},
  mamie: {id: 'mamie', name: 'Mamie', role: 'La grand-mère de Léo.'},
  fred: {id: 'fred', name: 'Tonton Fred', role: "L'oncle blagueur."},
  lucas: {id: 'lucas', name: 'Lucas', role: '16 ans, le cousin de Léo.'},
  lily: {id: 'lily', name: 'Lily', role: '6 ans, la petite cousine.'},
  diallo: {id: 'diallo', name: 'Mme Diallo', role: "L'infirmière du collège."},
};

export type QuizItem = {
  statement: string;
  answer: boolean;
  explanation: string;
  source?: string;
};

export type Reflection = {
  question: string;
  followUp?: string;
  /** Pistes pour l'animateur (non affichées par défaut). */
  hints: string[];
};

export type Choice = {
  key: 'A' | 'B' | 'C';
  title: string;
  label: string;
  video: Video;
  skills: SkillId[];
  reflection: Reflection;
  fact: {title: string; text: string; source?: string};
  teacher: {objectif: string; aRetenir: string};
};

export type Chapter = {
  id: 'ch1' | 'ch2' | 'ch3' | 'ch4';
  num: number;
  title: string;
  theme: string;
  pitch: string;
  color: string;
  colorDark: string;
  situation: Video;
  situationSkills: SkillId[];
  question: string;
  choices: Choice[];
  quiz: QuizItem[];
  activity?: 'respiration';
  powers: SkillId[];
  recap: string[];
  teacher: {
    objectifs: string[];
    messagesCles: string[];
    vigilance: string[];
    duree: string;
  };
};

/* ------------------------------------------------------------------ */
/* Prologue                                                            */
/* ------------------------------------------------------------------ */

export const PROLOGUE: Video = {
  id: 'prologue',
  title: 'Prologue — Voici Léo',
  segs: [
    {id: 's1', who: 'narr', text: 'Voici Léo. Il a onze ans, et il vient d’entrer en sixième.', say: 'Voici Léo. Il a onze ans, et il vient d’entrer en sixième.'},
    {id: 's2', who: 'narr', text: 'Léo adore le basket, les mangas… et les fous rires avec son copain Sami.'},
    {id: 's3', who: 'narr', text: 'Avec Inès, sa meilleure amie, ils sont inséparables.'},
    {id: 's4', who: 'narr', text: 'Cette année, tout change : nouveau collège, nouveaux copains… et de nouvelles questions.', pause: 0.7},
    {id: 's5', who: 'narr', text: 'Dans cette histoire, c’est vous qui allez décider ce que fait Léo.'},
    {id: 's6', who: 'narr', text: 'À chaque étape, trois choix possibles : A, B ou C.', say: 'À chaque étape, trois choix possibles : A, B, ou C.'},
    {id: 's7', who: 'narr', text: 'Au signal « 3, 2, 1 », montrez votre choix avec vos doigts : un doigt pour A, deux doigts pour B, trois doigts pour C.', say: 'Au signal trois, deux, un, montrez votre choix avec vos doigts. Un doigt pour A. Deux doigts pour B. Trois doigts pour C.', pause: 0.6},
    {id: 's8', who: 'narr', text: 'Ici, pas de gagnant ni de perdant. Chaque choix a des conséquences, et chaque avis compte.', pause: 0.6},
    {id: 's9', who: 'narr', text: 'Prêts ? L’aventure commence !', pause: 1.2},
  ],
};

/* ------------------------------------------------------------------ */
/* Chapitre 1 — La fête d'anniversaire                                 */
/* ------------------------------------------------------------------ */

const CH1: Chapter = {
  id: 'ch1',
  num: 1,
  title: 'La fête d’anniversaire',
  theme: 'Puff et cigarette électronique',
  pitch: 'Des grands proposent une puff à Léo pendant une fête.',
  color: '#FF5C8A',
  colorDark: '#7A1F55',
  situation: {
    id: 'ch1-situation',
    title: 'Chapitre 1 — La fête d’anniversaire',
    segs: [
      {id: 's1', who: 'narr', text: 'Samedi soir. Jade fête ses douze ans, et toute la classe est invitée.'},
      {id: 's2', who: 'narr', text: 'Il y a de la musique, des ballons, et un énorme gâteau au chocolat.'},
      {id: 's3', who: 'narr', text: 'Léo est un peu stressé : il ne connaît pas grand monde. Heureusement, Inès est là.', pause: 0.6},
      {id: 's4', who: 'narr', text: 'Dans le jardin, Hugo, le grand frère de Jade, rigole avec deux copains de troisième.'},
      {id: 's5', who: 'narr', text: 'Ils se passent un petit objet fluo. Une puff. Ça sent la fraise et le bonbon.', say: 'Ils se passent un petit objet fluo : une peufe. Ça sent la fraise, et le bonbon.'},
      {id: 's6', who: 'hugo', text: 'Hé, le petit ! Viens goûter, ça a le goût de bonbon !'},
      {id: 's7', who: 'yanis', text: 'T’inquiète, c’est pas une vraie cigarette !', pause: 0.6},
      {id: 's8', who: 'narr', text: 'Tout le monde regarde Léo. Son cœur bat plus vite.'},
      {id: 's9', who: 'narr', text: 'Il n’en a pas envie… mais il n’a pas envie non plus de passer pour un bébé.', pause: 0.8},
      {id: 's10', who: 'narr', text: 'Que doit faire Léo ?', pause: 1.2},
    ],
  },
  situationSkills: ['pression', 'emotions', 'confiance'],
  question: 'Que doit faire Léo ?',
  choices: [
    {
      key: 'A',
      title: '« Juste une fois… »',
      label: 'Léo essaie la puff pour faire comme les grands.',
      skills: ['pression', 'emotions', 'communiquer'],
      video: {
        id: 'ch1-a',
        title: 'Chapitre 1 — Suite A : « Juste une fois… »',
        segs: [
          {id: 's1', who: 'narr', text: 'Léo prend la puff. « Juste une fois », se dit-il.', say: 'Léo prend la peufe. Juste une fois, se dit-il.'},
          {id: 's2', who: 'narr', text: 'Il aspire… et se met à tousser très fort. Sa gorge le brûle, sa tête tourne.'},
          {id: 's3', who: 'yanis', text: 'Regardez sa tête ! Il est vert comme une grenouille !'},
          {id: 's4', who: 'narr', text: 'Les grands rigolent. Léo rigole aussi… mais au fond, il se sent mal.', pause: 0.7},
          {id: 's5', who: 'narr', text: 'Le lendemain, il en parle à Inès.'},
          {id: 's6', who: 'leo', text: 'J’ai fait comme eux… et j’ai même pas aimé.'},
          {id: 's7', who: 'ines', text: 'T’as rien à prouver, tu sais. Moi, je t’aime bien comme t’es.', pause: 0.6},
          {id: 's8', who: 'narr', text: 'Léo comprend une chose : faire comme les autres, ça ne rend pas plus grand. Et en parler, ça fait du bien.', pause: 1.2},
        ],
      },
      reflection: {
        question: 'Pourquoi Léo a-t-il dit oui, alors qu’il n’en avait pas envie ?',
        followUp: 'Et après, qu’est-ce qu’il ressent ?',
        hints: [
          'Peur d’être rejeté ou moqué, envie d’être accepté par les grands, curiosité.',
          'Ressentis possibles : malaise, honte, regret, colère contre soi.',
          'On a le droit de se tromper. En parler à quelqu’un de confiance (comme Inès) aide à se sentir mieux.',
        ],
      },
      fact: {
        title: 'Le savais-tu ?',
        text: 'Les puffs contiennent souvent de la nicotine, une substance qui peut rendre accro très vite. Toux, vertiges et nausées sont des réactions fréquentes.',
      },
      teacher: {
        objectif: 'Identifier les mécanismes de la pression du groupe et les émotions ressenties quand on cède.',
        aRetenir: 'Céder une fois n’est pas « perdre » : on peut en tirer une leçon et en parler.',
      },
    },
    {
      key: 'B',
      title: '« Non merci. »',
      label: 'Léo refuse clairement, même si on se moque de lui.',
      skills: ['pression', 'confiance'],
      video: {
        id: 'ch1-b',
        title: 'Chapitre 1 — Suite B : « Non merci. »',
        segs: [
          {id: 's1', who: 'narr', text: 'Léo prend une grande inspiration.'},
          {id: 's2', who: 'leo', text: 'Non merci, ça me dit rien.'},
          {id: 's3', who: 'hugo', text: 'Oh, le bébé ! T’as peur ou quoi ?', pause: 0.6},
          {id: 's4', who: 'narr', text: 'Léo sent ses joues chauffer. Mais il tient bon, et il répète calmement :'},
          {id: 's5', who: 'leo', text: 'Non. J’ai pas envie, c’est tout.', pause: 0.7},
          {id: 's6', who: 'narr', text: 'Et là, surprise : Théo, un des copains d’Hugo, baisse la puff.', say: 'Et là, surprise : Théo, un des copains d’Hugo, baisse la peufe.'},
          {id: 's7', who: 'theo', text: 'Il a raison. Moi, j’ai commencé pour faire le malin… et maintenant, j’arrive plus à m’en passer.', pause: 0.6},
          {id: 's8', who: 'narr', text: 'Inès rejoint Léo et lui tape dans la main.'},
          {id: 's9', who: 'ines', text: 'Trop fort ! Viens, le blind test commence !', say: 'Trop fort ! Viens, le blainde teste commence !', pause: 0.6},
          {id: 's10', who: 'narr', text: 'Ce soir-là, Léo se sent un peu plus grand. Pas parce qu’il a fait comme les autres : parce qu’il est resté lui-même.', pause: 1.2},
        ],
      },
      reflection: {
        question: 'Dire non devant un groupe, c’est facile ou difficile ? Qu’est-ce qui peut aider ?',
        hints: [
          'Préparer sa phrase à l’avance, regarder la personne, parler d’une voix calme.',
          'Le « disque rayé » : répéter son refus tranquillement, sans se justifier.',
          'Avoir un allié (comme Inès), s’éloigner, proposer autre chose.',
          'Même les plus grands peuvent être piégés : Théo n’arrive plus à arrêter.',
        ],
      },
      fact: {
        title: 'Le savais-tu ?',
        text: 'Plus de 95 % des élèves de 6e n’ont jamais essayé la cigarette. Dire « tout le monde le fait », c’est faux !',
        source: 'Enquête EnCLASS 2022 (OFDT)',
      },
      teacher: {
        objectif: 'S’entraîner au refus affirmé et repérer ce qui aide à tenir face au groupe.',
        aRetenir: 'Refuser, c’est un droit. Un refus calme et répété est souvent respecté.',
      },
    },
    {
      key: 'C',
      title: 'Une blague, et hop !',
      label: 'Léo refuse avec humour et retourne danser avec Inès.',
      skills: ['pression', 'communiquer', 'confiance'],
      video: {
        id: 'ch1-c',
        title: 'Chapitre 1 — Suite C : une blague, et hop !',
        segs: [
          {id: 's1', who: 'narr', text: 'Léo sourit. Puis il lance :'},
          {id: 's2', who: 'leo', text: 'Non merci ! Mes poumons, je les garde pour le basket !', pause: 0.6},
          {id: 's3', who: 'narr', text: 'Les grands éclatent de rire. Même Hugo.'},
          {id: 's4', who: 'hugo', text: 'Pas mal, le petit !'},
          {id: 's5', who: 'narr', text: 'Léo en profite pour rentrer dans la maison, où Inès l’attend.'},
          {id: 's6', who: 'ines', text: 'Bien joué ! Allez, on va danser !', pause: 0.6},
          {id: 's7', who: 'narr', text: 'Un peu plus tard, Hugo revient à la charge.'},
          {id: 's8', who: 'hugo', text: 'Allez, juste un essai !'},
          {id: 's9', who: 'leo', text: 'Toujours non ! Mais si tu veux, viens danser avec nous !', pause: 0.6},
          {id: 's10', who: 'narr', text: 'Personne n’insiste. Léo a découvert qu’il existe plein de façons de dire non… sans se fâcher.', pause: 1.2},
        ],
      },
      reflection: {
        question: 'Connaissez-vous d’autres façons de dire non sans se fâcher ?',
        hints: [
          'L’humour, proposer une autre activité, donner une raison (« je fais du sport »), s’éloigner.',
          'Le « disque rayé » : redire non, calmement, autant de fois que nécessaire.',
          'S’appuyer sur un ami : à deux, c’est plus facile.',
          'Une technique n’est pas « meilleure » qu’une autre : chacun trouve la sienne.',
        ],
      },
      fact: {
        title: 'Le savais-tu ?',
        text: 'Les goûts bonbon et les couleurs fluo des puffs étaient faits pour attirer les jeunes. Depuis février 2025, les puffs sont interdites en France, et la vente de produits du vapotage est interdite aux moins de 18 ans.',
        source: 'Loi du 25 février 2025',
      },
      teacher: {
        objectif: 'Découvrir une palette de stratégies de refus (humour, diversion, alternative).',
        aRetenir: 'Il existe plusieurs manières de dire non : l’important est de rester soi-même.',
      },
    },
  ],
  quiz: [
    {
      statement: 'Une puff, c’est juste de la vapeur d’eau parfumée.',
      answer: false,
      explanation:
        'Elle contient souvent de la nicotine, très addictive, et des substances chimiques que l’on respire.',
    },
    {
      statement: 'Les goûts bonbon et les couleurs fluo des puffs ont été pensés pour attirer les jeunes.',
      answer: true,
      explanation:
        'C’est une technique de marketing. C’est une des raisons de leur interdiction en France, en février 2025.',
    },
    {
      statement: 'La plupart des élèves de 6e ont déjà fumé.',
      answer: false,
      explanation:
        'Plus de 95 % des élèves de 6e n’ont jamais essayé la cigarette (enquête EnCLASS 2022). Le « tout le monde le fait » est une idée fausse.',
      source: 'OFDT, EnCLASS 2022',
    },
  ],
  powers: ['pression', 'confiance', 'critique'],
  recap: [
    'On a le droit de dire non, même aux plus grands.',
    'Il existe plein de façons de refuser : non clair, humour, proposer autre chose, s’éloigner.',
    'Les goûts bonbon cachent un produit qui peut rendre accro.',
  ],
  teacher: {
    objectifs: [
      'Identifier la pression du groupe et ses effets sur nos choix.',
      'S’entraîner à des stratégies de refus variées.',
      'Développer un regard critique sur l’attractivité des puffs (goûts, couleurs).',
    ],
    messagesCles: [
      'Les puffs contiennent souvent de la nicotine : risque de dépendance rapide.',
      'Vente de produits du vapotage interdite aux mineurs ; puffs interdites en France depuis février 2025.',
      'La norme sociale réelle : la grande majorité des élèves de 6e ne fument pas et ne vapotent pas.',
    ],
    vigilance: [
      'Ne pas stigmatiser les élèves qui auraient déjà essayé : accueillir sans juger.',
      'Éviter les messages de peur : miser sur les compétences et les normes réelles.',
    ],
    duree: '15 à 20 minutes',
  },
};

/* ------------------------------------------------------------------ */
/* Chapitre 2 — Un ami qui ne dort plus                                */
/* ------------------------------------------------------------------ */

const CH2: Chapter = {
  id: 'ch2',
  num: 2,
  title: 'Un ami qui ne dort plus',
  theme: 'Écrans et jeux en ligne',
  pitch: 'Sami joue toute la nuit et boit des boissons énergisantes pour tenir.',
  color: '#4F7BFF',
  colorDark: '#1A2470',
  situation: {
    id: 'ch2-situation',
    title: 'Chapitre 2 — Un ami qui ne dort plus',
    segs: [
      {id: 's1', who: 'narr', text: 'Lundi matin. Sami, le copain de Léo depuis l’école primaire, arrive en retard. Encore.'},
      {id: 's2', who: 'narr', text: 'Il a des cernes énormes. En maths, il s’endort carrément sur sa table.', pause: 0.6},
      {id: 's3', who: 'narr', text: 'À la récré, Sami finit par avouer :'},
      {id: 's4', who: 'sami', text: 'Je joue à Royaume Néon toutes les nuits. Si j’arrête, je perds ma série… et mon équipe compte sur moi !'},
      {id: 's5', who: 'sami', text: 'Pour tenir, je bois des canettes de Volt.', pause: 0.6},
      {id: 's6', who: 'narr', text: 'Sami est de plus en plus grognon. Il ne vient même plus au basket.', pause: 0.6},
      {id: 's7', who: 'narr', text: 'Le soir même, à minuit et demi, le téléphone de Léo vibre.'},
      {id: 's8', who: 'sami', kind: 'phone', text: 'T’es co ? Viens jouer, on a besoin de toi !', say: 'T’es connecté ? Viens jouer, on a besoin de toi !', pause: 0.8},
      {id: 's9', who: 'narr', text: 'Léo est inquiet pour son ami. Que doit-il faire ?', pause: 1.2},
    ],
  },
  situationSkills: ['emotions', 'critique', 'pression'],
  question: 'Que doit faire Léo ?',
  choices: [
    {
      key: 'A',
      title: '« Juste une partie… »',
      label: 'Léo se connecte pour jouer avec Sami.',
      skills: ['critique', 'pression'],
      video: {
        id: 'ch2-a',
        title: 'Chapitre 2 — Suite A : « Juste une partie… »',
        segs: [
          {id: 's1', who: 'narr', text: 'Léo se connecte. « Juste une partie », se dit-il.', say: 'Léo se connecte. Juste une partie, se dit-il.'},
          {id: 's2', who: 'narr', text: 'Mais le jeu est malin. « Encore une ! » « Coffre surprise dans dix minutes ! » « Ne perds pas ta série ! »', say: 'Mais le jeu est malin. Encore une ! Coffre surprise dans dix minutes ! Ne perds pas ta série !', pause: 0.6},
          {id: 's3', who: 'narr', text: 'Une partie… puis deux… puis cinq. Quand Léo relève la tête, il est trois heures du matin.', pause: 0.7},
          {id: 's4', who: 'narr', text: 'Le lendemain, il a la tête dans le brouillard. Il oublie son cahier, s’énerve contre Inès, et rate tous ses paniers au basket.'},
          {id: 's5', who: 'narr', text: 'Et Sami ? Il est encore plus fatigué. Et maintenant, il attend Léo chaque nuit.', pause: 0.7},
          {id: 's6', who: 'narr', text: 'Léo comprend que ces jeux sont fabriqués pour qu’on ait du mal à s’arrêter.'},
          {id: 's7', who: 'narr', text: 'Le soir suivant, il laisse son téléphone en charge dans le salon. Loin de son lit.', pause: 1.2},
        ],
      },
      reflection: {
        question: 'Pourquoi est-ce si difficile d’arrêter de jouer ?',
        followUp: 'Quelles astuces les jeux utilisent-ils pour nous retenir ?',
        hints: [
          'Les « séries » de jours, les récompenses quotidiennes, les coffres surprises, les niveaux à débloquer.',
          'Les notifications, la peur de décevoir son équipe, la peur de rater quelque chose.',
          'Astuces : minuteur, téléphone hors de la chambre la nuit, jouer plutôt en journée, prévenir son équipe.',
        ],
      },
      fact: {
        title: 'Le savais-tu ?',
        text: 'Récompenses quotidiennes, séries, coffres surprises : ces mécanismes sont conçus pour nous garder connectés le plus longtemps possible.',
      },
      teacher: {
        objectif: 'Repérer les mécanismes de captation de l’attention des jeux en ligne.',
        aRetenir: 'Ce n’est pas un manque de volonté : les jeux sont conçus pour retenir. On peut se fixer des règles.',
      },
    },
    {
      key: 'B',
      title: 'Parler à Sami',
      label: 'Le lendemain, Léo lui dit, seul à seul, qu’il s’inquiète.',
      skills: ['communiquer', 'aide', 'emotions'],
      video: {
        id: 'ch2-b',
        title: 'Chapitre 2 — Suite B : parler à Sami',
        segs: [
          {id: 's1', who: 'narr', text: 'Léo ne répond pas. Il pose son téléphone et s’endort.'},
          {id: 's2', who: 'narr', text: 'Le lendemain, à la récré, il prend Sami à part.'},
          {id: 's3', who: 'leo', text: 'Sami, je m’inquiète pour toi. T’as l’air crevé, et tu viens plus au basket.'},
          {id: 's4', who: 'sami', text: 'Ça va, t’es pas ma mère !', pause: 0.6},
          {id: 's5', who: 'narr', text: 'Léo ne s’énerve pas. Il continue, doucement :'},
          {id: 's6', who: 'leo', text: 'Je te dis ça parce que t’es mon pote. Tu me manques.', pause: 0.7},
          {id: 's7', who: 'narr', text: 'Sami baisse les yeux. Il avoue qu’il n’arrive plus à s’arrêter, et que la nuit, son cœur bat trop fort à cause des canettes.'},
          {id: 's8', who: 'narr', text: 'Ensemble, ils font un plan : jouer le mercredi après-midi, et laisser le téléphone hors de la chambre la nuit.'},
          {id: 's9', who: 'narr', text: 'Mais Sami a du mal à tenir. Alors Léo lui propose d’en parler aussi à un adulte. Et Sami accepte.', pause: 1.2},
        ],
      },
      reflection: {
        question: 'Comment dire à un ami qu’on s’inquiète pour lui, sans le vexer ?',
        hints: [
          'Choisir le bon moment : seul à seul, au calme.',
          'Parler en « je » : « je m’inquiète », « tu me manques », plutôt que « t’es accro ».',
          'Donner des faits, écouter, ne pas juger ; ne pas abandonner si l’autre se fâche au début.',
          'Si c’est trop lourd, ne pas garder le secret seul : en parler à un adulte.',
        ],
      },
      fact: {
        title: 'Le savais-tu ?',
        text: 'À 11 ans, le corps a besoin de 9 à 11 heures de sommeil par nuit. Le sommeil perdu ne se rattrape pas vraiment le week-end.',
      },
      teacher: {
        objectif: 'S’exercer à exprimer une inquiétude de façon bienveillante (message en « je »).',
        aRetenir: 'On peut aider un ami en lui parlant… et en sachant passer le relais à un adulte.',
      },
    },
    {
      key: 'C',
      title: 'Alerter un adulte',
      label: 'Léo en parle à l’infirmière du collège.',
      skills: ['aide', 'confiance', 'communiquer'],
      video: {
        id: 'ch2-c',
        title: 'Chapitre 2 — Suite C : alerter un adulte',
        segs: [
          {id: 's1', who: 'narr', text: 'Le lendemain, Léo hésite devant la porte de l’infirmerie.'},
          {id: 's2', who: 'leo', kind: 'thought', text: 'Et si Sami me prenait pour une balance ?', pause: 0.6},
          {id: 's3', who: 'narr', text: 'Il frappe quand même. Madame Diallo, l’infirmière, l’écoute attentivement.'},
          {id: 's4', who: 'diallo', text: 'Tu as bien fait de venir. Balancer, c’est pour faire punir quelqu’un. Alerter, c’est pour le protéger.', pause: 0.7},
          {id: 's5', who: 'narr', text: 'Madame Diallo reçoit Sami, puis appelle ses parents. Ensemble, ils fixent des règles : plus d’écrans après vingt et une heures, et plus de canettes.'},
          {id: 's6', who: 'narr', text: 'Au début, Sami est un peu fâché contre Léo. Il l’évite pendant deux jours.', pause: 0.6},
          {id: 's7', who: 'narr', text: 'Mais trois semaines plus tard, Sami retrouve le sourire. Il revient même au basket.'},
          {id: 's8', who: 'sami', text: 'Merci, Léo. Je crois que j’avais besoin qu’on m’aide.', pause: 1.2},
        ],
      },
      reflection: {
        question: 'Quelle est la différence entre « balancer » et « alerter » ?',
        followUp: 'À quels adultes peut-on demander de l’aide ?',
        hints: [
          'Balancer : pour faire punir. Alerter : pour protéger quelqu’un qui va mal.',
          'Adultes de confiance : parents, infirmière, CPE, professeur principal, assistants d’éducation, médecin.',
          'Fil Santé Jeunes : 0 800 235 236 (gratuit, anonyme, 7 j/7).',
        ],
      },
      fact: {
        title: 'Le savais-tu ?',
        text: 'Fil Santé Jeunes répond aux 12-25 ans, gratuitement et anonymement, au 0 800 235 236, tous les jours de 9 h à 23 h.',
      },
      teacher: {
        objectif: 'Distinguer « balancer » et « alerter » ; identifier les ressources du collège.',
        aRetenir: 'Demander de l’aide pour un ami, c’est prendre soin de lui.',
      },
    },
  ],
  quiz: [
    {
      statement: 'Les jeux en ligne sont conçus pour qu’on ait envie d’y revenir.',
      answer: true,
      explanation:
        'Séries, récompenses quotidiennes, coffres surprises, notifications : ces techniques servent à nous garder connectés le plus longtemps possible.',
    },
    {
      statement: 'Quand on se couche tard la semaine, on rattrape tout le week-end.',
      answer: false,
      explanation:
        'Le sommeil perdu ne se rattrape pas vraiment. À ton âge, il faut 9 à 11 heures de sommeil par nuit.',
    },
    {
      statement: 'Regarder un écran juste avant de dormir aide à s’endormir.',
      answer: false,
      explanation:
        'La lumière et l’excitation des écrans retardent l’endormissement. Le conseil : éteindre les écrans au moins une heure avant le coucher.',
    },
  ],
  powers: ['communiquer', 'aide', 'critique'],
  recap: [
    'Les jeux en ligne utilisent des astuces pour nous retenir : on peut s’en protéger.',
    'Parler en « je » aide à dire à un ami qu’on s’inquiète.',
    'Alerter un adulte, ce n’est pas balancer : c’est protéger.',
  ],
  teacher: {
    objectifs: [
      'Comprendre les mécanismes de captation des jeux en ligne (design persuasif).',
      'S’exercer à communiquer une inquiétude à un pair.',
      'Identifier les adultes ressources et la différence entre alerter et dénoncer.',
    ],
    messagesCles: [
      'Besoin de sommeil à 11 ans : 9 à 11 heures. Écrans éteints au moins 1 h avant le coucher.',
      'Les boissons énergisantes ne remplacent pas le sommeil et sont déconseillées aux enfants.',
      'Le trouble du jeu vidéo est reconnu par l’OMS : en parler tôt permet d’éviter qu’il s’installe.',
    ],
    vigilance: [
      'Certains élèves vivent des situations proches : rappeler les ressources sans pointer quiconque.',
      'Ne pas diaboliser le jeu vidéo : c’est l’équilibre et le sommeil qui sont en jeu.',
    ],
    duree: '15 à 20 minutes',
  },
};

/* ------------------------------------------------------------------ */
/* Chapitre 3 — La veille d'un contrôle                                */
/* ------------------------------------------------------------------ */

const CH3: Chapter = {
  id: 'ch3',
  num: 3,
  title: 'La veille d’un contrôle',
  theme: 'Boissons énergisantes et stress',
  pitch: 'Léo panique la veille d’un contrôle. Une canette de Volt le tente.',
  color: '#FFB020',
  colorDark: '#6B3A00',
  situation: {
    id: 'ch3-situation',
    title: 'Chapitre 3 — La veille d’un contrôle',
    segs: [
      {id: 's1', who: 'narr', text: 'Jeudi soir, vingt et une heures. Demain, Léo a un grand contrôle de maths sur les fractions.'},
      {id: 's2', who: 'narr', text: 'Problème : il n’a presque pas révisé. Il a passé l’après-midi sur son téléphone.', pause: 0.6},
      {id: 's3', who: 'narr', text: 'Maintenant, c’est la panique. Son ventre se serre, ses mains sont moites.'},
      {id: 's4', who: 'leo', kind: 'thought', text: 'T’es nul. Tu vas tout rater.', pause: 0.7},
      {id: 's5', who: 'narr', text: 'Sur son écran, une pub apparaît :'},
      {id: 's6', who: 'narr', kind: 'ad', text: '« Volt ! Booste ton cerveau ! Reste éveillé toute la nuit ! »', say: 'Volt ! Booste ton cerveau ! Reste éveillé toute la nuit !', pause: 0.6},
      {id: 's7', who: 'narr', text: 'Et justement, il reste une canette de Volt dans le frigo.'},
      {id: 's8', who: 'narr', text: 'Au même moment, une notification s’affiche : « Nouvelle saison disponible ! »', say: 'Au même moment, une notification s’affiche : Nouvelle saison disponible !', pause: 0.8},
      {id: 's9', who: 'narr', text: 'Que doit faire Léo ?', pause: 1.2},
    ],
  },
  situationSkills: ['emotions', 'confiance', 'critique'],
  question: 'Que doit faire Léo ?',
  choices: [
    {
      key: 'A',
      title: 'La canette de Volt',
      label: 'Léo la boit pour réviser toute la nuit.',
      skills: ['critique', 'emotions'],
      video: {
        id: 'ch3-a',
        title: 'Chapitre 3 — Suite A : la canette de Volt',
        segs: [
          {id: 's1', who: 'narr', text: 'Léo boit la canette. Ça pique, et c’est très sucré.'},
          {id: 's2', who: 'narr', text: 'Au début, il se sent plein d’énergie. Mais très vite, son cœur s’emballe. Ses jambes ne tiennent plus en place.'},
          {id: 's3', who: 'narr', text: 'Il relit dix fois la même ligne. Impossible de se concentrer.', pause: 0.6},
          {id: 's4', who: 'narr', text: 'À une heure du matin, il est toujours réveillé, les yeux grands ouverts. La caféine fait encore effet.', pause: 0.6},
          {id: 's5', who: 'narr', text: 'Le lendemain, pendant le contrôle, c’est le trou noir. Il est épuisé.', pause: 0.7},
          {id: 's6', who: 'narr', text: 'En rentrant, Léo regarde la canette de plus près. C’est écrit en tout petit : « Déconseillé aux enfants ».', say: 'En rentrant, Léo regarde la canette de plus près. C’est écrit en tout petit : déconseillé aux enfants.', pause: 0.6},
          {id: 's7', who: 'narr', text: 'Booste ton cerveau ? La pub avait oublié l’essentiel : c’est le sommeil qui aide le cerveau à apprendre.', pause: 1.2},
        ],
      },
      reflection: {
        question: 'La pub disait « Booste ton cerveau ». Était-ce vrai ?',
        followUp: 'Comment repérer une pub qui exagère ?',
        hints: [
          'Promesses énormes, mots chocs, images de sportifs ou de joueurs, ce qui est écrit en tout petit.',
          'Se demander : qui parle ? que veut-on me vendre ? qu’est-ce qu’on ne me dit pas ?',
          'Caféine chez l’enfant : cœur qui s’accélère, nervosité, difficultés à dormir.',
          'Le sommeil consolide la mémoire : c’est la meilleure des révisions.',
        ],
      },
      fact: {
        title: 'Le savais-tu ?',
        text: 'Une petite canette de boisson énergisante (25 cl) contient autant de caféine que deux expressos. Une grande canette de 50 cl, autant que quatre !',
        source: 'Anses',
      },
      teacher: {
        objectif: 'Décrypter une publicité et connaître les effets de la caféine sur un enfant.',
        aRetenir: 'Les boissons énergisantes sont déconseillées aux enfants ; elles ne remplacent ni le sommeil ni les révisions.',
      },
    },
    {
      key: 'B',
      title: '« Juste dix minutes »',
      label: 'Léo joue un peu pour se détendre avant de réviser.',
      skills: ['emotions', 'critique'],
      video: {
        id: 'ch3-b',
        title: 'Chapitre 3 — Suite B : « Juste dix minutes »',
        segs: [
          {id: 's1', who: 'narr', text: 'Léo lance le jeu. Juste dix minutes, pour se détendre.'},
          {id: 's2', who: 'narr', text: 'Une partie, puis une autre. Le stress a disparu… pour l’instant.', pause: 0.7},
          {id: 's3', who: 'narr', text: 'Quand il relève la tête, il est vingt-trois heures. Il n’a rien révisé.'},
          {id: 's4', who: 'narr', text: 'Et là, le stress revient. Encore plus fort qu’avant.', pause: 0.7},
          {id: 's5', who: 'narr', text: 'Dans son lit, Léo n’arrive pas à dormir. Il fait défiler des vidéos jusqu’à plus de minuit.', pause: 0.6},
          {id: 's6', who: 'narr', text: 'Le lendemain, le contrôle est difficile. Léo comprend une chose : l’écran n’a pas fait disparaître son stress. Il l’a juste mis en pause.', pause: 1.2},
        ],
      },
      reflection: {
        question: 'Pourquoi a-t-on envie de se réfugier dans les écrans quand on est stressé ?',
        followUp: 'Qu’est-ce qui aide vraiment à se calmer ?',
        hints: [
          'L’écran fait oublier une émotion désagréable… pour un moment seulement.',
          'Ce qui aide : respirer lentement, bouger, parler à quelqu’un, découper le travail en petites étapes.',
          'Faire une vraie pause sans écran, et dormir suffisamment.',
        ],
      },
      fact: {
        title: 'Le savais-tu ?',
        text: 'La lumière et l’excitation des écrans retardent l’endormissement. Le conseil : éteindre les écrans au moins une heure avant de dormir.',
      },
      teacher: {
        objectif: 'Comprendre l’usage des écrans comme évitement d’une émotion.',
        aRetenir: 'Fuir une émotion la repousse ; la reconnaître et agir aide à la faire baisser.',
      },
    },
    {
      key: 'C',
      title: 'Parler à sa mère',
      label: 'Léo va lui dire qu’il est stressé.',
      skills: ['aide', 'emotions', 'confiance'],
      video: {
        id: 'ch3-c',
        title: 'Chapitre 3 — Suite C : parler à sa mère',
        segs: [
          {id: 's1', who: 'narr', text: 'Léo descend dans le salon. Sa mère est en train de lire.'},
          {id: 's2', who: 'leo', text: 'Maman… J’ai un contrôle demain, et j’ai trop peur de tout rater.', pause: 0.6},
          {id: 's3', who: 'narr', text: 'Sa mère pose son livre et s’assoit à côté de lui.'},
          {id: 's4', who: 'maman', text: 'Merci de m’en parler. D’abord, on respire ensemble. Inspire… et souffle.', pause: 1.0},
          {id: 's5', who: 'narr', text: 'Ils respirent lentement, plusieurs fois. Le cœur de Léo ralentit.', pause: 0.6},
          {id: 's6', who: 'narr', text: 'Puis ils font un plan : trente minutes pour revoir l’essentiel, avec des pizzas dessinées pour comprendre les fractions !'},
          {id: 's7', who: 'narr', text: 'À vingt-deux heures, au lit. Le cerveau a besoin de sommeil pour retenir ce qu’on a appris.', pause: 0.6},
          {id: 's8', who: 'narr', text: 'Le lendemain, le contrôle n’est pas parfait. Mais Léo est fier : il a réussi à gérer son stress.', pause: 1.2},
        ],
      },
      reflection: {
        question: 'Et vous, quelles sont vos astuces pour vous calmer quand vous êtes stressés ?',
        followUp: 'Et si on essayait la respiration de Léo, tous ensemble ?',
        hints: [
          'Respirer lentement, parler à quelqu’un, bouger, écouter une musique calme, dessiner.',
          'Remplacer « je suis nul » par « je fais de mon mieux, étape par étape ».',
          'Faire un plan court et réaliste, puis dormir.',
        ],
      },
      fact: {
        title: 'Le savais-tu ?',
        text: 'Pendant le sommeil, le cerveau trie et range ce qu’on a appris dans la journée. Une bonne nuit, c’est la meilleure des révisions !',
      },
      teacher: {
        objectif: 'Identifier ses signes de stress et des stratégies pour le réguler ; oser en parler.',
        aRetenir: 'Exprimer son stress à un adulte permet de trouver des solutions concrètes.',
      },
    },
  ],
  quiz: [
    {
      statement: 'Une boisson énergisante, c’est comme une boisson pour les sportifs.',
      answer: false,
      explanation:
        'Les boissons « énergisantes » contiennent beaucoup de caféine et de sucre. Elles ne réhydratent pas et sont déconseillées aux enfants.',
    },
    {
      statement: 'Une petite canette de boisson énergisante (25 cl) contient autant de caféine que deux expressos.',
      answer: true,
      explanation:
        'C’est ce qu’indique l’Anses. Une grande canette de 50 cl, c’est l’équivalent de quatre expressos !',
      source: 'Anses',
    },
    {
      statement: 'Dormir aide le cerveau à retenir ce qu’on a appris.',
      answer: true,
      explanation:
        'Pendant le sommeil, le cerveau consolide les apprentissages de la journée. Une bonne nuit, c’est la meilleure révision !',
    },
  ],
  activity: 'respiration',
  powers: ['emotions', 'confiance', 'critique'],
  recap: [
    'Le stress, c’est normal. Le reconnaître, c’est déjà commencer à le gérer.',
    'Les pubs promettent beaucoup : on peut lire ce qui est écrit en petit.',
    'Respirer, parler, faire un plan, dormir : ça marche mieux qu’une canette ou un écran.',
  ],
  teacher: {
    objectifs: [
      'Reconnaître les signes physiques et mentaux du stress.',
      'Expérimenter une technique de régulation (respiration).',
      'Décrypter le discours publicitaire des boissons énergisantes.',
    ],
    messagesCles: [
      'Une canette de 25 cl ≈ caféine de 2 expressos (Anses). Mention « Déconseillé aux enfants » obligatoire.',
      'Pour un enfant de 40 kg, l’EFSA retient environ 120 mg de caféine par jour (3 mg/kg) : une grande canette en contient environ 160 mg.',
      'Le sommeil est indispensable à la mémorisation.',
    ],
    vigilance: [
      'Le stress scolaire peut être important pour certains élèves : valoriser l’effort plus que la note.',
      'Proposer l’exercice de respiration sans obligation.',
    ],
    duree: '15 à 25 minutes (avec la respiration)',
  },
};

/* ------------------------------------------------------------------ */
/* Chapitre 4 — Les vacances de Noël                                   */
/* ------------------------------------------------------------------ */

const CH4: Chapter = {
  id: 'ch4',
  num: 4,
  title: 'Les vacances de Noël',
  theme: 'Alcool et pression de l’entourage',
  pitch: 'Au repas de Noël, Tonton Fred insiste pour que Léo boive une coupe de champagne.',
  color: '#E5484D',
  colorDark: '#0F4D3A',
  situation: {
    id: 'ch4-situation',
    title: 'Chapitre 4 — Les vacances de Noël',
    segs: [
      {id: 's1', who: 'narr', text: 'C’est Noël ! Toute la famille est réunie chez Mamie.'},
      {id: 's2', who: 'narr', text: 'Les guirlandes clignotent, ça sent les marrons chauds, et Léo a reçu le ballon de basket dont il rêvait.', pause: 0.6},
      {id: 's3', who: 'narr', text: 'Au moment du dessert, Tonton Fred sort la bouteille de champagne.'},
      {id: 's4', who: 'fred', text: 'Allez, Léo ! Tu es grand, maintenant ! Une petite coupe, c’est Noël !', pause: 0.5},
      {id: 's5', who: 'narr', text: 'Son cousin Lucas, seize ans, en est déjà à son troisième verre. Il rigole très fort.'},
      {id: 's6', who: 'lucas', text: 'Allez, cousin, goûte ! T’es plus un bébé !', pause: 0.6},
      {id: 's7', who: 'narr', text: 'Toute la table regarde Léo. Tonton Fred lui tend déjà la coupe.', pause: 0.8},
      {id: 's8', who: 'narr', text: 'Que doit faire Léo ?', pause: 1.2},
    ],
  },
  situationSkills: ['pression', 'emotions', 'confiance'],
  question: 'Que doit faire Léo ?',
  choices: [
    {
      key: 'A',
      title: 'Faire plaisir à Tonton',
      label: 'Léo accepte la coupe de champagne.',
      skills: ['pression', 'critique', 'emotions'],
      video: {
        id: 'ch4-a',
        title: 'Chapitre 4 — Suite A : faire plaisir à Tonton',
        segs: [
          {id: 's1', who: 'narr', text: 'Léo prend la coupe. Toute la table applaudit.'},
          {id: 's2', who: 'narr', text: 'Il boit une gorgée. C’est amer, ça pique le nez. Il fait la grimace.', pause: 0.6},
          {id: 's3', who: 'narr', text: 'Après quelques gorgées, ses joues deviennent brûlantes, et sa tête tourne un peu. Il ne se sent pas très bien.', pause: 0.6},
          {id: 's4', who: 'narr', text: 'À côté de lui, sa petite cousine Lily, six ans, le regarde avec de grands yeux.'},
          {id: 's5', who: 'lily', text: 'Moi aussi, je veux goûter, comme Léo !', pause: 0.7},
          {id: 's6', who: 'narr', text: 'Léo pose sa coupe. Il n’avait même pas envie de boire. Il l’a fait pour faire plaisir… et maintenant, les plus petits veulent l’imiter.', pause: 0.6},
          {id: 's7', who: 'narr', text: 'Ce soir-là, Léo comprend que dire oui pour faire plaisir aux autres… ne fait pas toujours plaisir à soi-même.', pause: 1.2},
        ],
      },
      reflection: {
        question: 'Pourquoi des adultes proposent-ils parfois de l’alcool aux enfants ?',
        followUp: 'Qu’en pensez-vous ?',
        hints: [
          'La tradition, l’idée que « ça fait grandir », le fait de ne pas connaître les risques.',
          'Le cerveau se construit jusqu’à environ 25 ans : l’alcool le perturbe. Le corps d’un enfant réagit plus fort.',
          'On a le droit de refuser, même à un adulte, même poliment. Les plus jeunes nous observent et nous imitent.',
        ],
      },
      fact: {
        title: 'Le savais-tu ?',
        text: 'Le cerveau continue de se construire jusqu’à environ 25 ans. C’est pour cela que les médecins recommandent : pas d’alcool avant 18 ans.',
      },
      teacher: {
        objectif: 'Interroger les normes familiales autour de l’alcool et les effets sur un corps d’enfant.',
        aRetenir: 'Dire oui pour faire plaisir n’est pas une obligation ; nos choix influencent aussi les plus jeunes.',
      },
    },
    {
      key: 'B',
      title: '« Non merci, Tonton ! »',
      label: 'Léo refuse poliment et trinque au jus de pomme.',
      skills: ['pression', 'confiance', 'aide'],
      video: {
        id: 'ch4-b',
        title: 'Chapitre 4 — Suite B : « Non merci, Tonton ! »',
        segs: [
          {id: 's1', who: 'leo', text: 'Non merci, Tonton. Moi, je préfère le jus de pomme pétillant !'},
          {id: 's2', who: 'fred', text: 'Allez, juste une goutte ! Ça va pas te tuer !', pause: 0.5},
          {id: 's3', who: 'narr', text: 'Léo sourit, et répète calmement :'},
          {id: 's4', who: 'leo', text: 'Non merci. Mais je trinque avec vous !', pause: 0.5},
          {id: 's5', who: 'mamie', text: 'Bravo, mon grand. Fred, laisse-le tranquille : il a bien raison !', pause: 0.6},
          {id: 's6', who: 'narr', text: 'Toute la table trinque. Léo se sent fier.', pause: 0.7},
          {id: 's7', who: 'narr', text: 'Un peu plus tard, Léo trouve Lucas dans le jardin, tout pâle, assis dans le froid. Il a trop bu.'},
          {id: 's8', who: 'narr', text: 'Léo ne le laisse pas seul : il court chercher les adultes. Lucas est vite mis au chaud et pris en charge.', pause: 0.6},
          {id: 's9', who: 'lucas', text: 'Merci, cousin. T’as été plus malin que moi.', pause: 1.2},
        ],
      },
      reflection: {
        question: 'Est-ce plus difficile de dire non à un adulte qu’à un copain ? Pourquoi ?',
        followUp: 'Et si quelqu’un a trop bu, que faut-il faire ?',
        hints: [
          'Peur de vexer, respect, sentiment de ne pas avoir le droit : refuser poliment reste possible.',
          'Formules utiles : « Non merci, mais je trinque avec vous ! », sourire, proposer une autre boisson.',
          'Une personne qui a trop bu ne doit jamais rester seule : prévenir un adulte. En cas de malaise : appeler le 15 (ou le 112).',
        ],
      },
      fact: {
        title: 'Le savais-tu ?',
        text: 'L’alcool donne une sensation de chaleur, mais en réalité le corps se refroidit plus vite. Rester dehors dans le froid après avoir bu, c’est dangereux.',
      },
      teacher: {
        objectif: 'S’entraîner au refus poli face à un adulte ; savoir réagir face à une personne alcoolisée.',
        aRetenir: 'Refuser poliment, c’est possible avec tout le monde. Face à un malaise : ne pas laisser seul, alerter.',
      },
    },
    {
      key: 'C',
      title: 'Demander à ses parents',
      label: 'Léo se tourne vers eux pour avoir leur avis.',
      skills: ['aide', 'communiquer'],
      video: {
        id: 'ch4-c',
        title: 'Chapitre 4 — Suite C : demander à ses parents',
        segs: [
          {id: 's1', who: 'narr', text: 'Léo se tourne vers ses parents.'},
          {id: 's2', who: 'leo', text: 'Papa, Maman… vous en pensez quoi ?', pause: 0.5},
          {id: 's3', who: 'papa', text: 'C’est gentil, Fred, mais l’alcool, c’est pas pour les enfants. Son cerveau est encore en construction.', pause: 0.5},
          {id: 's4', who: 'fred', text: 'Ah… c’est vrai. À son âge, on me donnait du cidre, mais on n’y connaissait rien !', pause: 0.6},
          {id: 's5', who: 'narr', text: 'Mamie a une idée : elle prépare un cocktail sans alcool, avec du jus d’orange, de la grenadine et plein de glaçons.'},
          {id: 's6', who: 'mamie', text: 'Le cocktail de Léo, pour tout le monde !', pause: 0.6},
          {id: 's7', who: 'narr', text: 'Même Lucas pose son verre pour goûter. Il avoue qu’il commençait à avoir mal à la tête.', pause: 0.6},
          {id: 's8', who: 'narr', text: 'Léo a compris une chose : quand on ne sait pas quoi faire, on peut demander de l’aide. Même au milieu d’un repas de famille.', pause: 1.2},
        ],
      },
      reflection: {
        question: 'Quand on ne sait pas quoi faire, vers qui peut-on se tourner ?',
        hints: [
          'Parents, grands-parents, frère ou sœur aîné(e), adulte de confiance, ami(e).',
          'Demander de l’aide n’est pas un signe de faiblesse : c’est une compétence.',
          'Un adulte peut aussi changer d’avis quand on lui explique (comme Tonton Fred).',
        ],
      },
      fact: {
        title: 'Le savais-tu ?',
        text: 'En France, il est interdit de vendre de l’alcool aux moins de 18 ans. Et près de 3 élèves de 6e sur 4 n’ont jamais bu d’alcool.',
        source: 'Code de la santé publique ; EnCLASS 2022',
      },
      teacher: {
        objectif: 'Valoriser la demande d’aide et le dialogue en famille.',
        aRetenir: 'Demander un avis à un adulte de confiance peut débloquer une situation… et faire évoluer tout le monde.',
      },
    },
  ],
  quiz: [
    {
      statement: 'Un petit verre de temps en temps, c’est sans risque pour un enfant.',
      answer: false,
      explanation:
        'Le cerveau se construit jusqu’à environ 25 ans et l’alcool le perturbe. Les médecins recommandent : pas d’alcool pour les mineurs.',
    },
    {
      statement: 'L’alcool, ça réchauffe.',
      answer: false,
      explanation:
        'On a une sensation de chaleur, mais le corps perd sa chaleur plus vite. C’est dangereux quand il fait froid.',
    },
    {
      statement: 'En France, il est interdit de vendre de l’alcool aux moins de 18 ans.',
      answer: true,
      explanation:
        'C’est la loi. Et près de 3 élèves de 6e sur 4 n’ont jamais bu d’alcool (enquête EnCLASS 2022).',
      source: 'Code de la santé publique ; OFDT, EnCLASS 2022',
    },
  ],
  powers: ['pression', 'aide', 'communiquer'],
  recap: [
    'On peut refuser poliment, même face à un adulte.',
    'Quelqu’un qui a trop bu ne doit pas rester seul : on alerte un adulte.',
    'Demander un avis, c’est une force.',
  ],
  teacher: {
    objectifs: [
      'Reconnaître la pression exercée par l’entourage familial.',
      'S’entraîner à un refus poli et ferme.',
      'Savoir alerter face à une personne en difficulté.',
    ],
    messagesCles: [
      'Pas d’alcool avant 18 ans : le cerveau est en construction jusqu’à environ 25 ans.',
      'Vente d’alcool interdite aux mineurs. Près de 3 élèves de 6e sur 4 n’ont jamais bu d’alcool (EnCLASS 2022).',
      'Les premières consommations ont souvent lieu en famille, lors de fêtes.',
    ],
    vigilance: [
      'Ne pas mettre en cause les familles : interroger les habitudes, pas les personnes.',
      'Certains élèves peuvent vivre avec un proche en difficulté avec l’alcool : rester attentif et rappeler les ressources.',
    ],
    duree: '15 à 20 minutes',
  },
};

/* ------------------------------------------------------------------ */
/* Épilogue                                                            */
/* ------------------------------------------------------------------ */

export const EPILOGUE: Video = {
  id: 'epilogue',
  title: 'Épilogue — Les super-pouvoirs de Léo',
  segs: [
    {id: 's1', who: 'narr', text: 'Les vacances se terminent. Léo, Inès et Sami se retrouvent devant le collège.', pause: 0.6},
    {id: 's2', who: 'narr', text: 'En quelques mois, Léo a vécu beaucoup de choses. Il a hésité, il s’est parfois trompé… et il a appris.', pause: 0.6},
    {id: 's3', who: 'narr', text: 'Il a découvert qu’il avait des super-pouvoirs :'},
    {id: 's4', who: 'narr', text: 'dire non, garder confiance en lui, réfléchir avant de croire une pub, gérer ses émotions, parler à ses amis… et demander de l’aide.', pause: 0.7},
    {id: 's5', who: 'narr', text: 'Ces super-pouvoirs, vous les avez aussi. Ils grandissent à chaque fois qu’on les utilise.', pause: 0.6},
    {id: 's6', who: 'narr', text: 'Et si un jour vous avez une question ou un souci, vous n’êtes pas seuls : un adulte de confiance peut toujours vous aider.', pause: 0.7},
    {id: 's7', who: 'narr', text: 'Fin… ou plutôt : à vous de jouer !', pause: 1.5},
  ],
};

export const CHAPTERS: Chapter[] = [CH1, CH2, CH3, CH4];

export const ALL_VIDEOS: Video[] = [
  PROLOGUE,
  ...CHAPTERS.flatMap((c) => [c.situation, ...c.choices.map((ch) => ch.video)]),
  EPILOGUE,
];

export const RESOURCES = [
  {name: 'Fil Santé Jeunes', detail: '0 800 235 236 — gratuit et anonyme, 12-25 ans, 7 j/7 de 9 h à 23 h (et tchat sur filsantejeunes.com)'},
  {name: '3018', detail: 'Violences numériques et cyberharcèlement — gratuit, anonyme, 7 j/7 de 9 h à 23 h (et appli 3018)'},
  {name: 'Tabac Info Service', detail: '39 89 — du lundi au samedi de 8 h à 20 h'},
  {name: 'Alcool Info Service', detail: '0 980 980 930 — 7 j/7 de 8 h à 2 h, anonyme'},
  {name: 'Drogues Info Service', detail: '0 800 23 13 13 — gratuit, 7 j/7 de 8 h à 2 h'},
  {name: 'Joueurs Info Service', detail: '09 74 75 13 13 — 7 j/7 de 8 h à 2 h'},
  {name: 'Au collège', detail: 'Infirmier·e scolaire, CPE, professeur principal, assistant·e social·e, psychologue de l’Éducation nationale'},
  {name: 'Consultations Jeunes Consommateurs (CJC)', detail: 'Accueil gratuit et confidentiel des jeunes et de leur famille (tabac, alcool, écrans, jeux…)'},
];
