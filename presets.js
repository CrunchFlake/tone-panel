/*
 * Preset-Werte für Gitarre (Strat-Typ, 3 Single-Coils) und Verstärker.
 * Wahlschalter: 1 = Steg, 2 = Steg+Mitte, 3 = Mitte, 4 = Mitte+Hals, 5 = Hals
 * tone1 = Tonregler Hals, tone2 = Tonregler Mitte (Steg hat bei der Strat keinen Tonregler)
 * Alle Regler 0–10. Die Werte sind Ausgangspunkte "im Stil von" – nach Gehör feinjustieren.
 */
const FACTORY_PRESETS = [
  {
    id: 'clean', name: 'Glasklarer Clean', cat: 'Clean',
    songs: 'Allround-Clean für Akkorde und Arpeggios',
    guitar: { pickup: 4, gVolume: 10, tone1: 8, tone2: 8 },
    amp: { gain: 2, boost: false, volume: 4, treble: 6.5, mid: 5, bass: 5 },
    tip: 'Position 4 gibt den typischen „glockigen“ Strat-Sound. Wenn es zerrt: Gain weiter runter.'
  },
  {
    id: 'sultans', name: 'Sultans of Swing', cat: 'Clean', artist: 'Dire Straits',
    songs: 'Sultans of Swing, Walk of Life',
    guitar: { pickup: 4, gVolume: 10, tone1: 9, tone2: 9 },
    amp: { gain: 2.5, boost: false, volume: 4, treble: 7, mid: 6, bass: 4 },
    tip: 'Mit den Fingern statt Plektrum zupfen – das macht den Sound erst aus.'
  },
  {
    id: 'underbridge', name: 'Under the Bridge', cat: 'Clean', artist: 'Red Hot Chili Peppers',
    songs: 'Under the Bridge, Scar Tissue',
    guitar: { pickup: 4, gVolume: 9, tone1: 7, tone2: 8 },
    amp: { gain: 3, boost: false, volume: 4, treble: 6, mid: 5.5, bass: 5.5 },
    tip: 'Leicht angezerrt am Rand – bei hartem Anschlag sollte es gerade so knurren.'
  },
  {
    id: 'funk', name: 'Funk Chicken Scratch', cat: 'Clean', artist: 'Nile Rodgers',
    songs: 'Le Freak, Get Lucky',
    guitar: { pickup: 4, gVolume: 10, tone1: 10, tone2: 10 },
    amp: { gain: 1.5, boost: false, volume: 4, treble: 7.5, mid: 4, bass: 4 },
    tip: 'Sehr wenig Gain, viel Höhen. Rechte Hand locker durchschlagen, linke Hand dämpft.'
  },
  {
    id: 'stairway-intro', name: 'Stairway to Heaven – Intro', cat: 'Clean', artist: 'Led Zeppelin',
    songs: 'Stairway to Heaven (Intro & Strophen), The Rain Song',
    guitar: { pickup: 4, gVolume: 8, tone1: 7, tone2: 8 },
    amp: { gain: 2, boost: false, volume: 4, treble: 6, mid: 5, bass: 5 },
    tip: 'Im Original akustisch gespielt – also schön clean und weich. Mit den Fingern zupfen, Gitarren-Volume etwas zurück.'
  },
  {
    id: 'ccr', name: 'Fortunate Son', cat: 'Crunch', artist: 'Creedence Clearwater Revival',
    songs: 'Fortunate Son, Proud Mary, Bad Moon Rising, Green River',
    guitar: { pickup: 1, gVolume: 10, tone1: 10, tone2: 10 },
    amp: { gain: 4.5, boost: false, volume: 5, treble: 6.5, mid: 6.5, bass: 5 },
    tip: 'Leicht angezerrter, knackiger Swamp-Rock. Für „Have You Ever Seen the Rain“ Gain auf ca. 3 und Schalter auf Pos. 4.'
  },
  {
    id: 'srv', name: 'Texas Blues', cat: 'Crunch', artist: 'Stevie Ray Vaughan',
    songs: 'Pride and Joy, Texas Flood',
    guitar: { pickup: 5, gVolume: 10, tone1: 8, tone2: 8 },
    amp: { gain: 4.5, boost: false, volume: 5, treble: 6.5, mid: 6.5, bass: 6 },
    tip: 'Hals-Pickup, kräftiger Anschlag. Dickere Saiten helfen, sind aber kein Muss.'
  },
  {
    id: 'acdc', name: 'Back in Black', cat: 'Crunch', artist: 'AC/DC',
    songs: 'Back in Black, Highway to Hell, T.N.T.',
    guitar: { pickup: 1, gVolume: 10, tone1: 10, tone2: 10 },
    amp: { gain: 5.5, boost: false, volume: 5, treble: 7, mid: 7, bass: 5 },
    tip: 'Weniger Gain als man denkt! Mitten hoch, damit die Single-Coils nach Humbucker klingen.'
  },
  {
    id: 'smoke', name: 'Smoke on the Water', cat: 'Crunch', artist: 'Deep Purple',
    songs: 'Smoke on the Water, Highway Star',
    guitar: { pickup: 1, gVolume: 10, tone1: 10, tone2: 10 },
    amp: { gain: 6, boost: false, volume: 5, treble: 6, mid: 7, bass: 6 },
    tip: 'Riff als Quarten-Doppelgriffe mit den Fingern gezupft – klingt fetter als mit Plektrum.'
  },
  {
    id: 'paranoid', name: 'Paranoid', cat: 'Crunch', artist: 'Black Sabbath',
    songs: 'Paranoid, Iron Man',
    guitar: { pickup: 1, gVolume: 10, tone1: 10, tone2: 10 },
    amp: { gain: 7.5, boost: false, volume: 5, treble: 5, mid: 6.5, bass: 7 },
    tip: 'Dunkel und mittig. Treble eher zurück, damit es nicht kratzt.'
  },
  {
    id: 'sweetchild', name: 'Sweet Child O’ Mine', cat: 'Lead', artist: 'Guns N’ Roses',
    songs: 'Sweet Child O’ Mine (Intro & Solo)',
    guitar: { pickup: 5, gVolume: 10, tone1: 7, tone2: 8 },
    amp: { gain: 7, boost: false, volume: 5, treble: 6, mid: 7, bass: 5 },
    tip: 'Intro mit Hals-Pickup; fürs Solo auf Position 1 (Steg) und Boost an.'
  },
  {
    id: 'stairway-solo', name: 'Stairway to Heaven – Solo', cat: 'Lead', artist: 'Led Zeppelin',
    songs: 'Stairway to Heaven (Solo & Finale), Whole Lotta Love, Rock and Roll',
    guitar: { pickup: 1, gVolume: 10, tone1: 10, tone2: 10 },
    amp: { gain: 7, boost: false, volume: 5, treble: 6.5, mid: 7, bass: 5.5 },
    tip: 'Rauer, mittiger Vintage-Overdrive – kein moderner High-Gain. Für die Riffs von „Whole Lotta Love“ Gain auf ca. 6.'
  },
  {
    id: 'numb', name: 'Comfortably Numb – Solo', cat: 'Lead', artist: 'Pink Floyd',
    songs: 'Comfortably Numb, Shine On You Crazy Diamond',
    guitar: { pickup: 5, gVolume: 10, tone1: 6, tone2: 8 },
    amp: { gain: 7, boost: true, volume: 5, treble: 6, mid: 6, bass: 5 },
    tip: 'Singendes Sustain durch Boost. Der Original-Sound lebt von Delay/Hall – ein Effektgerät davor hilft.'
  },
  {
    id: 'woman', name: 'Woman Tone', cat: 'Lead', artist: 'Eric Clapton (Cream)',
    songs: 'Sunshine of Your Love, White Room',
    guitar: { pickup: 5, gVolume: 10, tone1: 0, tone2: 5 },
    amp: { gain: 8, boost: true, volume: 5, treble: 4, mid: 8, bass: 6 },
    tip: 'Tonregler Hals ganz zu (0) – weich, rund, „singend“. Gain hoch für das Sustain.'
  },
  {
    id: 'purplehaze', name: 'Purple Haze', cat: 'Lead', artist: 'Jimi Hendrix',
    songs: 'Purple Haze, Foxy Lady',
    guitar: { pickup: 1, gVolume: 10, tone1: 10, tone2: 10 },
    amp: { gain: 8, boost: true, volume: 5, treble: 6.5, mid: 6, bass: 6 },
    tip: 'Fuzz-artig. Gitarren-Volume auf 6–7 runter macht es sofort cleaner – ausprobieren!'
  },
  {
    id: 'teenspirit', name: 'Smells Like Teen Spirit', cat: 'High Gain', artist: 'Nirvana',
    songs: 'Smells Like Teen Spirit, In Bloom',
    guitar: { pickup: 1, gVolume: 10, tone1: 10, tone2: 10 },
    amp: { gain: 8.5, boost: true, volume: 5, treble: 6, mid: 3, bass: 7 },
    tip: 'Für die ruhigen Strophen: Gitarren-Volume auf ca. 4 – dann für den Refrain wieder auf 10.'
  },
  {
    id: 'thrash', name: '80s Thrash', cat: 'High Gain', artist: 'Metallica',
    songs: 'Enter Sandman, Master of Puppets',
    guitar: { pickup: 1, gVolume: 10, tone1: 10, tone2: 10 },
    amp: { gain: 9.5, boost: true, volume: 5, treble: 7, mid: 2, bass: 7.5 },
    tip: 'Ausgehöhlte Mitten („Scoop“). Abdämpfen mit dem Handballen (Palm Muting) am Steg.'
  }
];

const CATEGORIES = ['Alle', 'Clean', 'Crunch', 'Lead', 'High Gain', 'Eigene'];
