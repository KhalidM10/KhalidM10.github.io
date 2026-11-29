/**
 * The only JavaScript the site ships. Everything works without it; this adds
 * the signal control, the readout, the USSD phone, the seat model and the
 * contact form niceties.
 */
import { initSignal } from "./signal";
import { initReadout } from "./readout";
import { initUssd } from "./ussd";
import { initSeats } from "./seats";
import { initContact, initCopy } from "./contact";

initSignal();
initReadout();
initUssd();
initSeats();
initContact();
initCopy();
