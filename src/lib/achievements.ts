import { getLocale } from './paraglide/runtime.js';

interface Metric {
	/** "{n}" é a meta; "{singular|plural}" escolhe a forma pela meta. */
	goal: string;
	names: [string, string, string, string];
}

const texts: Record<'pt' | 'en' | 'es' | 'fr', Record<string, Metric>> = {
	pt: {
		posts: {
			goal: 'Publique {n} {postagem|postagens}',
			names: ['Primeira linha', 'Pena afiada', 'Cronista', 'Prensa viva']
		},
		comments: {
			goal: 'Escreva {n} {comentário|comentários}',
			names: ['Puxando assunto', 'Boa conversa', 'Debatedor', 'Alma da roda']
		},
		upvotes: {
			goal: 'Receba {n} {voto positivo|votos positivos}',
			names: ['Aprovado', 'Bem-visto', 'Aclamado', 'Unanimidade']
		},
		top_post: {
			goal: 'Chegue a {n} {ponto|pontos} numa só postagem',
			names: ['Faísca', 'Chama', 'Fogueira', 'Incêndio']
		},
		likes_given: {
			goal: 'Dê {n} {voto positivo|votos positivos}',
			names: ['Joinha', 'Mão aberta', 'Incentivador', 'Torcida inteira']
		},
		followers: {
			goal: 'Tenha {n} {seguidor|seguidores}',
			names: ['Alguém escuta', 'Plateia', 'Referência', 'Farol']
		},
		following: {
			goal: 'Siga {n} {perfil|perfis}',
			names: ['Curioso', 'Antenado', 'Explorador de gente', 'Radar completo']
		},
		mutuals: {
			goal: 'Tenha {n} {amigo|amigos}',
			names: ['Aperto de mão', 'Turma', 'Círculo', 'Teia']
		},
		communities: {
			goal: 'Participe de {n} {comunidade|comunidades}',
			names: ['Primeira casa', 'Vizinhança', 'Nômade', 'Cidadão do mundo']
		},
		founder: {
			goal: 'Reúna {n} {membro|membros} em comunidades suas',
			names: ['Pedra fundamental', 'Anfitrião', 'Prefeito', 'Metrópole']
		},
		polls: {
			goal: 'Crie {n} {enquete|enquetes}',
			names: ['Pergunta no ar', 'Pesquisador', 'Instituto', 'Plebiscito']
		},
		poll_votes: {
			goal: 'Vote em {n} {enquete|enquetes}',
			names: ['Primeiro voto', 'Eleitor', 'Jurado', 'Voz do povo']
		},
		events_created: {
			goal: 'Crie {n} {evento|eventos}',
			names: ['Marcou presença', 'Organizador', 'Produtor', 'Mestre de cerimônias']
		},
		events_attended: {
			goal: 'Confirme presença em {n} {evento|eventos}',
			names: ['Convidado', 'Figurinha marcada', 'Habitué', 'Nunca falta']
		},
		reposts: {
			goal: 'Reposte {n} {postagem|postagens}',
			names: ['Passa adiante', 'Amplificador', 'Curador', 'Antena']
		},
		quotes: {
			goal: 'Cite {n} {postagem|postagens}',
			names: ['Entre aspas', 'Comentarista', 'Ensaísta', 'Enciclopédia']
		},
		media: {
			goal: 'Publique {n} {postagem|postagens} com mídia ou arquivo',
			names: ['Primeiro clique', 'Álbum', 'Galeria', 'Museu']
		},
		replies_received: {
			goal: 'Receba {n} {resposta|respostas}',
			names: ['Ecoou', 'Assunto do dia', 'Puxa-conversa', 'Praça lotada']
		},
		streak: {
			goal: 'Acesse o app por {n} {dia seguido|dias seguidos}',
			names: ['Aquecendo', 'Semana cheia', 'Mês de fogo', 'Inabalável']
		},
		days_active: {
			goal: 'Use o app em {n} {dia|dias diferentes}',
			names: ['De passagem', 'Morador', 'Veterano', 'Patrimônio']
		},
		posts_opened: {
			goal: 'Abra {n} {postagem|postagens}',
			names: ['Leitor', 'Devorador', 'Rato de biblioteca', 'Arquivo ambulante']
		},
		profiles_visited: {
			goal: 'Visite {n} {perfil|perfis}',
			names: ['Olá, vizinho', 'Visitante', 'Diplomata', 'Conhece todo mundo']
		},
		communities_visited: {
			goal: 'Visite {n} {comunidade|comunidades}',
			names: ['Turista', 'Mochileiro', 'Desbravador', 'Cartógrafo']
		},
		channels_visited: {
			goal: 'Visite {n} {canal|canais}',
			names: ['Porta aberta', 'Zapeador', 'Guia local', 'Chaveiro-mestre']
		},
		invites: {
			goal: 'Convide {n} {pessoa|pessoas}',
			names: ['Porta de entrada', 'Recrutador', 'Embaixador', 'Ímã de gente']
		},
		invited_verified: {
			goal: 'Convide {n} {pessoa que recebeu|pessoas que receberam} verificação',
			names: ['Olho clínico', 'Caça-talentos', 'Padrinho de estrelas', 'Toque de ouro']
		},
		invited_authors: {
			goal: 'Convide {n} {pessoa que publicou|pessoas que publicaram} algo',
			names: ['Deu voz', 'Incubadora', 'Redação própria', 'Escola de autores']
		},
		invited_inviters: {
			goal: 'Convide {n} {pessoa que também trouxe|pessoas que também trouxeram} alguém',
			names: ['Corrente', 'Efeito dominó', 'Mentor de recrutas', 'Fábrica de embaixadores']
		},
		invite_tree: {
			goal: 'Tenha {n} {pessoa|pessoas} na sua árvore de convites',
			names: ['Broto', 'Árvore frondosa', 'Bosque', 'Floresta']
		}
	},
	en: {
		posts: {
			goal: 'Publish {n} {post|posts}',
			names: ['First line', 'Sharp quill', 'Chronicler', 'Living press']
		},
		comments: {
			goal: 'Write {n} {comment|comments}',
			names: ['Ice breaker', 'Good talk', 'Debater', 'Heart of the circle']
		},
		upvotes: {
			goal: 'Receive {n} {upvote|upvotes}',
			names: ['Approved', 'Well regarded', 'Acclaimed', 'Unanimous']
		},
		top_post: {
			goal: 'Reach {n} {point|points} on a single post',
			names: ['Spark', 'Flame', 'Bonfire', 'Wildfire']
		},
		likes_given: {
			goal: 'Give {n} {upvote|upvotes}',
			names: ['Thumbs up', 'Open hand', 'Cheerleader', 'Whole stadium']
		},
		followers: {
			goal: 'Have {n} {follower|followers}',
			names: ['Someone listens', 'Audience', 'Reference', 'Lighthouse']
		},
		following: {
			goal: 'Follow {n} {profile|profiles}',
			names: ['Curious', 'Tuned in', 'People explorer', 'Full radar']
		},
		mutuals: { goal: 'Have {n} {friend|friends}', names: ['Handshake', 'Crew', 'Circle', 'Web'] },
		communities: {
			goal: 'Join {n} {community|communities}',
			names: ['First home', 'Neighborhood', 'Nomad', 'World citizen']
		},
		founder: {
			goal: 'Gather {n} {member|members} in your communities',
			names: ['Cornerstone', 'Host', 'Mayor', 'Metropolis']
		},
		polls: {
			goal: 'Create {n} {poll|polls}',
			names: ['Open question', 'Researcher', 'Institute', 'Referendum']
		},
		poll_votes: {
			goal: 'Vote in {n} {poll|polls}',
			names: ['First vote', 'Voter', 'Juror', 'Voice of the people']
		},
		events_created: {
			goal: 'Create {n} {event|events}',
			names: ['Save the date', 'Organizer', 'Producer', 'Master of ceremonies']
		},
		events_attended: {
			goal: 'RSVP to {n} {event|events}',
			names: ['Guest', 'Familiar face', 'Regular', 'Never misses']
		},
		reposts: {
			goal: 'Repost {n} {post|posts}',
			names: ['Pass it on', 'Amplifier', 'Curator', 'Antenna']
		},
		quotes: {
			goal: 'Quote {n} {post|posts}',
			names: ['In quotes', 'Commentator', 'Essayist', 'Encyclopedia']
		},
		media: {
			goal: 'Publish {n} {post|posts} with media or files',
			names: ['First shot', 'Album', 'Gallery', 'Museum']
		},
		replies_received: {
			goal: 'Receive {n} {reply|replies}',
			names: ['Echo', 'Talk of the day', 'Conversation starter', 'Packed square']
		},
		streak: {
			goal: 'Open the app {n} {day|days} in a row',
			names: ['Warming up', 'Full week', 'Month on fire', 'Unshakable']
		},
		days_active: {
			goal: 'Use the app on {n} {different day|different days}',
			names: ['Passing by', 'Resident', 'Veteran', 'Landmark']
		},
		posts_opened: {
			goal: 'Open {n} {post|posts}',
			names: ['Reader', 'Devourer', 'Bookworm', 'Walking archive']
		},
		profiles_visited: {
			goal: 'Visit {n} {profile|profiles}',
			names: ['Hello, neighbor', 'Visitor', 'Diplomat', 'Knows everyone']
		},
		communities_visited: {
			goal: 'Visit {n} {community|communities}',
			names: ['Tourist', 'Backpacker', 'Trailblazer', 'Cartographer']
		},
		channels_visited: {
			goal: 'Visit {n} {channel|channels}',
			names: ['Open door', 'Channel hopper', 'Local guide', 'Master key']
		},
		invites: {
			goal: 'Invite {n} {person|people}',
			names: ['Way in', 'Recruiter', 'Ambassador', 'People magnet']
		},
		invited_verified: {
			goal: 'Invite {n} {person who got|people who got} verified',
			names: ['Sharp eye', 'Talent scout', 'Star maker', 'Golden touch']
		},
		invited_authors: {
			goal: 'Invite {n} {person who published|people who published} something',
			names: ['Gave a voice', 'Incubator', 'Own newsroom', 'School of authors']
		},
		invited_inviters: {
			goal: 'Invite {n} {person who also|people who also} brought someone',
			names: ['Chain link', 'Domino effect', 'Recruit mentor', 'Ambassador factory']
		},
		invite_tree: {
			goal: 'Have {n} {person|people} in your invite tree',
			names: ['Sprout', 'Leafy tree', 'Grove', 'Forest']
		}
	},
	es: {
		posts: {
			goal: 'Publica {n} {publicación|publicaciones}',
			names: ['Primera línea', 'Pluma afilada', 'Cronista', 'Imprenta viva']
		},
		comments: {
			goal: 'Escribe {n} {comentario|comentarios}',
			names: ['Rompehielos', 'Buena charla', 'Polemista', 'Alma del corro']
		},
		upvotes: {
			goal: 'Recibe {n} {voto positivo|votos positivos}',
			names: ['Aprobado', 'Bien visto', 'Aclamado', 'Unanimidad']
		},
		top_post: {
			goal: 'Llega a {n} {punto|puntos} en una sola publicación',
			names: ['Chispa', 'Llama', 'Hoguera', 'Incendio']
		},
		likes_given: {
			goal: 'Da {n} {voto positivo|votos positivos}',
			names: ['Pulgar arriba', 'Mano abierta', 'Animador', 'Toda la afición']
		},
		followers: {
			goal: 'Consigue {n} {seguidor|seguidores}',
			names: ['Alguien escucha', 'Público', 'Referente', 'Faro']
		},
		following: {
			goal: 'Sigue {n} {perfil|perfiles}',
			names: ['Curioso', 'Al tanto', 'Explorador de gente', 'Radar completo']
		},
		mutuals: {
			goal: 'Consigue {n} {amigo|amigos}',
			names: ['Apretón de manos', 'Pandilla', 'Círculo', 'Red']
		},
		communities: {
			goal: 'Participa en {n} {comunidade|comunidades}',
			names: ['Primer hogar', 'Vecindario', 'Nómada', 'Ciudadano del mundo']
		},
		founder: {
			goal: 'Reúne {n} {miembro|miembros} en tus comunidades',
			names: ['Primera piedra', 'Anfitrión', 'Alcalde', 'Metrópoli']
		},
		polls: {
			goal: 'Crea {n} {encuesta|encuestas}',
			names: ['Pregunta al aire', 'Investigador', 'Instituto', 'Plebiscito']
		},
		poll_votes: {
			goal: 'Vota en {n} {encuesta|encuestas}',
			names: ['Primer voto', 'Elector', 'Jurado', 'Voz del pueblo']
		},
		events_created: {
			goal: 'Crea {n} {evento|eventos}',
			names: ['Fecha marcada', 'Organizador', 'Productor', 'Maestro de ceremonias']
		},
		events_attended: {
			goal: 'Confirma asistencia a {n} {evento|eventos}',
			names: ['Invitado', 'Cara conocida', 'Habitual', 'Nunca falta']
		},
		reposts: {
			goal: 'Reposta {n} {publicación|publicaciones}',
			names: ['Pásalo', 'Amplificador', 'Curador', 'Antena']
		},
		quotes: {
			goal: 'Cita {n} {publicación|publicaciones}',
			names: ['Entre comillas', 'Comentarista', 'Ensayista', 'Enciclopedia']
		},
		media: {
			goal: 'Publica {n} {publicación|publicaciones} con medios o archivos',
			names: ['Primera toma', 'Álbum', 'Galería', 'Museo']
		},
		replies_received: {
			goal: 'Recibe {n} {respuesta|respuestas}',
			names: ['Eco', 'Tema del día', 'Tema de conversación', 'Plaza llena']
		},
		streak: {
			goal: 'Entra en la app {n} {día seguido|días seguidos}',
			names: ['Calentando', 'Semana completa', 'Mes en llamas', 'Inquebrantable']
		},
		days_active: {
			goal: 'Usa la app en {n} {día distinto|días distintos}',
			names: ['De paso', 'Residente', 'Veterano', 'Patrimonio']
		},
		posts_opened: {
			goal: 'Abre {n} {publicación|publicaciones}',
			names: ['Lector', 'Devorador', 'Ratón de biblioteca', 'Archivo andante']
		},
		profiles_visited: {
			goal: 'Visita {n} {perfil|perfiles}',
			names: ['Hola, vecino', 'Visitante', 'Diplomático', 'Conoce a todos']
		},
		communities_visited: {
			goal: 'Visita {n} {comunidade|comunidades}',
			names: ['Turista', 'Mochilero', 'Pionero', 'Cartógrafo']
		},
		channels_visited: {
			goal: 'Visita {n} {canal|canales}',
			names: ['Puerta abierta', 'Zapeador', 'Guía local', 'Llave maestra']
		},
		invites: {
			goal: 'Invita a {n} {persona|personas}',
			names: ['Puerta de entrada', 'Reclutador', 'Embajador', 'Imán de gente']
		},
		invited_verified: {
			goal: 'Invita a {n} {persona que recibió|personas que recibieron} verificación',
			names: ['Buen ojo', 'Cazatalentos', 'Padrino de estrellas', 'Toque de oro']
		},
		invited_authors: {
			goal: 'Invita a {n} {persona que haya publicado|personas que hayan publicado} algo',
			names: ['Diste voz', 'Incubadora', 'Redacción propia', 'Escuela de autores']
		},
		invited_inviters: {
			goal: 'Invita a {n} {persona que también haya traído|personas que también hayan traído} a alguien',
			names: ['Cadena', 'Efecto dominó', 'Mentor de reclutas', 'Fábrica de embajadores']
		},
		invite_tree: {
			goal: 'Ten {n} {persona|personas} en tu árbol de invitaciones',
			names: ['Brote', 'Árbol frondoso', 'Arboleda', 'Bosque']
		}
	},
	fr: {
		posts: {
			goal: 'Publiez {n} {publication|publications}',
			names: ['Première ligne', 'Plume aiguisée', 'Chroniqueur', 'Presse vivante']
		},
		comments: {
			goal: 'Écrivez {n} {commentaire|commentaires}',
			names: ['Brise-glace', 'Belle causerie', 'Débatteur', 'Âme du cercle']
		},
		upvotes: {
			goal: 'Recevez {n} {vote positif|votes positifs}',
			names: ['Approuvé', 'Bien vu', 'Acclamé', 'Unanimité']
		},
		top_post: {
			goal: 'Atteignez {n} {point|points} sur une seule publication',
			names: ['Étincelle', 'Flamme', 'Brasier', 'Incendie']
		},
		likes_given: {
			goal: 'Donnez {n} {vote positif|votes positifs}',
			names: ['Pouce levé', 'Main ouverte', 'Supporter', 'Tout le stade']
		},
		followers: {
			goal: 'Ayez {n} {abonné|abonnés}',
			names: ['On vous écoute', 'Public', 'Référence', 'Phare']
		},
		following: {
			goal: 'Suivez {n} {profil|profils}',
			names: ['Curieux', 'Branché', 'Explorateur de gens', 'Radar complet']
		},
		mutuals: {
			goal: 'Ayez {n} {ami|amis}',
			names: ['Poignée de main', 'Bande', 'Cercle', 'Toile']
		},
		communities: {
			goal: 'Rejoignez {n} {communauté|communautés}',
			names: ['Premier foyer', 'Voisinage', 'Nomade', 'Citoyen du monde']
		},
		founder: {
			goal: 'Réunissez {n} {membre|membres} dans vos communautés',
			names: ['Première pierre', 'Hôte', 'Maire', 'Métropole']
		},
		polls: {
			goal: 'Créez {n} {sondage|sondages}',
			names: ['Question ouverte', 'Enquêteur', 'Institut', 'Référendum']
		},
		poll_votes: {
			goal: 'Votez dans {n} {sondage|sondages}',
			names: ['Premier vote', 'Électeur', 'Juré', 'Voix du peuple']
		},
		events_created: {
			goal: 'Créez {n} {événement|événements}',
			names: ['À vos agendas', 'Organisateur', 'Producteur', 'Maître de cérémonie']
		},
		events_attended: {
			goal: 'Participez à {n} {événement|événements}',
			names: ['Invité', 'Visage connu', 'Habitué', 'Jamais absent']
		},
		reposts: {
			goal: 'Repartagez {n} {publication|publications}',
			names: ['Fais passer', 'Amplificateur', 'Curateur', 'Antenne']
		},
		quotes: {
			goal: 'Citez {n} {publication|publications}',
			names: ['Entre guillemets', 'Commentateur', 'Essayiste', 'Encyclopédie']
		},
		media: {
			goal: 'Publiez {n} {publication|publications} avec média ou fichier',
			names: ['Premier cliché', 'Album', 'Galerie', 'Musée']
		},
		replies_received: {
			goal: 'Recevez {n} {réponse|réponses}',
			names: ['Écho', 'Sujet du jour', 'Lanceur de débats', 'Place comble']
		},
		streak: {
			goal: 'Ouvrez l’appli {n} {jour|jours} d’affilée',
			names: ['Échauffement', 'Semaine pleine', 'Mois de feu', 'Inébranlable']
		},
		days_active: {
			goal: 'Utilisez l’appli {n} {jour différent|jours différents}',
			names: ['De passage', 'Résident', 'Vétéran', 'Monument']
		},
		posts_opened: {
			goal: 'Ouvrez {n} {publication|publications}',
			names: ['Lecteur', 'Dévoreur', 'Rat de bibliothèque', 'Archive vivante']
		},
		profiles_visited: {
			goal: 'Visitez {n} {profil|profils}',
			names: ['Salut, voisin', 'Visiteur', 'Diplomate', 'Connaît tout le monde']
		},
		communities_visited: {
			goal: 'Visitez {n} {communauté|communautés}',
			names: ['Touriste', 'Routard', 'Pionnier', 'Cartographe']
		},
		channels_visited: {
			goal: 'Visitez {n} {salon|salons}',
			names: ['Porte ouverte', 'Zappeur', 'Guide local', 'Passe-partout']
		},
		invites: {
			goal: 'Invitez {n} {personne|personnes}',
			names: ['Porte d’entrée', 'Recruteur', 'Ambassadeur', 'Aimant à monde']
		},
		invited_verified: {
			goal: 'Invitez {n} {personne qui a été vérifiée|personnes qui ont été vérifiées}',
			names: ['Œil avisé', 'Chasseur de talents', 'Parrain d’étoiles', 'Main en or']
		},
		invited_authors: {
			goal: 'Invitez {n} {personne qui a publié|personnes qui ont publié}',
			names: ['Une voix de plus', 'Incubateur', 'Rédaction maison', 'École d’auteurs']
		},
		invited_inviters: {
			goal: 'Invitez {n} {personne qui a aussi|personnes qui ont aussi} amené quelqu’un',
			names: ['Maillon', 'Effet domino', 'Mentor de recrues', 'Fabrique d’ambassadeurs']
		},
		invite_tree: {
			goal: 'Ayez {n} {personne|personnes} dans votre arbre d’invitations',
			names: ['Pousse', 'Arbre touffu', 'Bosquet', 'Forêt']
		}
	}
};

/** Nome e meta de uma conquista no idioma da tela. */
export function achievementText(metric: string, tier: number, goal: number) {
	const text = texts[getLocale()][metric];
	return {
		name: text?.names[tier - 1] ?? metric,
		goal:
			text?.goal
				.replace('{n}', goal.toLocaleString(getLocale()))
				// "{singular|plural}": a forma certa para a meta.
				.replace(/\{([^|}]*)\|([^}]*)\}/g, (_, one: string, many: string) =>
					new Intl.PluralRules(getLocale()).select(goal) === 'one' ? one : many
				) ?? String(goal)
	};
}
