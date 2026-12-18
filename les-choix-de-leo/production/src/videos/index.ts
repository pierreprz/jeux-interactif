import {VideoDef} from './common';
import {PROLOGUE_DEF} from './prologue';
import {CH1_DEFS} from './ch1';
import {CH2_DEFS} from './ch2';
import {CH3_DEFS} from './ch3';
import {CH4_DEFS} from './ch4';
import {EPILOGUE_DEF} from './epilogue';

/** Toutes les vidéos du jeu, dans l'ordre du récit. */
export const VIDEO_DEFS: VideoDef[] = [PROLOGUE_DEF, ...CH1_DEFS, ...CH2_DEFS, ...CH3_DEFS, ...CH4_DEFS, EPILOGUE_DEF];
