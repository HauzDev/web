import type { Features } from './types.ts';

export default {
	communities: {
		name: 'Comunidades e canais',
		summary: 'Um espaço para cada grupo, com os assuntos separados em canais.',
		sections: [
			{
				title: 'Como começar',
				steps: [
					'Na barra lateral, clique em “Adicionar comunidade”.',
					'Procure uma comunidade que já existe ou crie a sua.',
					'Ao criar, escolha um modelo: Básico, Código aberto, Estudos, Produto ou Jogos.'
				]
			},
			{
				title: 'Canais e categorias',
				text: 'Cada canal reúne as postagens de um assunto, e categorias agrupam canais relacionados. Um canal pode ser de conversa ou de links, e uma categoria de informações pode ser só para leitura.'
			},
			{
				title: 'Regras da comunidade',
				text: 'Escreva as regras da casa e cada membro as aceita ao entrar. Se as regras mudarem, todos aceitam de novo.'
			},
			{
				title: 'Feed da comunidade',
				text: 'A comunidade tem um feed próprio, com as postagens importantes fixadas no topo.'
			},
			{
				title: 'Quem pode ver',
				terms: [
					['Pública', 'Aberta a qualquer pessoa.'],
					['Só quem tem conta', 'Visível apenas para quem entrou no Hauz.'],
					['Privada', 'A entrada passa por um pedido, que a equipe aceita ou recusa.']
				]
			},
			{
				title: 'Na sua barra lateral',
				text: 'Arraste as comunidades para deixá-las na ordem que preferir. O nome de uma comunidade não muda depois de criada.'
			}
		]
	},
	posts: {
		name: 'Postagens e feed',
		summary: 'Texto, enquetes e conversas que aparecem em um só lugar.',
		sections: [
			{
				title: 'Montando uma postagem',
				text: 'Uma postagem tem título e pode juntar vários blocos na ordem que você quiser: texto em Markdown, imagens (até 4 por bloco e 20 por postagem), arquivos de código com realce de sintaxe e enquetes. Antes de publicar, escolha a comunidade e o canal.'
			},
			{
				title: 'Enquetes',
				text: 'Uma enquete tem de 2 a 10 opções e fica aberta por 1 hora, 1 dia, 3 dias ou 7 dias.'
			},
			{
				title: 'O que dá para fazer com uma postagem',
				terms: [
					['Votar', 'A favor ou contra.'],
					['Comentar', 'Responda e acompanhe a conversa.'],
					['Repostar', 'Compartilhe do jeito que está ou acrescente o seu comentário.'],
					['Mencionar', 'A pessoa mencionada é avisada.'],
					[
						'Mais votadas',
						'As postagens mais votadas do mês ganham uma página pública, aberta a qualquer pessoa.'
					]
				]
			},
			{
				title: 'Feed geral',
				text: 'É a primeira tela ao entrar. Os interesses que você informa nas configurações ajudam a personalizá-lo, e a busca encontra postagens, comunidades e pessoas.'
			}
		]
	},
	events: {
		name: 'Eventos',
		summary: 'Marque encontros dentro da comunidade e saiba quem vai.',
		sections: [
			{
				title: 'Criando um evento',
				steps: [
					'Quem tem permissão de gerenciar eventos abre as configurações da comunidade.',
					'Informe título, descrição, início e local.',
					'Escolha o canal onde os membros vão se reunir em torno do evento.'
				]
			},
			{
				title: 'Participando',
				text: 'Toque em “Vou participar”. Se os planos mudarem, cancele a presença do mesmo jeito.'
			},
			{
				title: 'Avisos',
				text: 'Você pode receber lembretes, saber quando o evento começou ou mudou e, se for quem organiza, quem confirmou presença.'
			}
		]
	},
	acknowledgments: {
		name: 'Reconhecimentos',
		summary: 'Um registro, no seu perfil, do que os amigos viram você fazer.',
		sections: [
			{
				title: 'Do envio ao perfil',
				steps: [
					'Um amigo escreve o que você fez de marcante.',
					'Você recebe uma notificação.',
					'Você aprova ou rejeita.',
					'Só os aprovados aparecem no seu perfil.'
				]
			},
			{
				title: 'Quem são seus amigos',
				text: 'Duas pessoas que se seguem são amigas. Apenas amigos podem enviar reconhecimentos.'
			},
			{
				title: 'Seus limites',
				text: 'Nas configurações você decide quem pode enviar reconhecimentos e quem pode comentar neles, inclusive restringindo aos melhores amigos ou a ninguém.'
			}
		]
	},
	profile: {
		name: 'Perfil e privacidade',
		summary: 'Como você aparece e quem pode ver ou responder.',
		sections: [
			{
				title: 'Seu perfil',
				text: 'Nome, biografia, pronomes, links das suas redes, status de presença (Disponível, Não perturbe ou Ausente) e os reconhecimentos aprovados. Outras pessoas podem seguir você, e você pode marcar melhores amigos.'
			},
			{
				title: 'Controles',
				terms: [
					['Conta privada', 'Seguir passa a exigir o seu pedido aceito.'],
					['Quem vê suas postagens', 'Todos, seguidores ou amigos.'],
					['Quem pode comentar', 'De todos até ninguém.'],
					['Buscadores', 'Você decide se o perfil aparece neles.'],
					['Bloqueio', 'Perfis bloqueados não interagem com você.']
				]
			},
			{
				title: 'O que é registrado',
				text: 'Cada tipo de registro, como postagens abertas ou perfis visitados, tem seu próprio interruptor. O histórico do que você abriu pode ser apagado.'
			},
			{
				title: 'Selo de verificação',
				text: 'Envie nome completo, comprovação e links. O pedido é analisado antes de o selo aparecer.'
			}
		]
	},
	organizations: {
		name: 'Organizações e contas',
		summary: 'Aja como você ou em nome de um time, sem sair do app.',
		sections: [
			{
				title: 'Criando uma organização',
				text: 'Você envia um pedido de criação e acompanha a análise. Depois de aprovada, a organização tem perfil próprio.'
			},
			{
				title: 'Trabalhando em equipe',
				terms: [
					['Membros', 'Convidados pela organização.'],
					['Cargos', 'Definem o que cada membro pode fazer.'],
					['Acesso a comunidades', 'Pode ser restrito a uma lista.'],
					['Auditoria', 'Mostra quem fez o quê.'],
					['Verificação', 'O selo é concedido depois de análise.']
				]
			},
			{
				title: 'Alternando quem age',
				text: 'No seletor de conta, no topo da barra lateral, entre como organização ou troque para outra conta pessoal. Dá para manter várias contas conectadas no mesmo navegador.'
			}
		]
	},
	moderation: {
		name: 'Cargos e moderação',
		summary: 'Regras claras sobre quem pode fazer o quê em cada comunidade.',
		sections: [
			{
				title: 'Cargos',
				text: 'Cada cargo tem nome, cor, posição e permissões. Cargos com posição maior ficam acima na hierarquia, e quem gerencia cargos só mexe nos que estão abaixo do seu.'
			},
			{
				title: 'Exceções por canal',
				text: 'Em um canal ou categoria, dá para permitir ou negar permissões para um cargo ou uma pessoa específica.'
			},
			{
				title: 'Ferramentas',
				terms: [
					['Silenciar', 'Por um tempo definido.'],
					['Expulsar e banir', 'Retiram a pessoa; o banimento impede a volta.'],
					['Ocultar postagem', 'Some da comunidade e pode ser restaurada.'],
					['Denúncias', 'Spam, assédio, ódio e outros motivos, para resolver ou descartar.'],
					['Auditoria', 'Registro das ações, com o antes e o depois.']
				]
			}
		]
	},
	security: {
		name: 'Segurança da conta',
		summary: 'Passkeys, segundo fator e controle dos dispositivos conectados.',
		sections: [
			{
				title: 'Entrar com passkey',
				text: 'Use a biometria ou a chave de segurança do dispositivo, sem digitar senha.'
			},
			{
				title: 'Ativando a verificação em duas etapas',
				steps: [
					'Abra Configurações e procure a autenticação em dois fatores.',
					'Adicione a chave exibida no seu aplicativo autenticador.',
					'Informe o código gerado para confirmar.'
				]
			},
			{
				title: 'Sessões',
				text: 'Veja os dispositivos conectados e encerre um deles ou todos os outros de uma vez.'
			},
			{
				title: 'Convites',
				text: 'Criar conta exige um código de convite. Na tela de convites você gera, copia e revoga os seus.'
			}
		]
	},
	notifications: {
		name: 'Notificações',
		summary: 'Saiba o que aconteceu e escolha o que merece um aviso.',
		sections: [
			{
				title: 'O que chega',
				terms: [
					['Pessoas', 'Novos seguidores, pedidos para seguir e melhores amigos.'],
					['Postagens', 'Comentários, menções, votos, reposts, citações e enquetes.'],
					['Eventos', 'Lembretes, início, mudanças e participantes.'],
					['Comunidades', 'Pedidos de entrada, cargos e avisos da moderação.']
				]
			},
			{
				title: 'Escolha os avisos',
				text: 'Cada tipo pode ser ligado ou desligado nas configurações, inclusive os avisos do navegador.'
			},
			{
				title: 'Contador',
				text: 'A barra lateral mostra quantas notificações não foram lidas, e você pode marcar todas como lidas.'
			}
		]
	},
	github: {
		name: 'Integração com GitHub',
		summary: 'Atualizações dos seus repositórios publicadas automaticamente.',
		sections: [
			{
				title: 'Conectando um repositório',
				steps: [
					'Em Configurações, abra as integrações e informe o repositório.',
					'Copie o endereço do webhook e o segredo. O segredo só é mostrado uma vez.',
					'No GitHub, cadastre os dois nos webhooks do repositório.'
				]
			},
			{
				title: 'Parando',
				text: 'Apague a integração nas configurações quando não quiser mais receber atualizações.'
			}
		]
	}
} satisfies Features;
