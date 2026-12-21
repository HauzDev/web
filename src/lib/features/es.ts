import type { Features } from './types.ts';

export default {
	communities: {
		name: 'Comunidades y canales',
		summary: 'Un espacio para cada grupo, con los temas separados en canales.',
		sections: [
			{
				title: 'Cómo empezar',
				steps: [
					'En la barra lateral, pulsa “Añadir comunidad”.',
					'Busca una comunidad existente o crea la tuya.',
					'Al crearla, elige una plantilla: Básico, Código abierto, Estudios, Producto o Juegos.'
				]
			},
			{
				title: 'Canales y categorías',
				text: 'Cada canal reúne las publicaciones de un tema, y las categorías agrupan canales relacionados. La comunidad también tiene su propio feed.'
			},
			{
				title: 'Quién puede verla',
				terms: [
					['Pública', 'Abierta a cualquiera.'],
					['Solo con cuenta', 'Visible solo para quien ha entrado en Hauz.'],
					['Privada', 'Para entrar hay que enviar una solicitud, que el equipo acepta o rechaza.']
				]
			},
			{
				title: 'En tu barra lateral',
				text: 'Arrastra las comunidades al orden que prefieras. El nombre de una comunidad no cambia después de crearla.'
			}
		]
	},
	posts: {
		name: 'Publicaciones y feed',
		summary: 'Texto, encuestas y conversaciones en un solo lugar.',
		sections: [
			{
				title: 'Cómo armar una publicación',
				text: 'Una publicación tiene título y puede combinar varios bloques de texto y encuestas, en el orden que quieras. Antes de publicar, elige la comunidad y el canal.'
			},
			{
				title: 'Encuestas',
				text: 'Una encuesta tiene de 2 a 10 opciones y permanece abierta 1 hora, 1 día, 3 días o 7 días.'
			},
			{
				title: 'Qué puedes hacer con una publicación',
				terms: [
					['Votar', 'A favor o en contra.'],
					['Comentar', 'Responde y sigue la conversación.'],
					['Repostear', 'Compártela tal cual o añade tu comentario.'],
					['Mencionar', 'La persona mencionada recibe un aviso.']
				]
			},
			{
				title: 'Feed general',
				text: 'Es la primera pantalla al entrar. Los intereses que indiques ayudan a personalizarlo.'
			}
		]
	},
	events: {
		name: 'Eventos',
		summary: 'Organiza encuentros en la comunidad y mira quién va.',
		sections: [
			{
				title: 'Crear un evento',
				steps: [
					'Quien puede gestionar eventos abre la configuración de la comunidad.',
					'Indica título, descripción, inicio y lugar.',
					'Elige el canal donde los miembros se reunirán en torno al evento.'
				]
			},
			{
				title: 'Asistir',
				text: 'Pulsa “Asistiré”. Si cambian los planes, cancela del mismo modo.'
			},
			{
				title: 'Avisos',
				text: 'Puedes recibir recordatorios, saber cuándo empieza o cambia un evento y, si lo organizas, quién confirmó.'
			}
		]
	},
	acknowledgments: {
		name: 'Reconocimientos',
		summary: 'Un registro en tu perfil de lo que tus amigos te vieron hacer.',
		sections: [
			{
				title: 'Del envío a tu perfil',
				steps: [
					'Un amigo escribe algo destacado que hiciste.',
					'Recibes una notificación.',
					'Lo apruebas o rechazas.',
					'Solo los aprobados aparecen en tu perfil.'
				]
			},
			{
				title: 'Quiénes son tus amigos',
				text: 'Dos personas que se siguen son amigas. Solo los amigos pueden enviar reconocimientos.'
			},
			{
				title: 'Tus límites',
				text: 'En la configuración decides quién puede enviar reconocimientos y comentarlos, hasta limitarlo a mejores amigos o a nadie.'
			}
		]
	},
	profile: {
		name: 'Perfil y privacidad',
		summary: 'Cómo apareces y quién puede verte o responderte.',
		sections: [
			{
				title: 'Tu perfil',
				text: 'Nombre, biografía, pronombres y reconocimientos aprobados. Pueden seguirte y puedes marcar mejores amigos.'
			},
			{
				title: 'Controles',
				terms: [
					['Cuenta privada', 'Para seguirte hay que esperar tu aprobación.'],
					['Quién ve tus publicaciones', 'Todos, seguidores o amigos.'],
					['Quién puede comentar', 'Desde todos hasta nadie.'],
					['Buscadores', 'Decides si tu perfil aparece.'],
					['Bloqueo', 'Los perfiles bloqueados no pueden interactuar contigo.']
				]
			},
			{
				title: 'Qué se registra',
				text: 'Cada tipo de registro, como publicaciones abiertas o perfiles visitados, tiene su interruptor. El historial se puede borrar.'
			},
			{
				title: 'Insignia de verificación',
				text: 'Envía nombre completo, comprobante y enlaces. La solicitud se revisa antes de mostrar la insignia.'
			}
		]
	},
	organizations: {
		name: 'Organizaciones y cuentas',
		summary: 'Actúa como tú o en nombre de un equipo sin salir de la app.',
		sections: [
			{
				title: 'Crear una organización',
				text: 'Envías una solicitud y sigues su revisión. Una vez aprobada, la organización tiene su propio perfil.'
			},
			{
				title: 'Trabajar en equipo',
				terms: [
					['Miembros', 'Invitados por la organización.'],
					['Roles', 'Definen lo que puede hacer cada miembro.'],
					['Acceso a comunidades', 'Se puede limitar a una lista.'],
					['Auditoría', 'Muestra quién hizo qué.']
				]
			},
			{
				title: 'Cambiar quién actúa',
				text: 'En el selector de cuentas, arriba en la barra lateral, entra como organización o cambia a otra cuenta personal. Puedes mantener varias cuentas en el mismo navegador.'
			}
		]
	},
	moderation: {
		name: 'Roles y moderación',
		summary: 'Reglas claras sobre quién puede hacer qué en cada comunidad.',
		sections: [
			{
				title: 'Roles',
				text: 'Cada rol tiene nombre, color, posición y permisos. Las posiciones mayores están más arriba, y quien gestiona roles solo cambia los inferiores al suyo.'
			},
			{
				title: 'Excepciones por canal',
				text: 'En un canal o categoría puedes permitir o denegar permisos a un rol o a una persona.'
			},
			{
				title: 'Herramientas',
				terms: [
					['Silenciar', 'Durante un tiempo definido.'],
					['Expulsar y banear', 'Sacan a la persona; el baneo impide volver.'],
					['Ocultar publicación', 'Desaparece de la comunidad y se puede restaurar.'],
					['Denuncias', 'Spam, acoso, odio y otros motivos, para resolver o descartar.'],
					['Auditoría', 'Registro de acciones, con el antes y el después.']
				]
			}
		]
	},
	security: {
		name: 'Seguridad de la cuenta',
		summary: 'Passkeys, segundo factor y control de dispositivos conectados.',
		sections: [
			{
				title: 'Entrar con passkey',
				text: 'Usa la biometría o la llave de seguridad del dispositivo, sin escribir contraseña.'
			},
			{
				title: 'Activar la verificación en dos pasos',
				steps: [
					'Abre la configuración y busca la autenticación en dos factores.',
					'Añade la clave mostrada en tu aplicación autenticadora.',
					'Introduce el código generado para confirmar.'
				]
			},
			{ title: 'Sesiones', text: 'Ve los dispositivos conectados y cierra uno o todos los demás.' },
			{
				title: 'Invitaciones',
				text: 'Crear una cuenta requiere un código de invitación. En la pantalla de invitaciones generas, copias y revocas los tuyos.'
			}
		]
	},
	notifications: {
		name: 'Notificaciones',
		summary: 'Entérate de lo ocurrido y elige qué merece un aviso.',
		sections: [
			{
				title: 'Qué llega',
				terms: [
					['Personas', 'Seguidores, solicitudes y mejores amigos.'],
					['Publicaciones', 'Comentarios, menciones, votos, reposts, citas y encuestas.'],
					['Eventos', 'Recordatorios, inicio, cambios y asistentes.'],
					['Comunidades', 'Solicitudes de entrada, roles y avisos de moderación.']
				]
			},
			{ title: 'Elige tus avisos', text: 'Cada tipo se activa o desactiva en la configuración.' },
			{
				title: 'Contador',
				text: 'La barra lateral muestra las no leídas y puedes marcarlas todas como leídas.'
			}
		]
	},
	github: {
		name: 'Integración con GitHub',
		summary: 'Novedades de tus repositorios publicadas automáticamente.',
		sections: [
			{
				title: 'Conectar un repositorio',
				steps: [
					'En la configuración, abre las integraciones e indica el repositorio.',
					'Copia la dirección del webhook y el secreto. El secreto solo se muestra una vez.',
					'En GitHub, añade ambos a los webhooks del repositorio.'
				]
			},
			{ title: 'Detener', text: 'Borra la integración cuando no quieras recibir más novedades.' }
		]
	}
} satisfies Features;
