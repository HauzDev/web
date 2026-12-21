import type { Landing } from './types.ts';

// Textos de docs/roteiro-novo.md; datos de ejemplo del Apéndice C.
export default {
	meta: {
		title: 'Hauz.dev · la casa de quien desarrolla',
		description:
			'Feed, comunidades, eventos y reconocimiento para quien desarrolla. Conecta GitHub y muestra lo que construyes. Acceso por invitación.',
		ogDescription:
			'Haus significa casa en alemán. Hauz.dev es la casa de quien desarrolla, donde la conversación y el trabajo viven juntos.'
	},
	nav: {
		label: 'Principal',
		features: 'Conocer',
		how: 'Invitación',
		faq: 'Preguntas',
		login: 'Entrar',
		haveInvite: 'Tengo una invitación',
		openApp: 'Abrir Hauz.dev',
		wantInvite: 'Cómo conseguir invitación',
		skip: 'Saltar al registro'
	},
	hero: {
		eyebrow: 'hauz.dev · la casa de quien desarrolla',
		title: 'Tu código tiene casa.',
		text: 'Publica lo que estás construyendo, reúne a la gente alrededor y deja que GitHub cuente el resto. Hauz.dev es el lugar donde la conversación y el trabajo viven juntos.',
		primary: 'Tengo una invitación',
		primaryHint: 'Hauz.dev funciona por invitación. ¿Ya recibiste un código? Empieza aquí.',
		secondary: 'Conocer la casa',
		noInvite: '¿Sin invitación? Te explicamos cómo conseguir una, más abajo.',
		invited: {
			title: 'Alguien guardó una llave para ti.',
			text: 'Te invitaron a Hauz.dev. Crea tu cuenta y entra.',
			primary: 'Usar mi invitación',
			note: 'El código ya está completado.'
		},
		demo: {
			alt: 'Ejemplo de publicación en Hauz.dev: un repositorio recibió tres commits, alguien comentó «Por fin arreglaron la caché» y otra persona dejó un reconocimiento.',
			commits: 'recibió 3 commits en',
			branch: 'main',
			comment: 'Por fin arreglaron la caché.',
			thanks: 'Gracias por revisar mi PR ayer.',
			minutes: 'hace 2 min'
		}
	},
	name: {
		line: 'Haus significa «casa» en alemán.',
		text: 'Cambiamos la «s» por una «z» y añadimos «.dev» al final para dejar claro de quién es esta casa. Hauz.dev es el lugar donde quien desarrolla llega, se quita los zapatos y se queda. Donde el proyecto tiene dirección, los amigos saben dónde encontrarte y lo que construiste sigue en la pared cuando la conversación termina.',
		close: 'Toda casa tiene habitaciones. Ven a conocer las nuestras.',
		pronounce: 'Cómo se dice',
		pronunciation: 'Se dice «jáuz», como «house», pero con acento alemán.',
		alt: 'La palabra Haus, casa en alemán, se transforma en Hauz.dev.'
	},
	feed: {
		kicker: 'La sala',
		title: 'La sala, por donde pasa todo el mundo.',
		text: 'El feed es lo primero que ves al abrir Hauz.dev, con publicaciones de las personas, comunidades y proyectos que sigues.',
		points: [
			[
				'Para ti.',
				'El feed sigue los intereses que elegiste. Nada de algoritmos misteriosos: los intereses están en tu configuración y los cambias cuando quieras.'
			],
			['Amigos.', 'Solo aparece quien sigues y te sigue de vuelta.'],
			[
				'Orden.',
				'Más recientes, más votados, más comentados, más vistos o menos votados, para quien disfruta rebuscar.'
			]
		],
		tabs: ['Para ti', 'Amigos'],
		sorts: ['Más recientes', 'Más votados', 'Más comentados', 'Más vistos', 'Menos votados'],
		actions: [
			'Votar a favor',
			'Votar en contra',
			'Comentar',
			'Republicar',
			'Citar',
			'Copiar enlace',
			'Denunciar'
		],
		posts: {
			text: 'Después de tres años huyendo, por fin entendí las mónadas. No me pidan que lo explique.',
			poll: '¿Qué base de datos para el proyecto nuevo?',
			options: ['Postgres', 'SQLite', 'un archivo JSON, confía'],
			github: 'recibió 3 commits en main'
		},
		close: 'Pero la sala es solo el comienzo. Cada tema merece su habitación.',
		alt: 'Ejemplo del feed de Hauz.dev, con las pestañas Para ti y Amigos y tres publicaciones: un texto, una encuesta y una actualización de GitHub.'
	},
	communities: {
		kicker: 'Las habitaciones',
		title: 'Una habitación para cada tema.',
		text: 'Las comunidades son espacios con canales. Cada canal trata un tema, los canales se agrupan en categorías y cada comunidad tiene su propio feed. La duda va a #ayuda, el anuncio a #novedades y el meme a #off-topic.',
		uses: [
			[
				'Proyecto abierto',
				'Separa anuncios, dudas, contribución y roadmap en canales distintos. La comunidad deja de responder la misma pregunta en cinco lugares.',
				['anuncios', 'dudas', 'contribuir', 'roadmap']
			],
			[
				'Grupo de estudio',
				'Un canal por materia, otro para materiales y otro para fijar el próximo encuentro.',
				['algoritmos', 'bases-de-datos', 'materiales', 'encuentros']
			],
			[
				'Juegos',
				'Devlog, playtest, arte y feedback, cada uno en su rincón.',
				['devlog', 'playtest', 'arte', 'feedback']
			],
			['Amigos', 'Un canal y ninguna regla. También vale.', ['general']]
		],
		categories: [
			['Empezando', ['bienvenida', 'reglas']],
			['Proyecto', ['novedades', 'ayuda', 'contribuir']],
			['Charla', ['off-topic', 'empleos']]
		],
		points: [
			['Plantillas.', 'La comunidad nace con canales listos.'],
			['Abierta o cerrada.', 'En las cerradas, apruebas las solicitudes de entrada.'],
			['Insignia.', 'Las comunidades oficiales están identificadas.'],
			['Presencia.', 'Disponible, no molestar, ausente o desconectado.']
		],
		question: '¿Cómo hago que el gráfico de barras se apile en vez de agruparse?',
		answers: [
			'Hay una opción `stack: true` en la configuración de la serie.',
			"Y si lo quieres en porcentaje, usa `stack: 'percent'`."
		],
		official: 'Proyecto destacado',
		members: 'Miembros',
		presence: ['Disponible', 'No molestar', 'Ausente', 'Desconectado'],
		close: 'Y cuando la casa necesita decidir algo, todo el mundo se sienta a la mesa.',
		alt: 'Ejemplo de comunidad con tres categorías: Empezando, Proyecto y Charla, cada una con sus canales.'
	},
	table: {
		kicker: 'La mesa',
		title: 'Decidir juntos. Encontrarse.',
		text: '',
		poll: {
			kicker: 'Encuesta',
			open: '¿Postgres o SQLite? ¿Tabs o espacios? ¿Lanzamiento el viernes, sí o no?',
			text: 'Crea una encuesta con 2 a 10 opciones, elige cuánto tiempo queda abierta y deja que la comunidad vote. Al terminar, el resultado queda ahí para que todos lo vean.',
			question: '¿Cómo se llamará la próxima versión?',
			options: [
				['Aurora', 28],
				['Basalto', 34],
				['Cometa', 25],
				['que elija el becario', 13]
			],
			ends: 'Termina en 2 días'
		},
		event: {
			kicker: 'Evento',
			open: 'Llamada de revisión, directo de lanzamiento, encuentro presencial, hackathon de fin de semana.',
			text: 'Crea el evento con título, descripción, fecha y lugar. Quien va hace clic en Voy a ir y todos ven cuántas personas estarán allí.',
			title: 'Revisión de la v2.0',
			when: 'sábado, 15 h · #general',
			going: 'Voy a ir',
			cancel: 'Cancelar asistencia',
			people: 'participantes'
		},
		pollAlt:
			'Ejemplo de encuesta: «¿Cómo se llamará la próxima versión?», con cuatro opciones. Basalto va ganando.',
		close:
			'Después de la conversación y la decisión, queda el recuerdo. Y toda casa tiene una pared de fotos.',
		alt: 'Ejemplo de evento: Revisión de la v2.0, sábado a las 15 h, en el canal general, con 24 participantes.'
	},
	wall: {
		kicker: 'La pared',
		title: 'El buen trabajo merece estar en la pared.',
		text: 'En la mayoría de los sitios, la ayuda que diste desaparece cuando la conversación sube. En Hauz.dev se queda en tu perfil.',
		recognition: [
			'Reconocimientos',
			'¿Alguien te ayudó a encontrar ese bug a las dos de la mañana? ¿Revisó tu primer PR con paciencia? ¿Explicó recursión por quinta vez sin perder la calma? Escribe un reconocimiento en el perfil de esa persona. Solo aparece después de que lo aprueba.',
			'Eliges quién puede enviarte reconocimientos (todo el mundo, solo amigos, solo mejores amigos o nadie) y quién puede comentarlos. Las organizaciones también envían y reciben.'
		],
		quotes: [
			['Me enseñó a usar git bisect y nunca volví a ser el mismo.', 'bruno', 'ceci'],
			['Respondió mi duda en #ayuda un domingo por la mañana.', 'davi', 'ana'],
			['Revisó 40 archivos de mi PR sin quejarse. Un héroe.', 'edu', 'fê']
		],
		tooltip: 'Escrito por {by}, aprobado por {approved}',
		achievements: [
			'Logros y reputación',
			'Tu perfil va desbloqueando logros a medida que participas. Quien visita ve cuántos tienes y cuáles faltan. Y tu participación se vuelve reputación: quien llega después ve tu trayectoria, no solo tu última publicación.',
			'12 de 30 desbloqueados'
		],
		verified: [
			'Verificación',
			'¿Mantienes un proyecto conocido? ¿Representas a una empresa? ¿Eres una persona conocida en la comunidad dev? Pide la insignia de verificado con tus enlaces y pruebas.'
		],
		verifiedLabel: 'Usuario verificado',
		profile: ['Perfil', 'El perfil es la puerta de tu habitación. Decórala.'],
		profileDemo: {
			name: 'ana',
			pronouns: 'ella',
			bio: 'Hago juegos pequeños y gráficos grandes.',
			org: 'Estudio Luciérnaga'
		},
		achievementsAlt: 'Estante de logros con 12 de 30 desbloqueados.',
		close: 'Lo que construyes se ve. Lo que ayudas a construir, también.',
		alt: 'Tres reconocimientos de ejemplo colgados en un perfil.'
	},
	gate: {
		kicker: 'La portería',
		title: 'Del grupo de cinco amigos al proyecto con miles de personas.',
		text: 'En Hauz.dev, cada comunidad tiene roles con nombre, color, posición en la jerarquía y permisos. Tú decides quién publica, quién comenta, quién fija, quién crea eventos y quién modera.',
		roles: ['Mantenedores', 'Moderación', 'Contribuidores', 'Miembros'],
		groups: ['Generales', 'Publicaciones', 'Gestión'],
		permissions: ['Ver canales', 'Crear publicaciones', 'Fijar publicaciones', 'Gestionar roles'],
		unsaved: 'Hay cambios sin guardar',
		save: 'Guardar',
		questions: [
			[
				'¿Y si quiero un canal donde solo publique el equipo?',
				'Cada canal puede permitir, bloquear o dejar neutro cada permiso para un rol o persona.'
			],
			[
				'¿Y cuando alguien se pasa de la raya?',
				'Silencia unos minutos, expulsa o banea. Oculta una publicación y restáurala después si fue un error.'
			],
			[
				'¿Y si la comunidad es cerrada?',
				'Las solicitudes de entrada llegan a una cola para aprobar o rechazar.'
			],
			[
				'¿Y las denuncias?',
				'Cada denuncia muestra quién denunció, el motivo, quién decidió y por qué.'
			],
			[
				'¿Y si alguien del equipo mete la pata?',
				'Todo lo que hace el equipo queda en un registro de auditoría.'
			],
			[
				'¿Y si tengo que dejar el proyecto?',
				'Transfiere la comunidad. Hay que mantener pulsado el botón cinco segundos, porque no se puede deshacer.'
			]
		],
		hold: 'Mantén pulsado 5 segundos para transferir',
		holding: 'Sigue pulsando…',
		close: 'La moderación aparece cuando la necesitas y no estorba cuando no.',
		alt: 'Editor de roles con cuatro roles y los permisos agrupados en Generales, Publicaciones y Gestión.'
	},
	office: {
		kicker: 'La oficina',
		title: 'Habla como equipo, no solo como persona.',
		text: 'Crea una organización para tu proyecto, estudio o empresa. Tiene perfil propio, nombre de usuario propio y publica con su propia voz.',
		points: [
			'Invita al equipo y da a cada persona solo lo que necesita: publicar en nombre de la organización, votar, seguir, editar el perfil, aprobar reconocimientos.',
			'Cambia de cuenta con un clic para publicar como organización y vuelve a tu cuenta personal.',
			'Con la afiliación, la organización aparece junto a tu nombre.',
			'Lo que cada persona hace en nombre de la organización queda en la auditoría.'
		],
		org: 'Estudio Luciérnaga',
		post: 'La demo de nuestro nuevo juego sale el viernes. Quien probó el playtest tendrá su nombre en los créditos.',
		by: 'por ana',
		switcher: ['ana', 'Estudio Luciérnaga'],
		alt: 'Perfil de una organización de ejemplo con insignia, tres personas afiliadas y un anuncio publicado por una de ellas.'
	},
	workshop: {
		kicker: 'El taller',
		title: 'Toda casa de dev tiene un taller.',
		text: '',
		github: 'GitHub',
		steps: [
			'En la configuración, abre Integraciones de GitHub e indica el repositorio con el formato dueño/repositorio. Copia la URL y el secreto (el secreto se muestra una sola vez).',
			'En GitHub, crea un webhook con esa URL y ese secreto.',
			'Los pushes, releases e issues se convierten en publicaciones automáticamente.'
		],
		apps: 'Apps',
		appPoints: [
			'Crea bots para tu organización. Cada app tiene nombre de usuario, imagen, token y una lista de permisos solicitados al instalarla.',
			'Pública (cualquiera la instala) o privada (lista de permitidos).',
			'Generar un nuevo token invalida el anterior y cierra las conexiones abiertas.',
			'La app solo recibe permisos que quien la instala también tiene.',
			'Hasta 20 apps por comunidad, identificadas con la etiqueta APP. Las apps verificadas tienen insignia propia.'
		],
		bots: [
			['Portero', 'bienvenida'],
			['Deploy', 'estado del deploy'],
			['Lunes', 'encuesta semanal'],
			['Recordatorio', 'aviso de evento']
		],
		botsNote: 'Ejemplos de bots. No son apps ofrecidas por Hauz.dev.',
		appAlt: 'Tarjeta de una app de ejemplo con etiqueta APP e insignia de verificada.',
		push: 'se convirtió en publicación',
		close: 'Si se puede automatizar, alguien aquí lo va a automatizar. Ahora se puede.',
		alt: 'Un git push en la terminal se convierte en una publicación en el feed de Hauz.dev.'
	},
	lock: {
		kicker: 'La cerradura',
		title: 'Tu casa, tu llave.',
		text: '',
		security: 'Seguridad',
		privacy: 'Privacidad',
		left: [
			'Entra con **passkey**, sin contraseña',
			'**Verificación en dos pasos** con app autenticadora y códigos de recuperación',
			'Ve y cierra **sesiones** abiertas',
			'Usa **varias cuentas** y alterna entre ellas'
		],
		right: [
			'**Cuenta privada**: solo quien aceptes ve lo que publicas',
			'Elige **quién puede comentar**',
			'**Oculta la lista** de a quién sigues',
			'Decide si tu perfil **aparece en los buscadores**',
			'Elige, uno por uno, **qué se puede registrar** de tu navegación, o desactívalo todo'
		],
		extra:
			'Los perfiles bloqueados no interactúan contigo; los enlaces externos piden confirmación, salvo los dominios de tu lista de confianza.',
		close: 'Tú decides quién entra. En la casa y en tus datos.',
		alt: ''
	},
	bell: {
		kicker: 'El timbre',
		title: 'Solo suena cuando importa.',
		text: 'Elige qué se convierte en notificación en Hauz.dev, en el navegador y por correo. Nuevo seguidor, comentario, reconocimiento, evento: cada uno tiene su interruptor.',
		details: [
			'Botón de prueba para notificaciones del navegador.',
			'En iPhone y iPad, las notificaciones requieren añadir Hauz.dev a la pantalla de inicio.',
			'Todo correo tiene baja con un clic.'
		],
		presence:
			'Disponible, no molestar, ausente o desconectado. Cuando estás concentrado, todos lo saben.',
		columns: ['Hauz.dev', 'Navegador', 'Correo'],
		rows: ['Nuevo seguidor', 'Comentario', 'Reconocimiento', 'Evento'],
		alt: 'Tabla de notificaciones con columnas para Hauz.dev, el navegador y el correo.'
	},
	windows: {
		kicker: 'Las ventanas',
		title: 'Cada uno decora a su manera.',
		text: 'Elige un tema, ajusta los colores y arma el degradado de tu perfil. Hauz.dev está disponible en portugués, inglés, español y francés.',
		themes: ['Claro', 'Oscuro', 'Sepia'],
		alt: 'La misma tarjeta de publicación en tres temas distintos.'
	},
	invite: {
		title: 'La puerta es estrecha a propósito.',
		text: 'Hauz.dev crece por recomendación. Cada persona que entra fue invitada por alguien que ya vive aquí. Así la conversación sigue buena, el feed sigue limpio y las comunidades crecen con gente que quiere estar en ellas.',
		haveCode: [
			'Ya tengo un código.',
			'Crea la cuenta, escribe el código y elige tu nombre de usuario.',
			'Crear cuenta'
		],
		noCode: [
			'Todavía no tengo.',
			'Pídeselo a quien te mostró Hauz.dev. Quien ya vive aquí genera invitaciones en la configuración.',
			'Copiar el enlace de Hauz.dev'
		],
		steps: [
			'Crea la cuenta (correo y contraseña o GitHub)',
			'Escribe el código',
			'Elige tu nombre de usuario'
		],
		hint: 'El código viene de alguien que ya está en Hauz.dev.',
		copied: 'Enlace copiado',
		message:
			'¡Hola! Quiero entrar en Hauz.dev y me acordé de ti. Allí solo se entra por invitación. ¿Tienes un código para mandarme?'
	},
	faq: {
		title: 'Preguntas frecuentes',
		items: [
			[
				'¿Qué es Hauz.dev?',
				'Una red social y un espacio de comunidades para quien desarrolla, con feed, canales, encuestas, eventos, reconocimientos e integración con GitHub.'
			],
			[
				'¿Por qué se llama Hauz.dev?',
				'Viene de Haus, casa en alemán. Cambiamos la «s» por la «z» y añadimos «.dev» para decir de quién es la casa.'
			],
			[
				'¿Necesito saber programar para entrar?',
				'No. Hauz.dev está hecho para quien desarrolla, pero cualquier persona invitada es bienvenida.'
			],
			[
				'¿Por qué hace falta invitación?',
				'Para crecer con gente que fue invitada por alguien y mantener la casa ordenada.'
			],
			[
				'¿Cómo consigo una invitación?',
				'Pídesela a alguien que ya tenga cuenta. Las invitaciones se generan en la configuración.'
			],
			[
				'¿Puedo entrar como empresa o proyecto?',
				'Sí. Crea tu cuenta personal y después una organización, con perfil, roles y bots.'
			],
			[
				'¿Funciona en el móvil?',
				'Sí, en el navegador. En iPhone y iPad, añade Hauz.dev a la pantalla de inicio para recibir notificaciones.'
			],
			[
				'¿Se registran mis datos?',
				'Solo lo que permitas. Cada tipo de registro se puede desactivar y el historial se puede borrar.'
			],
			['¿Puedo borrar mi cuenta?', 'Sí, en la configuración. La eliminación es permanente.'],
			['¿En qué idiomas está?', 'Portugués, inglés, español y francés.']
		],
		getCode: 'Mira cómo conseguir una'
	},
	final: {
		title: 'Entra. La casa es tuya.',
		text: 'Trae lo que estás construyendo. La gente adecuada ya está aquí.',
		primary: 'Crear cuenta',
		secondary: 'Entrar'
	},
	footer: {
		tagline: 'Haus es casa. Hauz.dev es la tuya.',
		home: 'Inicio',
		features: 'Conocer',
		login: 'Entrar',
		register: 'Crear cuenta'
	},
	sticky: 'Tengo una invitación'
} satisfies Landing as Landing;
