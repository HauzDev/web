import type { Features } from './types.ts';

export default {
	communities: {
		name: 'Communautés et salons',
		summary: 'Un espace pour chaque groupe, avec les sujets répartis en salons.',
		sections: [
			{
				title: 'Pour commencer',
				steps: [
					'Dans la barre latérale, cliquez sur « Ajouter une communauté ».',
					'Cherchez une communauté existante ou créez la vôtre.',
					'À la création, choisissez un modèle : Basique, Open source, Études, Produit ou Jeux.'
				]
			},
			{
				title: 'Salons et catégories',
				text: 'Chaque salon rassemble les publications d’un sujet, et les catégories regroupent les salons liés. La communauté a aussi son propre fil.'
			},
			{
				title: 'Qui peut la voir',
				terms: [
					['Publique', 'Ouverte à tous.'],
					['Comptes uniquement', 'Visible seulement après connexion à Hauz.'],
					['Privée', 'L’entrée passe par une demande, acceptée ou refusée par l’équipe.']
				]
			},
			{
				title: 'Dans votre barre latérale',
				text: 'Faites glisser les communautés dans l’ordre voulu. Le nom d’une communauté ne change plus après sa création.'
			}
		]
	},
	posts: {
		name: 'Publications et fil',
		summary: 'Texte, sondages et conversations au même endroit.',
		sections: [
			{
				title: 'Composer une publication',
				text: 'Une publication a un titre et peut réunir plusieurs blocs de texte et sondages, dans l’ordre souhaité. Avant de publier, choisissez la communauté et le salon.'
			},
			{
				title: 'Sondages',
				text: 'Un sondage propose de 2 à 10 options et reste ouvert 1 heure, 1 jour, 3 jours ou 7 jours.'
			},
			{
				title: 'Que faire avec une publication',
				terms: [
					['Voter', 'Pour ou contre.'],
					['Commenter', 'Répondez et suivez la conversation.'],
					['Repartager', 'Telle quelle ou avec votre commentaire.'],
					['Mentionner', 'La personne mentionnée est prévenue.']
				]
			},
			{
				title: 'Fil général',
				text: 'C’est le premier écran après la connexion. Vos centres d’intérêt aident à le personnaliser.'
			}
		]
	},
	events: {
		name: 'Événements',
		summary: 'Organisez des rencontres dans la communauté et voyez qui vient.',
		sections: [
			{
				title: 'Créer un événement',
				steps: [
					'Une personne autorisée ouvre les réglages de la communauté.',
					'Indiquez le titre, la description, le début et le lieu.',
					'Choisissez le salon où les membres se retrouveront autour de l’événement.'
				]
			},
			{
				title: 'Participer',
				text: 'Touchez « Je participe ». Si vos plans changent, annulez de la même façon.'
			},
			{
				title: 'Alertes',
				text: 'Recevez des rappels, sachez quand un événement commence ou change et, si vous l’organisez, qui a confirmé.'
			}
		]
	},
	acknowledgments: {
		name: 'Reconnaissances',
		summary: 'Sur votre profil, la trace de ce que vos amis vous ont vu faire.',
		sections: [
			{
				title: 'De l’envoi au profil',
				steps: [
					'Un ami décrit une chose marquante que vous avez faite.',
					'Vous recevez une notification.',
					'Vous l’approuvez ou la rejetez.',
					'Seules les reconnaissances approuvées apparaissent.'
				]
			},
			{
				title: 'Qui sont vos amis',
				text: 'Deux personnes qui se suivent sont amies. Seuls les amis peuvent envoyer des reconnaissances.'
			},
			{
				title: 'Vos limites',
				text: 'Les réglages déterminent qui peut en envoyer et les commenter, jusqu’aux meilleurs amis seulement ou personne.'
			}
		]
	},
	profile: {
		name: 'Profil et confidentialité',
		summary: 'Comment vous apparaissez et qui peut voir ou répondre.',
		sections: [
			{
				title: 'Votre profil',
				text: 'Nom, biographie, pronoms et reconnaissances approuvées. On peut vous suivre et vous pouvez choisir vos meilleurs amis.'
			},
			{
				title: 'Contrôles',
				terms: [
					['Compte privé', 'Vous suivre nécessite votre accord.'],
					['Qui voit vos publications', 'Tout le monde, abonnés ou amis.'],
					['Qui peut commenter', 'De tout le monde à personne.'],
					['Moteurs de recherche', 'Vous décidez si le profil y apparaît.'],
					['Blocage', 'Les profils bloqués ne peuvent pas interagir avec vous.']
				]
			},
			{
				title: 'Ce qui est enregistré',
				text: 'Chaque type d’enregistrement, comme les publications ouvertes ou les profils visités, a son interrupteur. L’historique peut être effacé.'
			},
			{
				title: 'Badge de vérification',
				text: 'Envoyez nom complet, justificatif et liens. La demande est examinée avant l’affichage du badge.'
			}
		]
	},
	organizations: {
		name: 'Organisations et comptes',
		summary: 'Agissez en votre nom ou pour une équipe sans quitter l’application.',
		sections: [
			{
				title: 'Créer une organisation',
				text: 'Vous envoyez une demande et suivez son examen. Une fois approuvée, l’organisation a son propre profil.'
			},
			{
				title: 'Travailler en équipe',
				terms: [
					['Membres', 'Invités par l’organisation.'],
					['Rôles', 'Définissent ce que chacun peut faire.'],
					['Accès aux communautés', 'Peut être limité à une liste.'],
					['Journal d’audit', 'Montre qui a fait quoi.']
				]
			},
			{
				title: 'Changer d’identité',
				text: 'Depuis le sélecteur de compte, en haut de la barre latérale, agissez comme organisation ou passez à un autre compte personnel. Plusieurs comptes peuvent rester connectés dans le navigateur.'
			}
		]
	},
	moderation: {
		name: 'Rôles et modération',
		summary: 'Des règles claires sur qui peut faire quoi dans chaque communauté.',
		sections: [
			{
				title: 'Rôles',
				text: 'Chaque rôle a un nom, une couleur, une position et des permissions. Une position plus élevée prime, et on ne modifie que les rôles sous le sien.'
			},
			{
				title: 'Exceptions par salon',
				text: 'Dans un salon ou une catégorie, autorisez ou refusez des permissions à un rôle ou à une personne.'
			},
			{
				title: 'Outils',
				terms: [
					['Rendre muet', 'Pour une durée définie.'],
					['Expulser et bannir', 'Retirent la personne ; le bannissement empêche le retour.'],
					['Masquer une publication', 'Elle disparaît et peut être restaurée.'],
					['Signalements', 'Spam, harcèlement, haine et autres motifs, à résoudre ou rejeter.'],
					['Journal d’audit', 'Historique des actions, avec avant et après.']
				]
			}
		]
	},
	security: {
		name: 'Sécurité du compte',
		summary: 'Passkeys, second facteur et contrôle des appareils connectés.',
		sections: [
			{
				title: 'Se connecter avec une passkey',
				text: 'Utilisez la biométrie ou la clé de sécurité de l’appareil, sans mot de passe.'
			},
			{
				title: 'Activer la vérification en deux étapes',
				steps: [
					'Ouvrez les réglages et trouvez l’authentification à deux facteurs.',
					'Ajoutez la clé affichée à votre application d’authentification.',
					'Saisissez le code généré pour confirmer.'
				]
			},
			{
				title: 'Sessions',
				text: 'Consultez les appareils connectés et fermez-en un ou tous les autres.'
			},
			{
				title: 'Invitations',
				text: 'Créer un compte nécessite un code d’invitation. L’écran des invitations permet de générer, copier et révoquer les vôtres.'
			}
		]
	},
	notifications: {
		name: 'Notifications',
		summary: 'Sachez ce qui s’est passé et choisissez vos alertes.',
		sections: [
			{
				title: 'Ce que vous recevez',
				terms: [
					['Personnes', 'Abonnés, demandes de suivi et meilleurs amis.'],
					['Publications', 'Commentaires, mentions, votes, partages, citations et sondages.'],
					['Événements', 'Rappels, début, changements et participants.'],
					['Communautés', 'Demandes d’entrée, rôles et avis de modération.']
				]
			},
			{
				title: 'Choisir ses alertes',
				text: 'Chaque type s’active ou se désactive dans les réglages.'
			},
			{
				title: 'Compteur',
				text: 'La barre latérale indique les non lues, et vous pouvez tout marquer comme lu.'
			}
		]
	},
	github: {
		name: 'Intégration GitHub',
		summary: 'Les nouveautés de vos dépôts publiées automatiquement.',
		sections: [
			{
				title: 'Connecter un dépôt',
				steps: [
					'Dans les réglages, ouvrez les intégrations et indiquez le dépôt.',
					'Copiez l’adresse du webhook et le secret, affiché une seule fois.',
					'Sur GitHub, ajoutez-les aux webhooks du dépôt.'
				]
			},
			{
				title: 'Arrêter',
				text: 'Supprimez l’intégration quand vous ne voulez plus de mises à jour.'
			}
		]
	}
} satisfies Features;
