import { useState } from 'react';
import { toKstDate, type DateString } from '../date';

/** The Korean day on which the page was opened. */
export const useToday = (): DateString => useState(() => toKstDate(Date.now()))[0];
