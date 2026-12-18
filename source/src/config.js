/* ============================================================
   TOUT CE QUI SE PERSONNALISE EST ICI.
   Le lien peut aussi porter son prénom : https://ton-site.com/?pour=Prénom
   {elle} = son prénom, {surnom} = son surnom, {lui} = le tien, {salut} = Bonjour / Bonsoir selon l'heure
   ============================================================ */
export const CONFIG = {
  prenomElle: 'Miss Lino',
  surnom: 'Milady',   // utilisé avec {surnom}
  prenomLui: 'Owen',

  // Bouton « Me répondre » sur l'écran final : laissé vide (on ne l'affiche pas).
  whatsapp: '',

  /* ---------- RECEVOIR SES RÉPONSES ---------- */
  // 1) Notification instantanée sur ton téléphone (gratuit, sans compte) :
  //    installe l'app « ntfy » (Android / iPhone) et abonne-toi à ce sujet exact.
  ntfyTopic: 'lino-9111cfed03679ed5',
  // 2) Message dans TON WhatsApp via CallMeBot (gratuit) : colle ta clé "apikey" ci-dessous
  //    (voir les explications de Claude). Tant que apikey est vide, ce canal est désactivé.
  callmebot: { phone: '2290151469001', apikey: '' },
  // Petite ligne affichée sur le 1er écran pour qu'elle sache que ses réponses te parviennent.
  mentionReponses: 'Tes réponses me seront transmises.',


  // Musique d'ambiance (optionnel) : mets un mp3 dans /public et écris "/musique.mp3"
  musique: '',

  /* 1. Les salutations (une phrase après l'autre) */
  hello: [
    '{salut} {elle}.',
    "Comment tu vas ? J'espère que ça va bien.",
  ],

  /* 2. Action ou vérité */
  jeu: {
    titre: 'Action ou vérité ?',
    action: 'Action',
    verite: 'Vérité',
  },
  jeuAction: {
    titre: "Action ? Je sais que ce n'est pas ton genre.",
    suite: 'Je vais quand même te poser une question. Action ou vérité ?',
  },

  /* 3. La question qui change tout */
  amour: {
    titre: 'Tu penses que tu es amoureuse de moi ?',
    oui: 'Oui',
    non: 'Non',
    sais_pas: 'Je ne sais pas',
  },
  reactionOui: 'Je m’en doutais un peu. 😌',
  reactionNon: 'Aïe. Bon. Je vais faire avec.',
  reactionSaisPas: 'Tu ne sais pas ? Bien. Alors on va dire que c’est oui.',

  /* 4. Les raisons */
  raisons: {
    titre: "Je pourrais te donner toutes les raisons de sortir avec moi, et de faire de moi l'élu de ton cœur.",
    question: 'Tu es prête ?',
    oui: 'Oui, je suis prête',
    non: 'Mais non',
  },
  reactionRaisonsOui: 'Alors écoute.',
  reactionRaisonsNon: 'Je vais quand même te les lire.',

  /* 5. LA LETTRE.
     Un paragraphe = un bloc. Les paragraphes trop longs sont coupés automatiquement
     en plusieurs écrans (aux fins de phrases), sans changer un seul mot. */
  lettreTitre: 'À parler de nous',
  lettre: [
    "Prends ma main et accorde-moi une danse dont nous oublierons de compter les années.",
    "Je ne sais pas exactement ce que tu as fait de moi, petite louve, mais je sais que j’aime nos éclats de folie, notre complicité et ces instants où ta présence suffit à rendre le monde facile à vivre.",
    "Je ne prétendrai pas être un homme exempt de défauts. Je suis jaloux, parfois possessif, maladroit dans mes craintes et bien trop attaché à l’idée de ne pas perdre le contrôle. Je supporte difficilement de savoir qu’un autre pourrait prétendre à cette place que, dans mes pensées, je voudrais garder auprès de toi. Peut-être est-ce de l’orgueil, peut-être une peur mal apprivoisée, ou simplement cette envie déraisonnable d’être celui que tu cherches lorsque le monde devient trop lourd à porter.",
    "J’ai déposé dans le creux de tes petites mains une partie de moi que je gardais autrefois sous des chaînes. Je t’ai laissé voir mes craintes, mes maladresses et ces morceaux de mon âme que je n’expose qu’à contrecœur. Et voilà que je me surprends à conserver chaque détail de nos souvenirs comme on protège les dernières pages d’un livre dont on redoute la fin.",
    "Tu es cette rose que mes doigts endoloris n’ont pas peur de cueillir, celle dont je ne cherche pas les épines avant d’admirer les pétales.",
    "Je voudrais tes lèvres, tes bras, tes délires et toutes ces petites habitudes qui n’appartiennent qu’à toi. Je voudrais nos petites querelles, nos réconciliations, nos danses improvisées et cette complicité que personne ne pourrait comprendre sans avoir vécu un peu de nous.",
    "Je ne sais pas encore quel nom donner à ce qui m’attache à toi. Je sais seulement que je n’ai aucune envie de le voir prendre fin.",
    "Alors, si tu me le permets, soyons cette exception dont les autres parlent sans jamais oser y croire. Laisse-moi apprendre à te choisir sans vouloir tout contrôler, à te protéger sans t’enfermer et à te rendre heureuse sans oublier de l’être moi-même.",
    "Et si un jour tu me demandes ce que je cherchais auprès de toi, je te répondrai simplement que je voulais être celui avec qui tu n’aurais jamais besoin de faire semblant.",
    "Car parmi toutes les places que la vie aurait pu m’offrir, c’est encore celle à tes côtés que je convoite le plus.",
  ],
  signature: '', // ex: '— Ton prénom' (laisse vide pour ne rien afficher)

  /* Après la lettre, avant la grande question */
  merci: {
    titre: "Merci de m'avoir écouté.",
    suite: "Et si, éventuellement, tu ne me choisis pas, tu peux cliquer sur non. Sinon, clique sur oui, pour que notre relation voie le jour.",
    bouton: 'Continuer',
  },

  /* 6. La grande question.
     « Oui » reste. « Non » et « J'ai besoin de réfléchir » fuient : ça revient à la même réponse. */
  question: '{surnom}, veux-tu être ma petite amie ?',
  boutonOui: 'Oui',
  boutonNon: 'Non',
  boutonReflechir: "J'ai besoin de réfléchir",
  tauntsNon: ['Non', 'Hé !', 'Raté.', 'Trop lent.', 'Presque.', 'Même pas en rêve.', 'Tu insistes ?', 'Il est timide.', 'Aucune chance.'],
  tauntsReflechir: ["J'ai besoin de réfléchir", 'Réfléchir ? Trop tard.', 'Tu as déjà ta réponse.', 'Tu réfléchis trop.', 'Coucou.', 'Non non non.', 'Souviens-toi de ta réponse.'],

  // Petite sortie honnête qui apparaît discrètement après quelques tentatives de fuite.
  // Mets sortie: '' pour la supprimer (déconseillé, voir le message de Claude).
  sortieApresEssais: 8,
  sortie: "Je plaisante. Si tu as vraiment besoin de temps, tu peux me le dire ici.",

  // Après son « Oui » : tout défile seul sur la photo. Chaque élément est soit :
  //   - une phrase (texte)
  //   - { image, texte } : une image avec une phrase dessous
  //   - { video, caption, credit } : une vidéo (elle appuie sur lecture), puis « Continuer »
  // Le dernier élément reste affiché.
  finOuiLignes: [
    "Merci de m'avoir choisi.",
    "J'espère pouvoir te rendre heureuse, et vice versa, parce que je te choisirais aujourd'hui, demain et les jours qui suivront.",
    "Bienvenue, miss.",
    "Dorénavant, ce sera <em>{lui} et Lino</em>, pour toujours et à jamais.",
    "Je veux bien avouer que quelque part, j'ai des sentiments pour toi, mais il est trop tôt pour te l'avouer. Alors soumettons-nous au pouvoir du temps, et vivons pleinement cette histoire qui débute.",
    "Alors… je me suis démarqué ?",
    "Je me sens tout bête, de toute façon. Mais j'ai bien aimé l'expérience de le faire.",
    "Et promis, cette fois-ci, je ne joue pas. Je te parle sans filtre.",
    "Alors si c'est un oui, définitif, sonne à ma porte. Aujourd'hui. Sinon, je saurai que c'est un non. Mais ce sera toujours toi et moi, même si on n'est pas en couple.",
    { image: 'img/meme.jpg', texte: "De toute façon, tu vas me supporter, je vais te supporter. 🤣" },
    { video: 'media/ce-que-je-pense.mp4', poster: 'img/poster.jpg',
      caption: "Une petite vidéo. Pas une déclaration : tout ce que je pense.",
      credit: '' /* ex: 'Vidéo de @pseudo' pour citer l'auteur */ },
    "Maintenant, la décision te revient.",
    "fiooooouuuuu 😂",
  ],
  finOui: { titre: '', suite: '' },
  finTemps: { titre: 'Prends tout ton temps.', suite: 'Je ne bouge pas. Et rien ne change entre nous.' },
}
