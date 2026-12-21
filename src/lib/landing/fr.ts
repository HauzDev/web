import type { Landing } from './types.ts';

// Textes de docs/roteiro-novo.md ; données d’exemple de l’annexe C.
export default {
	meta: {
		title: 'Hauz.dev · la maison de celles et ceux qui développent',
		description:
			'Fil, communautés, événements et reconnaissance pour les devs. Connectez GitHub et montrez ce que vous construisez. Sur invitation.',
		ogDescription:
			'Haus veut dire maison en allemand. Hauz.dev est la maison des devs, là où la conversation et le travail vivent ensemble.'
	},
	nav: {
		label: 'Principal',
		features: 'Découvrir',
		how: 'Invitation',
		faq: 'Questions',
		login: 'Se connecter',
		haveInvite: 'J’ai une invitation',
		openApp: 'Ouvrir Hauz.dev',
		wantInvite: 'Obtenir une invitation',
		skip: 'Aller à l’inscription'
	},
	hero: {
		eyebrow: 'hauz.dev · la maison des devs',
		title: 'Votre code a une maison.',
		text: 'Publiez ce que vous construisez, rassemblez les gens autour et laissez GitHub raconter le reste. Hauz.dev est l’endroit où la conversation et le travail vivent ensemble.',
		primary: 'J’ai une invitation',
		primaryHint: 'Hauz.dev fonctionne sur invitation. Vous avez déjà un code ? C’est ici.',
		secondary: 'Visiter la maison',
		noInvite: 'Pas d’invitation ? On explique comment en obtenir une, plus bas.',
		invited: {
			title: 'Quelqu’un vous a gardé une clé.',
			text: 'Vous avez été invité sur Hauz.dev. Créez votre compte et entrez.',
			primary: 'Utiliser mon invitation',
			note: 'Le code est déjà rempli.'
		},
		demo: {
			alt: 'Exemple de publication sur Hauz.dev : un dépôt a reçu trois commits, quelqu’un a commenté « Ils ont enfin réparé le cache » et une autre personne a laissé une reconnaissance.',
			commits: 'a reçu 3 commits sur',
			branch: 'main',
			comment: 'Ils ont enfin réparé le cache.',
			thanks: 'Merci d’avoir relu ma PR hier.',
			minutes: 'il y a 2 min'
		}
	},
	name: {
		line: 'Haus veut dire « maison » en allemand.',
		text: 'On a remplacé le « s » par un « z » et ajouté « .dev » à la fin pour dire clairement à qui appartient cette maison. Hauz.dev, c’est l’endroit où les devs arrivent, enlèvent leurs chaussures et restent. Où le projet a une adresse, où les amis savent où vous trouver et où ce que vous avez construit reste au mur une fois la conversation terminée.',
		close: 'Toute maison a ses pièces. Venez découvrir les nôtres.',
		pronounce: 'Prononciation',
		pronunciation: 'Ça se prononce « haouz », comme « house », avec l’accent allemand.',
		alt: 'Le mot Haus, maison en allemand, se transforme en Hauz.dev.'
	},
	feed: {
		kicker: 'Le salon',
		title: 'Le salon, là où tout le monde passe.',
		text: 'Le fil est la première chose que vous voyez en ouvrant Hauz.dev, avec les publications des personnes, communautés et projets que vous suivez.',
		points: [
			[
				'Pour vous.',
				'Le fil suit les centres d’intérêt que vous avez choisis. Pas d’algorithme mystérieux : vos intérêts sont dans vos paramètres et vous les changez quand vous voulez.'
			],
			['Amis.', 'Seulement les personnes que vous suivez et qui vous suivent en retour.'],
			[
				'Tri.',
				'Plus récents, plus votés, plus commentés, plus vus ou moins votés, pour qui aime fouiller.'
			]
		],
		tabs: ['Pour vous', 'Amis'],
		sorts: ['Plus récents', 'Plus votés', 'Plus commentés', 'Plus vus', 'Moins votés'],
		actions: [
			'Voter pour',
			'Voter contre',
			'Commenter',
			'Republier',
			'Citer',
			'Copier le lien',
			'Signaler'
		],
		posts: {
			text: 'Après trois ans à fuir, j’ai enfin compris les monades. Ne me demandez pas d’expliquer.',
			poll: 'Quelle base de données pour le nouveau projet ?',
			options: ['Postgres', 'SQLite', 'un fichier JSON, fais-moi confiance'],
			github: 'a reçu 3 commits sur main'
		},
		close: 'Mais le salon n’est que le début. Chaque sujet mérite sa pièce.',
		alt: 'Exemple du fil de Hauz.dev, avec les onglets Pour vous et Amis et trois publications : un texte, un sondage et une mise à jour GitHub.'
	},
	communities: {
		kicker: 'Les chambres',
		title: 'Une chambre pour chaque sujet.',
		text: 'Les communautés sont des espaces avec des salons. Chaque salon traite d’un sujet, les salons sont regroupés en catégories et chaque communauté a son propre fil. La question va dans #aide, l’annonce dans #nouveautés et le mème dans #off-topic.',
		uses: [
			[
				'Projet open source',
				'Séparez annonces, questions, contribution et roadmap dans des salons différents. La communauté arrête de répondre à la même question à cinq endroits.',
				['annonces', 'questions', 'contribuer', 'roadmap']
			],
			[
				'Groupe d’étude',
				'Un salon par matière, un autre pour les ressources et un autre pour fixer la prochaine rencontre.',
				['algorithmes', 'bases-de-données', 'ressources', 'rencontres']
			],
			[
				'Jeux',
				'Devlog, playtest, art et retours, chacun dans son coin.',
				['devlog', 'playtest', 'art', 'retours']
			],
			['Amis', 'Un salon et aucune règle. Ça marche aussi.', ['général']]
		],
		categories: [
			['Pour commencer', ['bienvenue', 'règles']],
			['Projet', ['nouveautés', 'aide', 'contribuer']],
			['Discussion', ['off-topic', 'emplois']]
		],
		points: [
			['Modèles.', 'La communauté naît avec des salons prêts.'],
			['Ouverte ou fermée.', 'Dans les fermées, vous approuvez les demandes d’entrée.'],
			['Badge.', 'Les communautés officielles sont identifiées.'],
			['Présence.', 'Disponible, ne pas déranger, absent ou hors ligne.']
		],
		question: 'Comment empiler le graphique en barres au lieu de les grouper ?',
		answers: [
			'Il y a une option `stack: true` dans la configuration de la série.',
			"Et pour des pourcentages, utilisez `stack: 'percent'`."
		],
		official: 'Projet important',
		members: 'Membres',
		presence: ['Disponible', 'Ne pas déranger', 'Absent', 'Hors ligne'],
		close: 'Et quand la maison doit décider quelque chose, tout le monde se met à table.',
		alt: 'Exemple de communauté avec trois catégories : Pour commencer, Projet et Discussion, chacune avec ses salons.'
	},
	table: {
		kicker: 'La table',
		title: 'Décider ensemble. Se retrouver.',
		text: '',
		poll: {
			kicker: 'Sondage',
			open: 'Postgres ou SQLite ? Tabs ou espaces ? Sortie vendredi, oui ou non ?',
			text: 'Créez un sondage de 2 à 10 options, choisissez combien de temps il reste ouvert et laissez la communauté voter. À la fin, le résultat reste visible pour tout le monde.',
			question: 'Quel nom pour la prochaine version ?',
			options: [
				['Aurore', 28],
				['Basalte', 34],
				['Comète', 25],
				['laissons le stagiaire choisir', 13]
			],
			ends: 'Se termine dans 2 jours'
		},
		event: {
			kicker: 'Événement',
			open: 'Appel de revue, live de lancement, rencontre en personne, hackathon du week-end.',
			text: 'Créez l’événement avec un titre, une description, une date et un lieu. Qui vient clique sur Je participe et tout le monde voit combien de personnes seront là.',
			title: 'Revue de la v2.0',
			when: 'samedi, 15 h · #général',
			going: 'Je participe',
			cancel: 'Annuler ma participation',
			people: 'participants'
		},
		pollAlt:
			'Exemple de sondage : « Quel nom pour la prochaine version ? », avec quatre options. Basalte est en tête.',
		close:
			'Après la conversation et la décision, il reste le souvenir. Et toute maison a son mur de photos.',
		alt: 'Exemple d’événement : Revue de la v2.0, samedi à 15 h, dans le salon général, avec 24 participants.'
	},
	wall: {
		kicker: 'Le mur',
		title: 'Le bon travail mérite d’être au mur.',
		text: 'Ailleurs, l’aide que vous avez apportée disparaît quand la conversation défile. Sur Hauz.dev, elle reste sur votre profil.',
		recognition: [
			'Reconnaissances',
			'Quelqu’un vous a aidé à trouver ce bug à deux heures du matin ? A relu votre première PR avec patience ? A expliqué la récursion pour la cinquième fois sans perdre son calme ? Écrivez une reconnaissance sur son profil. Elle n’apparaît qu’après son approbation.',
			'Vous choisissez qui peut vous envoyer des reconnaissances (tout le monde, seulement les amis, seulement les meilleurs amis ou personne) et qui peut les commenter. Les organisations en envoient et en reçoivent aussi.'
		],
		quotes: [
			['M’a appris git bisect et je n’ai plus jamais été le même.', 'bruno', 'ceci'],
			['A répondu à ma question dans #aide un dimanche matin.', 'davi', 'ana'],
			['A relu 40 fichiers de ma PR sans se plaindre. Héros.', 'edu', 'fê']
		],
		tooltip: 'Écrite par {by}, approuvée par {approved}',
		achievements: [
			'Succès et réputation',
			'Votre profil débloque des succès au fil de votre participation. Les visiteurs voient combien vous en avez et lesquels manquent. Et votre participation devient réputation : qui arrive après voit votre parcours, pas seulement votre dernière publication.',
			'12 sur 30 débloqués'
		],
		verified: [
			'Vérification',
			'Vous maintenez un projet connu ? Vous représentez une entreprise ? Vous êtes connu dans la communauté dev ? Demandez le badge vérifié avec vos liens et justificatifs.'
		],
		verifiedLabel: 'Utilisateur vérifié',
		profile: ['Profil', 'Votre profil est la porte de votre chambre. Décorez-la.'],
		profileDemo: {
			name: 'ana',
			pronouns: 'elle',
			bio: 'Je fais des petits jeux et de grands graphiques.',
			org: 'Studio Luciole'
		},
		achievementsAlt: 'Étagère de succès avec 12 sur 30 débloqués.',
		close: 'Ce que vous construisez se voit. Ce que vous aidez à construire aussi.',
		alt: 'Trois reconnaissances d’exemple accrochées sur un profil.'
	},
	gate: {
		kicker: 'La loge',
		title: 'Du groupe de cinq amis au projet avec des milliers de personnes.',
		text: 'Sur Hauz.dev, chaque communauté a des rôles avec un nom, une couleur, une position dans la hiérarchie et des permissions. Vous décidez qui publie, qui commente, qui épingle, qui crée des événements et qui modère.',
		roles: ['Mainteneurs', 'Modération', 'Contributeurs', 'Membres'],
		groups: ['Général', 'Publications', 'Gestion'],
		permissions: ['Voir les salons', 'Publier', 'Épingler', 'Gérer les rôles'],
		unsaved: 'Modifications non enregistrées',
		save: 'Enregistrer',
		questions: [
			[
				'Et si je veux un salon où seule l’équipe publie ?',
				'Chaque salon peut autoriser, bloquer ou laisser neutre chaque permission pour un rôle ou une personne.'
			],
			[
				'Et quand quelqu’un dépasse les bornes ?',
				'Rendez muet quelques minutes, expulsez ou bannissez. Masquez une publication et restaurez-la ensuite si c’était une erreur.'
			],
			[
				'Et si la communauté est fermée ?',
				'Les demandes d’entrée arrivent dans une file à approuver ou refuser.'
			],
			[
				'Et les signalements ?',
				'Chaque signalement montre qui a signalé, le motif, qui a décidé et pourquoi.'
			],
			[
				'Et si quelqu’un de l’équipe fait une bêtise ?',
				'Tout ce que fait l’équipe est consigné dans un journal d’audit.'
			],
			[
				'Et si je dois quitter le projet ?',
				'Transférez la communauté. Il faut maintenir le bouton cinq secondes, car l’action est irréversible.'
			]
		],
		hold: 'Maintenez 5 secondes pour transférer',
		holding: 'Continuez à maintenir…',
		close: 'La modération est là quand vous en avez besoin et ne gêne pas le reste du temps.',
		alt: 'Éditeur de rôles avec quatre rôles et les permissions regroupées en Général, Publications et Gestion.'
	},
	office: {
		kicker: 'Le bureau',
		title: 'Parlez en équipe, pas seulement en votre nom.',
		text: 'Créez une organisation pour votre projet, studio ou entreprise. Elle a son propre profil, son propre nom d’utilisateur et publie avec sa propre voix.',
		points: [
			'Invitez l’équipe et donnez à chacun seulement ce qu’il faut : publier au nom de l’organisation, voter, suivre, modifier le profil, approuver les reconnaissances.',
			'Changez de compte en un clic pour publier en tant qu’organisation, puis revenez à votre compte personnel.',
			'Avec l’affiliation, l’organisation apparaît à côté de votre nom.',
			'Ce que chacun fait au nom de l’organisation est consigné dans l’audit.'
		],
		org: 'Studio Luciole',
		post: 'La démo de notre nouveau jeu sort vendredi. Celles et ceux qui ont participé au playtest auront leur nom au générique.',
		by: 'par ana',
		switcher: ['ana', 'Studio Luciole'],
		alt: 'Profil d’une organisation d’exemple avec badge, trois personnes affiliées et une annonce publiée par l’une d’elles.'
	},
	workshop: {
		kicker: 'L’atelier',
		title: 'Toute maison de dev a son atelier.',
		text: '',
		github: 'GitHub',
		steps: [
			'Dans les paramètres, ouvrez Intégrations GitHub et indiquez le dépôt au format propriétaire/dépôt. Copiez l’URL et le secret (le secret n’est affiché qu’une fois).',
			'Sur GitHub, créez un webhook avec cette URL et ce secret.',
			'Les pushes, releases et issues deviennent automatiquement des publications.'
		],
		apps: 'Apps',
		appPoints: [
			'Créez des bots pour votre organisation. Chaque app a un nom d’utilisateur, une image, un jeton et une liste de permissions demandées à l’installation.',
			'Publique (tout le monde l’installe) ou privée (liste autorisée).',
			'Générer un nouveau jeton invalide l’ancien et ferme les connexions ouvertes.',
			'L’app ne reçoit que les permissions que possède aussi la personne qui l’installe.',
			'Jusqu’à 20 apps par communauté, identifiées par l’étiquette APP. Les apps vérifiées ont leur propre badge.'
		],
		bots: [
			['Portier', 'bienvenue'],
			['Deploy', 'état du déploiement'],
			['Lundi', 'sondage hebdo'],
			['Rappel', 'rappel d’événement']
		],
		botsNote: 'Exemples de bots. Ce ne sont pas des apps proposées par Hauz.dev.',
		appAlt: 'Carte d’une app d’exemple avec l’étiquette APP et un badge vérifié.',
		push: 'est devenu une publication',
		close: 'Si ça peut s’automatiser, quelqu’un ici va l’automatiser. Maintenant, c’est possible.',
		alt: 'Un git push dans le terminal devient une publication dans le fil de Hauz.dev.'
	},
	lock: {
		kicker: 'La serrure',
		title: 'Votre maison, votre clé.',
		text: '',
		security: 'Sécurité',
		privacy: 'Confidentialité',
		left: [
			'Connectez-vous avec une **passkey**, sans mot de passe',
			'**Vérification en deux étapes** avec appli d’authentification et codes de secours',
			'Voyez et fermez les **sessions** ouvertes',
			'Utilisez **plusieurs comptes** et passez de l’un à l’autre'
		],
		right: [
			'**Compte privé** : seules les personnes acceptées voient vos publications',
			'Choisissez **qui peut commenter**',
			'**Masquez la liste** des personnes que vous suivez',
			'Décidez si votre profil **apparaît dans les moteurs de recherche**',
			'Choisissez, élément par élément, **ce qui peut être enregistré** de votre navigation, ou coupez tout'
		],
		extra:
			'Les profils bloqués n’interagissent pas avec vous ; les liens externes demandent confirmation, sauf pour les domaines de votre liste de confiance.',
		close: 'Vous décidez qui entre. Dans la maison et dans vos données.',
		alt: ''
	},
	bell: {
		kicker: 'La sonnette',
		title: 'Elle ne sonne que quand ça compte.',
		text: 'Choisissez ce qui devient une notification sur Hauz.dev, dans le navigateur et par e-mail. Nouvel abonné, commentaire, reconnaissance, événement : chacun a son interrupteur.',
		details: [
			'Bouton de test pour les notifications du navigateur.',
			'Sur iPhone et iPad, les notifications demandent d’ajouter Hauz.dev à l’écran d’accueil.',
			'Chaque e-mail a un désabonnement en un clic.'
		],
		presence:
			'Disponible, ne pas déranger, absent ou hors ligne. Quand vous êtes concentré, tout le monde le sait.',
		columns: ['Hauz.dev', 'Navigateur', 'E-mail'],
		rows: ['Nouvel abonné', 'Commentaire', 'Reconnaissance', 'Événement'],
		alt: 'Tableau de notifications avec des colonnes pour Hauz.dev, le navigateur et l’e-mail.'
	},
	windows: {
		kicker: 'Les fenêtres',
		title: 'Chacun décore à sa façon.',
		text: 'Choisissez un thème, ajustez les couleurs et composez le dégradé de votre profil. Hauz.dev est disponible en portugais, anglais, espagnol et français.',
		themes: ['Clair', 'Sombre', 'Sépia'],
		alt: 'La même carte de publication dans trois thèmes différents.'
	},
	invite: {
		title: 'La porte est étroite exprès.',
		text: 'Hauz.dev grandit par recommandation. Chaque personne qui entre a été invitée par quelqu’un qui habite déjà ici. Ainsi la conversation reste bonne, le fil reste propre et les communautés grandissent avec des gens qui veulent y être.',
		haveCode: [
			'J’ai déjà un code.',
			'Créez le compte, saisissez le code et choisissez votre nom d’utilisateur.',
			'Créer un compte'
		],
		noCode: [
			'Je n’en ai pas encore.',
			'Demandez à la personne qui vous a montré Hauz.dev. Celles et ceux qui habitent ici génèrent des invitations dans les paramètres.',
			'Copier le lien de Hauz.dev'
		],
		steps: [
			'Créez le compte (e-mail et mot de passe ou GitHub)',
			'Saisissez le code',
			'Choisissez votre nom d’utilisateur'
		],
		hint: 'Le code vient de quelqu’un qui est déjà sur Hauz.dev.',
		copied: 'Lien copié',
		message:
			'Salut ! Je veux rejoindre Hauz.dev et j’ai pensé à toi. On n’y entre que sur invitation. Tu aurais un code à m’envoyer ?'
	},
	faq: {
		title: 'Questions fréquentes',
		items: [
			[
				'Qu’est-ce que Hauz.dev ?',
				'Un réseau social et un espace de communautés pour les devs, avec fil, salons, sondages, événements, reconnaissances et intégration GitHub.'
			],
			[
				'Pourquoi le nom Hauz.dev ?',
				'Il vient de Haus, maison en allemand. On a remplacé le « s » par un « z » et ajouté « .dev » pour dire à qui appartient la maison.'
			],
			[
				'Faut-il savoir programmer pour entrer ?',
				'Non. Hauz.dev est fait pour les devs, mais toute personne invitée est la bienvenue.'
			],
			[
				'Pourquoi faut-il une invitation ?',
				'Pour grandir avec des gens invités par quelqu’un et garder la maison bien rangée.'
			],
			[
				'Comment obtenir une invitation ?',
				'Demandez à quelqu’un qui a déjà un compte. Les invitations se génèrent dans les paramètres.'
			],
			[
				'Puis-je rejoindre en tant qu’entreprise ou projet ?',
				'Oui. Créez votre compte personnel, puis une organisation, avec profil, rôles et bots.'
			],
			[
				'Ça marche sur mobile ?',
				'Oui, dans le navigateur. Sur iPhone et iPad, ajoutez Hauz.dev à l’écran d’accueil pour recevoir les notifications.'
			],
			[
				'Mes données sont-elles enregistrées ?',
				'Seulement ce que vous autorisez. Chaque type d’enregistrement peut être désactivé et l’historique peut être effacé.'
			],
			[
				'Puis-je supprimer mon compte ?',
				'Oui, dans les paramètres. La suppression est définitive.'
			],
			['Dans quelles langues ?', 'Portugais, anglais, espagnol et français.']
		],
		getCode: 'Voir comment en obtenir une'
	},
	final: {
		title: 'Entrez. La maison est à vous.',
		text: 'Apportez ce que vous construisez. Les bonnes personnes sont déjà là.',
		primary: 'Créer un compte',
		secondary: 'Se connecter'
	},
	footer: {
		tagline: 'Haus, c’est la maison. Hauz.dev, c’est la vôtre.',
		home: 'Accueil',
		features: 'Découvrir',
		login: 'Se connecter',
		register: 'Créer un compte'
	},
	sticky: 'J’ai une invitation'
} satisfies Landing as Landing;
