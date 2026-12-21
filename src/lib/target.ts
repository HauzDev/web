/** Onde uma nova postagem é publicada. */
export interface Target {
	community?: string;
	channel_id?: string;
	parent_id?: string;
}
