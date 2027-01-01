// Nobody Claps: what there is. Cards, props, people on the stage, things that happen behind it. Only words and numbers, the rules are in ncrules.js.

/** a card. c: breath it costs, w: how it walks ('' not at all), p: how hard it hits, n: longest way, cv: cover, r: rarity (0 from the start, 1 often, 2 sometimes, 3 seldom), x: what else, up: what changes after a rehearsal
    words in t: {p} how hard, {c} cover, {n} a number */
export const CARDS = {
  // ---------- everybody starts with these
  step: { n: 'Step', c: 0, w: 'K', p: 3, r: 0, t: 'One square, any way.', up: { p: 5 } },
  hop: { n: 'Hop', c: 1, w: 'N', p: 6, r: 0, t: 'Jump like a horse.', up: { p: 9 } },
  glide: { n: 'Glide', c: 1, w: 'B', p: 5, r: 0, t: 'Diagonally, as far as you like.', up: { p: 8 } },
  duck: { n: 'Duck', c: 1, w: '', cv: 6, r: 0, t: '{c} cover.', up: { cv: 9 } },
  march: { n: 'March', c: 1, w: 'R', p: 6, n9: 3, r: 0, t: 'Straight, up to 3 squares.', up: { p: 9 } },
  // ---------- walking
  long: { n: 'The long hall', c: 2, w: 'R', p: 10, r: 1, t: 'Straight, as far as you like.', up: { c: 1 } },
  swoop: { n: 'Swoop', c: 1, w: 'B', p: 7, r: 1, x: { drawKill: 1 }, t: 'Diagonally. If it falls, draw a card.', up: { p: 10 } },
  queen: { n: 'Her entrance', c: 2, w: 'Q', p: 12, r: 2, t: 'Like a queen.', up: { p: 17 } },
  gallop: { n: 'Gallop', c: 1, w: 'N', p: 5, r: 1, x: { again: 1 }, t: 'Jump like a horse. If it falls, this card comes back.', up: { p: 8 } },
  twostep: { n: 'Two-step', c: 1, w: 'K', p: 5, r: 1, x: { draw: 1 }, t: 'One square. Draw a card.', up: { p: 8 } },
  tiptoe: { n: 'On tiptoe', c: 0, w: 'K', p: 0, r: 1, cv: 3, x: { quiet: 1 }, t: 'One square to an empty place. {c} cover.', up: { cv: 5 } },
  lunge: { n: 'Lunge', c: 1, w: 'R', p: 9, n9: 2, r: 1, t: 'Straight, up to 2 squares.', up: { p: 13 } },
  stab: { n: 'Paper cut', c: 0, w: 'B', p: 4, n9: 2, r: 1, t: 'Diagonally, up to 2 squares.', up: { p: 7 } },
  vault: { n: 'Somersault', c: 1, w: 'N', p: 4, cv: 5, r: 1, t: 'Jump like a horse. {c} cover.', up: { p: 6, cv: 7 } },
  charge: { n: 'Run-up', c: 2, w: 'R', p: 5, r: 2, x: { far: 4 }, t: 'Straight. 4 more for every square you ran.', up: { x: { far: 6 } } },
  split: { n: 'The splits', c: 2, w: 'N', p: 8, r: 2, x: { splash: 5 }, t: 'Jump like a horse. Everybody next to you gets 5.', up: { p: 10, x: { splash: 8 } } },
  curtain: { n: 'Behind the curtain', c: 1, w: 'T', p: 0, r: 2, x: { quiet: 1 }, t: 'Go to any empty square.', up: { c: 0 } },
  encore: { n: 'Encore', c: 2, w: 'Q', p: 7, r: 3, x: { again: 1 }, t: 'Like a queen. If it falls, this card comes back.', up: { p: 11 } },
  finale: { n: 'Grand finale', c: 3, w: 'Q', p: 26, r: 3, x: { gone: 1 }, t: 'Like a queen. Only once per scene.', up: { p: 38 } },
  pawn: { n: 'Small part', c: 0, w: 'P', p: 6, r: 1, t: 'One square forward. It hits diagonally.', up: { p: 10 } },
  bow: { n: 'Deep bow', c: 1, w: 'B', p: 6, r: 2, x: { weak: 2 }, t: 'Diagonally. Whoever it hits hits half as hard for 2 turns.', up: { p: 9 } },
  trip: { n: 'A leg in the way', c: 1, w: 'K', p: 6, r: 1, x: { stun: 1 }, t: 'One square. Whoever it hits misses a turn.', up: { p: 10 } },
  waltz: { n: 'Waltz', c: 1, w: 'K', p: 4, r: 2, x: { then: 2 }, t: 'One square, three times in a row.', up: { p: 6 } },
  // ---------- standing still
  brace: { n: 'Thick costume', c: 2, w: '', cv: 14, r: 1, t: '{c} cover.', up: { cv: 19 } },
  breath: { n: 'Deep breath', c: 0, w: '', r: 1, x: { en: 1, gone: 1 }, t: '1 breath more. Only once per scene.', up: { x: { en: 2, gone: 1 } } },
  lines: { n: 'Know your lines', c: 1, w: '', r: 1, x: { draw: 3 }, t: 'Draw 3 cards.', up: { x: { draw: 4 } } },
  prompt: { n: 'Prompter', c: 0, w: '', r: 2, x: { draw: 2, toss: 1 }, t: 'Draw 2 cards, throw 1 away.', up: { x: { draw: 3, toss: 1 } } },
  double: { n: 'With feeling', c: 1, w: '', r: 2, x: { twice: 1 }, t: 'Your next hit is twice as hard.', up: { c: 0 } },
  sharp: { n: 'Scissors', c: 1, w: '', r: 2, x: { str: 2, gone: 1 }, t: 'Every hit is 2 harder in this scene. Only once.', up: { x: { str: 3, gone: 1 } } },
  needle: { n: 'Needle and thread', c: 1, w: '', r: 2, x: { heal: 5, gone: 1 }, t: 'Get 5 stitches back. Only once per scene.', up: { x: { heal: 8, gone: 1 } } },
  pull: { n: 'Pull the thread', c: 0, w: '', r: 1, x: { pull: 1 }, t: 'Everybody comes one square closer to you.', up: { x: { pull: 1, draw: 1 }, t: 'Everybody comes one square closer to you. Draw a card.' } },
  light: { n: 'Spotlight', c: 1, w: '', r: 1, x: { row: 6 }, t: 'Everybody in your row and column gets 6.', up: { x: { row: 9 } } },
  trap: { n: 'Trapdoor', c: 1, w: '', r: 2, x: { trap: 14 }, t: 'Leave a trapdoor where you stand. Whoever steps on it gets 14.', up: { x: { trap: 22 } } },
  extra: { n: 'An extra', c: 1, w: '', r: 1, x: { ally: 1 }, t: 'Somebody made of paper stands next to you. They hit him first.', up: { c: 0 } },
  crowd: { n: 'Crowd scene', c: 2, w: '', r: 3, x: { ally: 3, gone: 1 }, t: 'Three people made of paper. Only once per scene.', up: { c: 1 } },
  hush: { n: 'Silence, please', c: 1, w: '', r: 2, x: { stunall: 1, gone: 1 }, t: 'Nobody moves and nobody hits for one turn. Only once per scene.', up: { c: 0 } },
  storm: { n: 'Thunder sheet', c: 2, w: '', r: 2, x: { all: 7 }, t: 'Everybody gets 7.', up: { x: { all: 11 } } },
  applause: { n: 'Applause sign', c: 0, w: '', r: 2, x: { clap: 1 }, t: 'For every seat that is taken: 1 cover.', up: { x: { clap: 2 }, t: 'For every seat that is taken: 2 cover.' } },
  mirror: { n: 'The understudy', c: 1, w: '', r: 3, x: { copy: 1, gone: 1 }, t: 'Take the last card you played back into your hand. It costs nothing. Only once per scene.', up: { c: 0 } },
  stillness: { n: 'Hold the pose', c: 1, w: '', cv: 5, r: 2, x: { thorn: 4 }, t: '{c} cover. Whoever hits you this turn gets 4 back.', up: { cv: 8, x: { thorn: 6 } } },
  // ---------- nobody wants them
  blank: { n: 'Forgotten line', c: 9, w: '', r: 9, bad: 1, t: 'It does nothing. It is just there.' },
  lump: { n: 'A lump in the throat', c: 1, w: '', r: 9, bad: 1, x: { gone: 1 }, t: 'Costs a breath, and then it is gone.' },
};

/** things one finds and wears. they work by themselves */
export const PROPS = {
  button: { n: 'A loose button', t: 'After every scene you get 2 stitches back.' }, ticket: { n: 'Torn ticket', t: 'The first card of every scene costs nothing.' }, glove: { n: 'One glove', t: 'Every hit is 1 harder.' }, shoe: { n: 'Left shoe', t: 'Step hits 2 harder.' }, mask: { n: 'Half a mask', t: 'You start every scene with 6 cover.' }, watch: { n: 'Stopped watch', t: 'One breath more in the first turn.' },
  scarf: { n: 'Red scarf', t: 'When somebody falls, 2 cover.' }, bell: { n: 'Small bell', t: 'Every third fall: one breath.' }, rose: { n: 'Paper rose', t: '8 stitches more, for good.' }, candle: { n: 'Candle end', t: 'Draw one card more in the first turn.' }, feather: { n: 'Feather', t: 'Jumps like a horse hit 3 harder.' }, ruler: { n: 'Wooden ruler', t: 'Straight hits are 3 harder.' }, compass: { n: 'Pair of compasses', t: 'Diagonal hits are 3 harder.' },
  coin: { n: 'Lucky coin', t: 'Every seat that fills pays double.' }, pin: { n: 'Safety pin', t: 'The first hit you take in a scene does nothing.' }, umbrella: { n: 'Umbrella', t: 'Half of your cover stays for the next turn.' }, wig: { n: 'Somebody\'s wig', t: 'Draw a card whenever you take nothing in a turn.' }, pen: { n: 'Red pen', t: 'Three cards to choose from become four.' }, lamp: { n: 'Desk lamp', t: 'Cards you get are already rehearsed, every third time.' }, tape: { n: 'Sticky tape', t: 'Once per act: when you would fall apart, you hold together with 10.' },
  ink: { n: 'Bottle of ink', t: 'Whoever you hit first in a scene gets twice as much.' }, string: { n: 'Cut string', t: 'If you end your turn next to nobody, 3 cover.' }, tooth: { n: 'Somebody\'s tooth', t: 'Every hit is 2 harder, but you get 1 more from every hit.' }, photo: { n: 'Photo without faces', t: 'You start with a paper friend next to you.' }, spoon: { n: 'Bent spoon', t: 'One card more every turn, one breath less in the first.' },
};

/** who stands on the stage. w: how they hit (as a chess piece), hp, d: how hard, e: every how many turns they hit, st: how many squares they walk, act: from which act on */
export const FOES = {
  p: { n: 'Extra', w: 'P', hp: 7, d: 4, e: 1, act: 1 }, n: { n: 'Hobby horse', w: 'N', hp: 12, d: 6, e: 1, act: 1 }, b: { n: 'Long nose', w: 'B', hp: 11, d: 5, e: 1, act: 1 }, r: { n: 'The set', w: 'R', hp: 20, d: 8, e: 2, act: 1 }, q: { n: 'The diva', w: 'Q', hp: 30, d: 9, e: 2, act: 2 },
  s: { n: 'Seamstress', w: 'K', hp: 14, d: 3, e: 1, act: 1, heal: 4 }, t: { n: 'Two in one coat', w: 'N', hp: 16, d: 5, e: 1, act: 2, split: 1 }, l: { n: 'Light man', w: 'R', hp: 15, d: 6, e: 1, act: 2, far: 1 }, g: { n: 'Somebody under a sheet', w: 'B', hp: 13, d: 6, e: 1, act: 2, veil: 1 }, k: { n: 'Critic', w: 'K', hp: 40, d: 7, e: 1, act: 1, elite: 1, note: 1 }, h: { n: 'The horse, all of it', w: 'N', hp: 46, d: 9, e: 1, act: 2, elite: 1, leap: 1 }, u: { n: 'Understudy', w: 'Q', hp: 52, d: 9, e: 1, act: 3, elite: 1, mimic: 1 }, m: { n: 'Man with the keys', w: 'R', hp: 34, d: 10, e: 1, act: 3, lock: 1 }, z: { n: 'Empty costume', w: 'B', hp: 9, d: 7, e: 1, act: 3, rise: 1 },
  X: { n: 'The Prompter', w: 'K', hp: 85, d: 9, e: 1, act: 1, boss: 1 }, Y: { n: 'The Machinery', w: 'R', hp: 125, d: 11, e: 1, act: 2, boss: 1 }, Z: { n: 'The Director', w: 'Q', hp: 170, d: 12, e: 1, act: 3, boss: 1 },
};
/** scenes: [who, …] per act, easy ones first */
export const SCENES = {
  1: [['ppp', 'pn', 'pb', 'ppb'], ['ppn', 'nb', 'pps', 'bb', 'nn', 'pr', 'ppbn'], ['k', 'ksp'], ['X']],
  2: [['nnp', 'bbp', 'rp', 'gp'], ['tpp', 'lb', 'ggn', 'rnb', 'qp', 'lsn', 'tb'], ['h', 'hpp'], ['Y']],
  3: [['zzz', 'qn', 'ml', 'ttp'], ['qzz', 'mgg', 'lln', 'qsb', 'rrz', 'tzm', 'nngg'], ['u', 'uzz'], ['Z']],
};
/** behind the stage. each: a picture, a few words, and two or three ways. do: what happens (read in ncrules.js) */
export const EVENTS = {
  mirror: { n: 'A mirror with a crack', t: 'Somebody stands behind you in the mirror. Nobody stands behind you.', o: [['Turn around', 'You lose 6 stitches, and find something', { hp: -6, prop: 1 }], ['Look into the mirror', 'One of your cards gets better', { up: 1 }], ['Cover it with a cloth', 'Nothing happens', {}]] },
  box: { n: 'A box full of hands', t: 'Wooden ones, for the puppets. One of them is warm.', o: [['Shake it', '25 tickets', { gold: 25 }], ['Take it with you', 'Something for you, and a forgotten line', { prop: 1, add: 'blank' }], ['Close the box', 'Nothing happens', {}]] },
  seat: { n: 'Seat 14', t: 'There is a coat on the seat. In the pocket is a ticket for tonight. The theatre has been closed for years.', o: [['Sit down for a moment', 'Get 10 stitches back', { hp: 10 }], ['Take the ticket', '40 tickets, and a lump in the throat', { gold: 40, add: 'lump' }]] },
  phone: { n: 'The telephone', t: 'It rings. There is no cable.', o: [['Answer it', '"Is he still on the stage?" A seldom card', { card: 3 }], ['Let it ring', 'It stops after a while. 4 stitches back', { hp: 4 }]] },
  trunk: { n: 'Costumes', t: 'All of them in your size. All of them already worn.', o: [['Put one on', '7 stitches more, for good', { max: 7 }], ['Cut one up', 'Throw a card away', { cut: 1 }], ['Smell it', 'It smells of rain. Nothing happens', {}]] },
  child: { n: 'A child in the corridor', t: 'She asks if the show is over. She has been asking for a long time.', o: [['"Nearly."', 'She gives you her sweets. 12 stitches back', { hp: 12 }], ['"It never started."', 'She laughs. One of your cards gets better', { up: 1 }], ['Say nothing', 'Two seats fill up', { seat: 2 }]] },
  poster: { n: 'A poster', t: 'Your name is on it. The date is tomorrow. The date is always tomorrow.', o: [['Tear it down', 'Throw a card away', { cut: 1 }], ['Write something on it', '30 tickets', { gold: 30 }]] },
  piano: { n: 'The piano', t: 'One key is missing. Somebody plays around it.', o: [['Press the gap', 'You lose 8 stitches, and get two better cards', { hp: -8, up: 2 }], ['Listen', 'Get 8 stitches back', { hp: 8 }]] },
  rope: { n: 'A rope from the ceiling', t: 'Everything up there hangs on it. Everything down here, too.', o: [['Pull it', 'Something falls down: a find, or a bruise', { luck: 1 }], ['Leave it', 'Nothing happens', {}]] },
  book: { n: 'The prompt book', t: 'Everything you have said tonight is in it. The next page, too.', o: [['Read on', 'A card, one of three, already rehearsed', { card: 2, r: 1 }], ['Tear out a page', 'Throw a card away', { cut: 1 }], ['Write your own ending', 'You lose 5 stitches. Three seats fill up', { hp: -5, seat: 3 }]] },
};
/** who one can be. deck: what they start with, hp, p: the prop they bring */
export const DOLLS = {
  nob: { n: 'Nobody', s: 'Nobody in particular. That is what the programme says.', hp: 44, deck: 'step step step hop hop glide glide duck duck duck', p: 'button', f: { head: 'ball', eyes: 'dots', mouth: 'line', hair: 'none', more: 'none', c: 0 } },
  rider: { n: 'The rider', s: 'Came without a horse. Left without one, too.', hp: 40, deck: 'step step hop hop hop hop duck duck duck gallop', p: 'feather', need: 1, f: { head: 'egg', eyes: 'slits', mouth: 'sewn', hair: 'spikes', more: 'plaster', c: 5 } },
  widow: { n: 'The widow', s: 'She has been in the first row every night. Now she stands up.', hp: 36, deck: 'step step glide glide stab stab duck duck pull light', p: 'compass', need: 2, f: { head: 'drop', eyes: 'tired', mouth: 'small', hair: 'bob', more: 'tear', c: 0 } },
  prop: { n: 'The stagehand', s: 'You never see him. He sees everything.', hp: 52, deck: 'step step march march march duck duck duck trap extra', p: 'ruler', need: 3, f: { head: 'box', eyes: 'one', mouth: 'none', hair: 'hood', more: 'none', c: 3 } },
};
export const ACTS = { 1: { n: 'Act one', p: 'The small stage' }, 2: { n: 'Act two', p: 'Under the stage' }, 3: { n: 'Act three', p: 'The big house' } };
/** what makes a night harder. every one also keeps the ones before */
export const NIGHTS9 = ['As it is written', 'They hit 1 harder', 'They have more stitches', 'You start with a forgotten line', 'The dressing room heals less', 'Critics come more often', 'The big ones are tougher', 'You start with 8 stitches less', 'Everything costs more', 'They come in one turn earlier', 'Two big ones at the end'];
