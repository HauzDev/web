import type { Presence } from '@hauzdev/js';
import { m } from './paraglide/messages.js';

export const presences: Presence[] = ['available', 'dnd', 'afk', 'offline'];

export const presenceLabel = (presence: Presence) => m[`presence_${presence}`]();
