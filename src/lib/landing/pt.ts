import type { Landing } from './types.ts';

// Textos de docs/roteiro-novo.md; dados de exemplo do Apêndice C.
export default {
	meta: {
		title: 'Hauz.dev · a casa de quem desenvolve',
		description:
			'Feed, comunidades, eventos e reconhecimento para quem desenvolve. Conecte o GitHub e mostre o que você constrói. Entrada por convite.',
		ogDescription:
			'Haus é casa em alemão. Hauz.dev é a casa de quem desenvolve, onde a conversa e o trabalho moram juntos.'
	},
	nav: {
		label: 'Principal',
		features: 'Conhecer',
		how: 'Convite',
		faq: 'Dúvidas',
		login: 'Entrar',
		haveInvite: 'Tenho um convite',
		openApp: 'Abrir o Hauz.dev',
		wantInvite: 'Como conseguir convite',
		skip: 'Pular para o cadastro'
	},
	hero: {
		eyebrow: 'hauz.dev · a casa de quem desenvolve',
		title: 'Seu código tem casa.',
		text: 'Poste o que está construindo, junte as pessoas em volta e deixe o GitHub contar o resto. O Hauz.dev é o lugar onde a conversa e o trabalho moram juntos.',
		primary: 'Tenho um convite',
		primaryHint: 'O Hauz.dev funciona por convite. Já recebeu um código? Começa aqui.',
		secondary: 'Conhecer a casa',
		noInvite: 'Sem convite? A gente explica como conseguir um, lá embaixo.',
		invited: {
			title: 'Alguém guardou uma chave para você.',
			text: 'Você foi convidado para o Hauz.dev. Crie sua conta e entre.',
			primary: 'Usar meu convite',
			note: 'O código já está preenchido.'
		},
		demo: {
			alt: 'Exemplo de postagem no Hauz.dev: um repositório recebeu três commits, alguém comentou “Finalmente arrumaram o cache” e outra pessoa deixou um reconhecimento.',
			commits: 'recebeu 3 commits em',
			branch: 'main',
			comment: 'Finalmente arrumaram o cache.',
			thanks: 'Obrigado por revisar meu PR ontem.',
			minutes: 'há 2 min'
		}
	},
	name: {
		line: 'Haus é casa em alemão.',
		text: 'A gente trocou o “s” pelo “z” e colocou um “.dev” no final para deixar claro de quem é essa casa. O Hauz.dev é o lugar onde quem desenvolve chega, tira o sapato e fica. Onde o projeto tem endereço, os amigos sabem onde te encontrar e o que você construiu continua na parede depois que a conversa acaba.',
		close: 'Toda casa tem cômodos. Vem conhecer os nossos.',
		pronounce: 'Como se fala',
		pronunciation: 'Fala-se “ráuz”, como “house”, só que com sotaque alemão.',
		alt: 'A palavra Haus, casa em alemão, se transforma em Hauz.dev.'
	},
	feed: {
		kicker: 'A sala',
		title: 'A sala, onde todo mundo passa.',
		text: 'O feed é o primeiro lugar que você vê ao abrir o Hauz.dev, com postagens das pessoas, comunidades e projetos que você acompanha.',
		points: [
			[
				'Para você.',
				'O feed segue os interesses que você escolheu. Nada de algoritmo misterioso: os interesses ficam nas suas configurações e você muda quando quiser.'
			],
			['Amigos.', 'Aparece só quem você segue e te segue de volta.'],
			[
				'Ordenação.',
				'Mais recentes, mais votados, mais comentados, mais vistos ou menos votados, para quem gosta de garimpar.'
			]
		],
		tabs: ['Para você', 'Amigos'],
		sorts: ['Mais recentes', 'Mais votados', 'Mais comentados', 'Mais vistos', 'Menos votados'],
		actions: [
			'Votar a favor',
			'Votar contra',
			'Comentar',
			'Repostar',
			'Comentar citando',
			'Copiar link',
			'Denunciar'
		],
		posts: {
			text: 'Depois de três anos fugindo, finalmente entendi monads. Não me peçam para explicar.',
			poll: 'Qual banco para o projeto novo?',
			options: ['Postgres', 'SQLite', 'um arquivo JSON, confia'],
			github: 'recebeu 3 commits em main'
		},
		close: 'Mas a sala é só o começo. Cada assunto merece um cômodo.',
		alt: 'Exemplo do feed do Hauz.dev, com as abas Para você e Amigos e três postagens: um texto, uma enquete e uma atualização do GitHub.'
	},
	communities: {
		kicker: 'Os quartos',
		title: 'Um quarto para cada assunto.',
		text: 'Comunidades são espaços com canais. Cada canal trata de um assunto, os canais ficam agrupados em categorias e cada comunidade tem o seu próprio feed. A dúvida vai para #ajuda, o anúncio vai para #novidades e o meme vai para #off-topic.',
		uses: [
			[
				'Projeto aberto',
				'Separe anúncios, dúvidas, contribuição e roadmap em canais diferentes. A comunidade para de responder a mesma pergunta em cinco lugares.',
				['anúncios', 'dúvidas', 'contribuindo', 'roadmap']
			],
			[
				'Grupo de estudos',
				'Um canal por matéria, outro para materiais e outro para marcar o próximo encontro.',
				['algoritmos', 'banco-de-dados', 'materiais', 'encontros']
			],
			[
				'Jogos',
				'Devlog, playtest, arte e feedback, cada um no seu canto.',
				['devlog', 'playtest', 'arte', 'feedback']
			],
			['Amigos', 'Um canal e regra nenhuma. Também vale.', ['geral']]
		],
		categories: [
			['Começando', ['boas-vindas', 'regras']],
			['Projeto', ['novidades', 'ajuda', 'contribuindo']],
			['Conversa', ['off-topic', 'vagas']]
		],
		points: [
			['Modelos.', 'A comunidade já nasce com canais prontos.'],
			['Aberta ou fechada.', 'Nas fechadas, você aprova os pedidos de entrada.'],
			['Selo.', 'Comunidades oficiais são identificadas.'],
			['Presença.', 'Disponível, não perturbe, ausente ou offline.']
		],
		question: 'Como faço o gráfico de barras empilhar em vez de agrupar?',
		answers: [
			'Tem uma opção `stack: true` na configuração da série.',
			"E se quiser em porcentagem, usa `stack: 'percent'`."
		],
		official: 'Projeto importante',
		members: 'Membros',
		presence: ['Disponível', 'Não perturbe', 'Ausente', 'Offline'],
		close: 'E quando a casa precisa decidir alguma coisa, todo mundo senta à mesa.',
		alt: 'Exemplo de comunidade com três categorias: Começando, Projeto e Conversa, cada uma com seus canais.'
	},
	table: {
		kicker: 'A mesa',
		title: 'Decidir junto. Se encontrar.',
		text: '',
		poll: {
			kicker: 'Enquete',
			open: 'Vai de Postgres ou SQLite? Tabs ou espaços? Lançamento na sexta, sim ou não?',
			text: 'Crie uma enquete com 2 a 10 opções, escolha quanto tempo ela fica aberta e deixe a comunidade votar. Quando acaba, o resultado fica lá para todo mundo ver.',
			question: 'Qual o nome da próxima versão?',
			options: [
				['Aurora', 28],
				['Basalto', 34],
				['Cometa', 25],
				['deixa o estagiário escolher', 13]
			],
			ends: 'Acaba em 2 dias'
		},
		event: {
			kicker: 'Evento',
			open: 'Call de revisão, live de lançamento, encontro presencial, hackathon de fim de semana.',
			text: 'Crie o evento com título, descrição, data e local. Quem vai clica em Vou participar e todo mundo vê quantas pessoas estarão lá.',
			title: 'Revisão da v2.0',
			when: 'sábado, 15h · #geral',
			going: 'Vou participar',
			cancel: 'Cancelar presença',
			people: 'participantes'
		},
		pollAlt:
			'Exemplo de enquete: “Qual o nome da próxima versão?”, com quatro opções. Basalto está ganhando.',
		close:
			'Depois da conversa e da decisão, fica a lembrança. E toda casa tem uma parede de fotos.',
		alt: 'Exemplo de evento: Revisão da v2.0, sábado às 15h, no canal geral, com 24 participantes.'
	},
	wall: {
		kicker: 'A parede',
		title: 'Trabalho bom merece ficar na parede.',
		text: 'Na maioria dos lugares, a ajuda que você deu some quando a conversa rola para cima. No Hauz.dev ela fica no seu perfil.',
		recognition: [
			'Reconhecimentos',
			'Alguém te ajudou a achar aquele bug às duas da manhã? Revisou seu primeiro PR com paciência? Explicou recursão pela quinta vez sem perder a calma? Escreva um reconhecimento no perfil dessa pessoa. Ele só aparece depois que ela aprova.',
			'Você escolhe quem pode te mandar reconhecimentos (todo mundo, só amigos, só melhores amigos ou ninguém) e quem pode comentar neles. Organizações também mandam e recebem.'
		],
		quotes: [
			['Me ensinou a usar git bisect e eu nunca mais fui o mesmo.', 'bruno', 'ceci'],
			['Respondeu minha dúvida no #ajuda num domingo de manhã.', 'davi', 'ana'],
			['Revisou 40 arquivos do meu PR sem reclamar. Herói.', 'edu', 'fê']
		],
		tooltip: 'Escrito por {by}, aprovado por {approved}',
		achievements: [
			'Conquistas e reputação',
			'Seu perfil vai desbloqueando conquistas conforme você participa. Quem visita vê quantas você já tem e quais faltam. E a sua participação vira reputação: quem chega depois vê a sua trajetória, não só a sua última postagem.',
			'12 de 30 desbloqueadas'
		],
		verified: [
			'Verificação',
			'Mantém um projeto conhecido? Representa uma empresa? É uma pessoa conhecida na comunidade dev? Peça o selo de verificado com seus links e comprovação.'
		],
		verifiedLabel: 'Usuário verificado',
		profile: ['Perfil', 'O perfil é a porta do seu quarto. Decore.'],
		profileDemo: {
			name: 'ana',
			pronouns: 'ela/dela',
			bio: 'Faço jogos pequenos e gráficos grandes.',
			org: 'Estúdio Vagalume'
		},
		achievementsAlt: 'Estante de conquistas com 12 de 30 desbloqueadas.',
		close: 'O que você constrói aparece. O que você ajuda a construir também.',
		alt: 'Três reconhecimentos de exemplo pendurados num perfil.'
	},
	gate: {
		kicker: 'A portaria',
		title: 'Do grupo de cinco amigos ao projeto com milhares de pessoas.',
		text: 'No Hauz.dev, cada comunidade tem cargos com nome, cor, posição na hierarquia e permissões. Você decide quem posta, quem comenta, quem fixa, quem cria eventos e quem modera.',
		roles: ['Mantenedores', 'Moderação', 'Contribuidores', 'Membros'],
		groups: ['Gerais', 'Postagens', 'Gerenciamento'],
		permissions: ['Ver canais', 'Criar postagens', 'Fixar postagens', 'Gerenciar cargos'],
		unsaved: 'Há alterações não salvas',
		save: 'Salvar',
		questions: [
			[
				'E se eu quiser um canal só para a equipe postar?',
				'Cada canal pode permitir, bloquear ou deixar neutra cada permissão para um cargo ou pessoa.'
			],
			[
				'E quando alguém passar do limite?',
				'Silencie por alguns minutos, expulse ou bana. Oculte uma postagem e restaure depois, se tiver sido engano.'
			],
			[
				'E se a comunidade for fechada?',
				'Os pedidos de entrada chegam numa fila para aprovar ou recusar.'
			],
			['E as denúncias?', 'Cada denúncia mostra quem denunciou, o motivo, quem decidiu e por quê.'],
			[
				'E se alguém da equipe fizer besteira?',
				'Tudo o que a equipe faz fica num registro de auditoria.'
			],
			[
				'E se eu precisar sair do projeto?',
				'Transfira a comunidade. É preciso segurar o botão por cinco segundos, porque a ação não pode ser desfeita.'
			]
		],
		hold: 'Segure por 5 segundos para transferir',
		holding: 'Continue segurando…',
		close: 'A moderação aparece quando você precisa dela e não atrapalha quando não precisa.',
		alt: 'Editor de cargos com quatro cargos e as permissões agrupadas em Gerais, Postagens e Gerenciamento.'
	},
	office: {
		kicker: 'O escritório',
		title: 'Fale como equipe, não só como pessoa.',
		text: 'Crie uma organização para o seu projeto, estúdio ou empresa. Ela tem perfil próprio, nome de usuário próprio e posta com a própria voz.',
		points: [
			'Convide a equipe e dê a cada pessoa só o que ela precisa: publicar em nome da organização, votar, seguir, editar o perfil, aprovar reconhecimentos.',
			'Troque de conta num clique para postar como organização e volte para a conta pessoal.',
			'Com a filiação, a organização aparece ao lado do seu nome.',
			'O que cada pessoa faz em nome da organização fica registrado na auditoria.'
		],
		org: 'Estúdio Vagalume',
		post: 'A demo do nosso jogo novo sai na sexta. Quem testou no playtest ganha o nome nos créditos.',
		by: 'por ana',
		switcher: ['ana', 'Estúdio Vagalume'],
		alt: 'Perfil de uma organização de exemplo com selo, três pessoas filiadas e um anúncio publicado por uma delas.'
	},
	workshop: {
		kicker: 'A oficina',
		title: 'Toda casa de dev tem uma oficina.',
		text: '',
		github: 'GitHub',
		steps: [
			'Nas configurações, abra Integrações do GitHub e informe o repositório no formato dono/repositório. Copie a URL e o segredo (o segredo é exibido uma única vez).',
			'No GitHub, crie um webhook com essa URL e esse segredo.',
			'Pushes, releases e issues passam a virar postagens automaticamente.'
		],
		apps: 'Apps',
		appPoints: [
			'Crie bots para a sua organização. Cada app tem nome de usuário, imagem, token e uma lista de permissões solicitadas na instalação.',
			'Público (qualquer pessoa instala) ou privado (lista de permitidos).',
			'Gerar um novo token invalida o anterior e encerra as conexões abertas.',
			'O app só recebe permissões que quem o instala também possui.',
			'Até 20 apps por comunidade, identificados com a etiqueta APP. Apps verificados têm selo próprio.'
		],
		bots: [
			['Porteiro', 'boas-vindas'],
			['Deploy', 'status de deploy'],
			['Segunda', 'enquete semanal'],
			['Lembrete', 'lembrete de evento']
		],
		botsNote: 'Exemplos de bot. Não são apps oferecidos pelo Hauz.dev.',
		appAlt: 'Cartão de um app de exemplo com etiqueta APP e selo de verificado.',
		push: 'virou postagem no feed',
		close: 'Se dá para automatizar, alguém aqui vai automatizar. Agora dá.',
		alt: 'Um git push no terminal vira uma postagem no feed do Hauz.dev.'
	},
	lock: {
		kicker: 'A fechadura',
		title: 'Sua casa, sua chave.',
		text: '',
		security: 'Segurança',
		privacy: 'Privacidade',
		left: [
			'Entre com **passkey**, sem senha',
			'**Verificação em duas etapas** com app autenticador e códigos de recuperação',
			'Veja e encerre **sessões** abertas',
			'Use **várias contas** e alterne entre elas'
		],
		right: [
			'**Conta privada**: só quem você aceitar vê o que você posta',
			'Escolha **quem pode comentar**',
			'**Oculte a lista** de quem você segue',
			'Decida se o perfil **aparece nos buscadores**',
			'Escolha, item por item, **o que pode ser registrado** da sua navegação, ou desligue tudo'
		],
		extra:
			'Perfis bloqueados não interagem com você; links externos pedem confirmação, exceto para domínios na sua lista de confiáveis.',
		close: 'Você decide quem entra. Na casa e nos seus dados.',
		alt: ''
	},
	bell: {
		kicker: 'A campainha',
		title: 'Só toca quando importa.',
		text: 'Escolha o que vira notificação no Hauz.dev, no navegador e por e-mail. Novo seguidor, comentário, reconhecimento, evento: cada um tem a sua chave.',
		details: [
			'Botão de teste para notificações do navegador.',
			'No iPhone e no iPad, notificações exigem adicionar o Hauz.dev à tela de início.',
			'Todo e-mail tem descadastro em um clique.'
		],
		presence:
			'Disponível, não perturbe, ausente ou offline. Quando você está focado, todo mundo sabe.',
		columns: ['Hauz.dev', 'Navegador', 'E-mail'],
		rows: ['Novo seguidor', 'Comentário', 'Reconhecimento', 'Evento'],
		alt: 'Tabela de notificações com colunas para o Hauz.dev, o navegador e o e-mail.'
	},
	windows: {
		kicker: 'As janelas',
		title: 'Cada um decora do seu jeito.',
		text: 'Escolha um tema, ajuste as cores e monte o gradiente do seu perfil. O Hauz.dev está disponível em português, inglês, espanhol e francês.',
		themes: ['Claro', 'Escuro', 'Sépia'],
		alt: 'O mesmo card de postagem em três temas diferentes.'
	},
	invite: {
		title: 'A porta é estreita de propósito.',
		text: 'O Hauz.dev cresce por indicação. Cada pessoa que entra foi chamada por alguém que já mora aqui. Assim a conversa continua boa, o feed continua limpo e as comunidades crescem com gente que quer estar nelas.',
		haveCode: [
			'Já tenho um código.',
			'Crie a conta, digite o código e escolha seu nome de usuário.',
			'Criar conta'
		],
		noCode: [
			'Ainda não tenho.',
			'Peça para quem te mostrou o Hauz.dev. Quem já mora aqui gera convites nas configurações.',
			'Copiar o link do Hauz.dev'
		],
		steps: [
			'Crie a conta (e-mail e senha ou GitHub)',
			'Digite o código',
			'Escolha seu nome de usuário'
		],
		hint: 'O código vem de alguém que já está no Hauz.dev.',
		copied: 'Link copiado',
		message:
			'Oi! Quero entrar no Hauz.dev e lembrei de você. Lá só se entra por convite. Você tem um código para me mandar?'
	},
	faq: {
		title: 'Perguntas frequentes',
		items: [
			[
				'O que é o Hauz.dev?',
				'Uma rede social e um espaço de comunidades para quem desenvolve, com feed, canais, enquetes, eventos, reconhecimentos e integração com o GitHub.'
			],
			[
				'Por que o nome é Hauz.dev?',
				'Vem de Haus, casa em alemão. Trocamos o “s” pelo “z” e colocamos “.dev” para dizer de quem é a casa.'
			],
			[
				'Preciso saber programar para entrar?',
				'Não. O Hauz.dev foi feito para quem desenvolve, mas qualquer pessoa convidada é bem-vinda.'
			],
			[
				'Por que precisa de convite?',
				'Para crescer com gente que foi chamada por alguém e manter a casa arrumada.'
			],
			[
				'Como consigo um convite?',
				'Peça a alguém que já tem conta. Convites são gerados nas configurações.'
			],
			[
				'Posso entrar como empresa ou projeto?',
				'Sim. Crie sua conta pessoal e depois uma organização, com perfil, cargos e bots.'
			],
			[
				'Funciona no celular?',
				'Sim, pelo navegador. No iPhone e no iPad, adicione o Hauz.dev à tela de início para receber notificações.'
			],
			[
				'Meus dados ficam registrados?',
				'Só o que você permitir. Cada tipo de registro pode ser desligado e o histórico pode ser apagado.'
			],
			['Posso apagar minha conta?', 'Sim, nas configurações. A exclusão é permanente.'],
			['Em quais idiomas está?', 'Português, inglês, espanhol e francês.']
		],
		getCode: 'Veja como conseguir um'
	},
	final: {
		title: 'Entre. A casa é sua.',
		text: 'Traga o que você está construindo. As pessoas certas já estão aqui.',
		primary: 'Criar conta',
		secondary: 'Entrar'
	},
	footer: {
		tagline: 'Haus é casa. Hauz.dev é a sua.',
		home: 'Início',
		features: 'Conhecer',
		login: 'Entrar',
		register: 'Criar conta'
	},
	sticky: 'Tenho um convite'
} satisfies Landing as Landing;
