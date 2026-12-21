/**
 * Alterações não salvas das telas de configuração. Cada parte que pode mudar (um formulário,
 * o editor de cargos, a matriz de notificações…) se registra aqui enquanto tem algo pendente,
 * e o SettingsShell mostra uma só barra "Há alterações" com Reverter e Salvar para todas.
 */

export type Pending = {
	save: () => unknown;
	reset: () => void;
	/** Não dá para salvar agora (campo inválido, nome vazio…). */
	blocked?: boolean;
	busy?: boolean;
	/** Texto dos botões, quando a parte pede outro (ex.: "Criar" e "Cancelar"). */
	saveLabel?: string;
	resetLabel?: string;
	text?: string;
	error?: string;
};

let next = 0;

export const savebar = $state<{ entries: Record<number, Pending>; shake: number }>({
	entries: {},
	shake: 0
});

export const hasPending = () => Object.keys(savebar.entries).length > 0;

/** Com algo pendente, chama atenção para a barra e devolve `false` (não deixa sair). */
export function guardPending(): boolean {
	if (!hasPending()) return true;
	savebar.shake++;
	return false;
}

/**
 * Registra uma parte enquanto `get()` devolve algo (ou seja, enquanto há alteração).
 * Chame dentro da inicialização de um componente.
 */
export function pending(get: () => Pending | undefined | false) {
	const id = ++next;
	$effect(() => {
		const entry = get();
		if (entry) savebar.entries[id] = entry;
		else delete savebar.entries[id];
	});
	$effect(() => () => {
		delete savebar.entries[id];
	});
}

export async function saveAll() {
	for (const entry of Object.values(savebar.entries)) {
		if (!entry.blocked && !entry.busy) await entry.save();
	}
}

export function resetAll() {
	for (const entry of Object.values(savebar.entries)) entry.reset();
}
