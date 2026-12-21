/** O que o popup de postagem vai publicar. */
export interface PostRequest {
	community?: string;
	channel?: string;
	/** Id da postagem comentada. */
	parent?: string;
	/** Num comentário, onde ele vai parar: decide quais regras valem. */
	rules?: { community: string; channel?: string };
	onpublish?: () => unknown;
}

export const postDialog = $state<{
	request: PostRequest | undefined;
	/** Cresce a cada postagem nova, para os feeds recarregarem. */
	published: number;
}>({ request: undefined, published: 0 });

export const openPostDialog = (request: PostRequest = {}) => (postDialog.request = request);
