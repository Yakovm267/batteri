/* Hjemmebasen – demodata.
   Hjælpekataloget ligger i katalog.js (rigtigt, med kilde og dato).
   Personer, samtaler, opslag, planer, begivenheder og aktiviteter her er FIKTIVE. */
'use strict';

/* Kommuner, som et tilbud i kataloget hører til (ud fra tilbuddets navn). */
const ITEM_KOMMUNE = {
  'aarhus-veteranraadgiver': 'Aarhus', 'veteranhjem-aarhus': 'Aarhus', 'kbh-veteranindsats': 'København', 'kbh-fritidsguiderne': 'København',
  'veteranhjem-koebenhavn': 'København', 'veteranhjem-aalborg': 'Aalborg', 'veteranhjem-fredericia': 'Fredericia', 'veteranhjem-odense': 'Odense',
  'veteranhjem-slagelse': 'Slagelse', 'viborg-veteranindsats': 'Viborg', 'odder-veterankontakt': 'Odder', 'billund-veterankoordinator': 'Billund',
  'skanderborg-veterankoordinator': 'Skanderborg', 'veterankids-bornholm': 'Bornholm',
};

/* Byer til "Brug min placering": rigtige koordinater for bymidten. Appen finder den nærmeste by
   på listen og bruger den som omtrentlig placering. Positionen gemmes ikke. */
const BYER = [
  ['København', 55.6761, 12.5683], ['Aarhus', 56.1629, 10.2039], ['Odense', 55.4038, 10.4024], ['Aalborg', 57.0488, 9.9217],
  ['Esbjerg', 55.4765, 8.4594], ['Randers', 56.4607, 10.0364], ['Kolding', 55.4904, 9.4722], ['Horsens', 55.8607, 9.8503],
  ['Vejle', 55.7113, 9.5357], ['Roskilde', 55.6415, 12.0803], ['Herning', 56.1393, 8.9738], ['Silkeborg', 56.1697, 9.5451],
  ['Næstved', 55.2299, 11.7609], ['Fredericia', 55.5657, 9.7526], ['Viborg', 56.4532, 9.402], ['Holstebro', 56.3601, 8.6161],
  ['Slagelse', 55.4028, 11.3546], ['Hillerød', 55.9267, 12.3109], ['Sønderborg', 54.9138, 9.7922], ['Frederikshavn', 57.4407, 10.5366],
  ['Hjørring', 57.4642, 9.9823], ['Holbæk', 55.7175, 11.7128], ['Svendborg', 55.0598, 10.6068], ['Bornholm', 55.1009, 14.7066],
];

const PERSONER = {
  kim:     { navn: 'Kim',     farve: '#22403f' },
  jens:    { navn: 'Jens',    farve: '#6c9a6e' },
  lise:    { navn: 'Lise',    farve: '#bf8840' },
  emil:    { navn: 'Emil',    farve: '#086a7a' },
  sofie:   { navn: 'Sofie',   farve: '#7c1810' },
  oscar:   { navn: 'Oscar',   farve: '#4f7d5a' },
  bent:    { navn: 'Bent',    farve: '#5b6b6a' },
  camilla: { navn: 'Camilla', farve: '#086a7a' },
  mathias: { navn: 'Mathias', farve: '#22403f' },
  hanne:   { navn: 'Hanne',   farve: '#bf8840' },
  ida:     { navn: 'Ida',     farve: '#6c9a6e' },
  sanne:   { navn: 'Sanne',   farve: '#7c1810' },
  peter:   { navn: 'Peter',   farve: '#4f7d5a' },
  ahmed:   { navn: 'Ahmed',   farve: '#086a7a' },
  anne:    { navn: 'Anne',    farve: '#bf8840' },
  maria:   { navn: 'Maria',   farve: '#6c9a6e' },
};

const ROLLER = {
  veteran: {
    mig: 'kim', buddy: 'jens', titel: 'Prøv som veteran', person: 'Kim, 57, bor i Aarhus',
    beskrivelse: 'Familie på fem: Lise, Emil, Sofie og Oscar. Buddyen hedder Jens.',
    familie: [
      { id: 'lise', rel: 'Partner', niveau: 4 }, { id: 'emil', rel: 'Søn, 16', niveau: 5 }, { id: 'sofie', rel: 'Datter, 11', niveau: 6 },
      { id: 'oscar', rel: 'Søn, 8', niveau: 2 }, { id: 'bent', rel: 'Svigerfar', niveau: 4, skjult: true },
    ],
    mitNiveau: 3, kommune: 'Aarhus',
    grupper: [{ id: 'kaffe', navn: 'Torsdagskaffe Aarhus', medl: 14 }, { id: 'deling', navn: 'Gamle deling, Hold 7', medl: 9 }],
  },
  paaroerende: {
    mig: 'camilla', buddy: 'sanne', titel: 'Prøv som pårørende', person: 'Camilla, 33, bor i København',
    beskrivelse: 'Kæreste til Mathias. Har sin egen buddy, Sanne, og sin egen gruppe.',
    familie: [{ id: 'mathias', rel: 'Kæreste', niveau: 2 }, { id: 'hanne', rel: 'Mathias\' mor', niveau: 5 }, { id: 'ida', rel: 'Søster', niveau: 4, skjult: true }],
    mitNiveau: 4, kommune: 'København',
    grupper: [{ id: 'paarkbh', navn: 'Pårørende København', medl: 24 }, { id: 'partnere', navn: 'Partnere til veteraner', medl: 11 }],
  },
};

/* Planer i kalenderen: d = dage fra i dag, kl, tekst, hvem. */
const DEMO_PLANER = {
  veteran: [
    { d: 0, kl: '10.00', t: 'Torsdagskaffe med Jens', hvem: ['kim'] }, { d: 0, kl: '16.30', t: 'Oscar til svømning', hvem: ['lise', 'oscar'] },
    { d: 1, kl: '09.00', t: 'Møde på jobcentret', hvem: ['kim', 'lise'] }, { d: 2, kl: '18.00', t: 'Familieaften: pizza og film', hvem: ['kim', 'lise', 'emil', 'sofie', 'oscar'] },
    { d: 4, kl: '15.00', t: 'Sofie til håndbold', hvem: ['sofie'] }, { d: 6, kl: '11.00', t: 'Gåtur ved Moesgaard', hvem: ['kim', 'oscar'] },
    { d: 9, kl: '19.00', t: 'Veterancafé', hvem: ['kim'] }, { d: 13, kl: '10.00', t: 'Familiedag (se Buddy netværk)', hvem: ['kim', 'lise', 'emil', 'sofie', 'oscar'] },
    { d: -3, kl: '10.00', t: 'Lægetid', hvem: ['kim'] },
  ],
  paaroerende: [
    { d: 0, kl: '17.00', t: 'Pårørendecafé', hvem: ['camilla'] }, { d: 1, kl: '19.30', t: 'Middag hos Hanne', hvem: ['camilla', 'mathias'] },
    { d: 3, kl: '08.00', t: 'Mathias på øvelse til søndag', hvem: ['mathias'] }, { d: 5, kl: '12.00', t: 'Kaffe med Sanne', hvem: ['camilla'] },
    { d: 8, kl: '20.00', t: 'Online samtalegruppe', hvem: ['camilla'] }, { d: 12, kl: '10.00', t: 'Familiedag', hvem: ['camilla', 'mathias'] },
  ],
};

const DEMO_CHAT = {
  veteran: {
    buddy: [{ fra: 'jens', t: 'Morgen makker. Sov du i nat?', tid: -180 }, { fra: 'kim', t: 'Lidt. Det går.', tid: -170 }, { fra: 'jens', t: 'Torsdagskaffe kl. 10? Jeg henter dig.', tid: -160 }],
    kaffe: [{ fra: 'peter', t: 'Husk kage, det er Ahmeds tur 😄', tid: -600 }, { fra: 'ahmed', t: 'Den er i ovnen.', tid: -590 }],
    deling: [{ fra: 'jens', t: 'Nogen der har billeder fra 2002? Uden ansigter og stednavne, tak.', tid: -2000 }],
  },
  paaroerende: {
    buddy: [{ fra: 'sanne', t: 'Hvordan gik det med Mathias i går?', tid: -200 }, { fra: 'camilla', t: 'Han lå på 2. Vi brugte aftalen og tog en tur hver for sig.', tid: -190 }, { fra: 'sanne', t: 'Godt gået af jer begge ❤️', tid: -185 }],
    paarkbh: [{ fra: 'anne', t: 'Er der nogen, der vil med til pårørendecaféen?', tid: -900 }],
    partnere: [{ fra: 'sanne', t: 'Tip: Familieenheden hos Veterancentret var en kæmpe hjælp for os.', tid: -3000 }],
  },
};

const SVAR = {
  jens: ['Modtaget 👍', 'Jeg ringer om lidt.', 'Godt at høre fra dig.', 'Jeg er her.'],
  sanne: ['Modtaget ❤️', 'Jeg ringer i aften.', 'Du er ikke alene med det.', 'Godt du skriver.'],
};

/* Opslag. img = navnet på en tegnet illustration (ingen fotos af rigtige mennesker). */
const DEMO_FEED = [
  { id: 'f1', fra: 'anne', til: 'Gruppen Pårørende København', t: 'Første tur i skoven i månedsvis. Det var lige, hvad jeg havde brug for.', tid: -300, img: 'skov', r: { godt: 3, hjerte: 5, respekt: 1 } },
  { id: 'f2', fra: 'peter', til: 'Venner', t: 'Romaskinen stod tom, men vi var seks til kaffe bagefter. Det tæller også.', tid: -1400, img: 'kaffe', r: { godt: 6, hjerte: 2, respekt: 4 } },
  { id: 'f3', fra: 'jens', til: 'Inderkreds', t: 'Ét år uden alkohol i dag. Tak til jer, der har holdt mig oppe.', tid: -2900, img: 'sol', r: { godt: 4, hjerte: 9, respekt: 12 } },
  { id: 'f4', fra: 'maria', til: 'Venner', t: 'Sejlturen i lørdags: stille vand og ingen, der spurgte om noget. Perfekt.', tid: -4300, img: 'baad', r: { godt: 7, hjerte: 6, respekt: 2 } },
];

/* Begivenheder (fiktive eksempler). d = dage fra i dag. */
const DEMO_EVENTS = [
  { id: 'e1', titel: 'Familiedag med plads til alle', tekst: 'Bål, snobrød og en rolig hjørne til dem, der har brug for det. Børn i alle aldre er velkomne.', d: 13, kl: '10.00', by: 'Aarhus' },
  { id: 'e2', titel: 'Familiedag med plads til alle', tekst: 'Leg i parken og varm kakao. Kom og gå, som det passer jer.', d: 12, kl: '10.00', by: 'København' },
];

/* Aktiviteter: fiktive eksempler. dag: 0 = mandag. */
const DEMO_AKT = [
  { id: 'a1', titel: 'Veterancafé', org: 'Veteranhjem (eksempel)', by: 'Aarhus', dag: 3, kl: '19.00', m: ['v', 'p'], drop: true, ingenTilm: true, fam: true, kommer: 7, maaske: 5, min: 5 },
  { id: 'a2', titel: 'Familiedag i skoven', org: 'Forening (eksempel)', by: 'Silkeborg', dag: 5, kl: '10.00', m: ['v', 'p', 'b'], alder: [4, 12], fam: true, kommer: 12, maaske: 3, min: 8 },
  { id: 'a3', titel: 'Pårørendecafé', org: 'Kommune (eksempel)', by: 'København', dag: 3, kl: '17.00', m: ['p'], drop: true, kommer: 6, maaske: 4, min: 4 },
  { id: 'a4', titel: 'Boksning som forandringskraft', org: 'Forening (eksempel)', by: 'Aarhus', dag: 1, kl: '18.30', m: ['v'], kommer: 9, maaske: 2, min: 6 },
  { id: 'a5', titel: 'Online samtalegruppe for partnere', org: 'Forening (eksempel)', by: 'Online', dag: 2, kl: '20.00', m: ['p'], kommer: 5, maaske: 6, min: 5 },
  { id: 'a6', titel: 'Sejltur for veteraner og børn', org: 'Veteranhjem (eksempel)', by: 'Fredericia', dag: 6, kl: '11.00', m: ['v', 'b'], alder: [8, 16], fam: true, kommer: 4, maaske: 6, min: 6 },
  { id: 'a7', titel: 'Gåtur uden snak', org: 'Kommune (eksempel)', by: 'Aalborg', dag: 0, kl: '09.30', m: ['v'], drop: true, ingenTilm: true, kommer: 3, maaske: 2, min: 3 },
  { id: 'a8', titel: 'Safe-zone sport', org: 'Forening (eksempel)', by: 'København', dag: 2, kl: '18.00', m: ['v', 'p'], drop: true, kommer: 11, maaske: 4, min: 6 },
  { id: 'a9', titel: 'Morgenløb ved søerne', org: 'Forening (eksempel)', by: 'København', dag: 5, kl: '08.00', m: ['v'], drop: true, ingenTilm: true, kommer: 5, maaske: 3, min: 3 },
  { id: 'a10', titel: 'Brætspil og kaffe', org: 'Veteranhjem (eksempel)', by: 'Odense', dag: 4, kl: '14.00', m: ['v', 'p'], drop: true, fam: true, kommer: 6, maaske: 2, min: 4 },
];
