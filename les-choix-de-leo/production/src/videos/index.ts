import {VideoDef} from './common';
import {PROLOGUE_DEF} from './prologue';
import {CH1_DEFS} from './ch1';

/** Toutes les vidéos du jeu, dans l'ordre du récit. */
export const VIDEO_DEFS: VideoDef[] = [PROLOGUE_DEF, ...CH1_DEFS];
