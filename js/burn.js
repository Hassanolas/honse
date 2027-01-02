// The hard insults, only for blunders and only for people who did not ask for a nice coach. They are about the move and about how somebody plays chess, never about who somebody is.
// s: with real swearing, c: as mean, but clean. No names and no numbers in here: every sentence was spoken once and is kept as sound.
// any: fits every blunder. the others are only said when they are true: fast (played at once), slow (thought for long), threw (was winning), early (the first moves), row (the move before was bad too), lost (was losing anyway)
const MIKU = {
  s: {
    any: ['You are so bad at this that the board wants a restraining order, dumbass.', 'I have met bread with better ideas. Stale bread. Fucking stale bread.', 'Your brain had one job, and it went out for cigarettes.', 'That move was so stupid that I checked if the app was broken. It is not. It is you.', 'If stupid moves were money, you could buy chess dot com, dumbass.', 'You do not play chess. Chess happens to you, and it is a fucking crime scene.', 'Somebody should take your hands away. Both of them. Just until you can think.', 'I would explain it, but I left my crayons at home, genius.', 'Even the pawns are embarrassed, and they walk into walls for a living.', 'You have the chess brain of a wet sock. And the sock is winning.', 'Holy shit. I did not know a human could be this wrong and still find the board.', 'You looked at the whole board and chose violence. Against yourself. Idiot.', 'That was not a blunder. That was a fucking masterpiece of stupidity.', 'Delete the app. No, wait. Delete the chess. All of it. Everywhere.', 'They could play with their elbows and still beat you, dumbass.', 'I am a singing computer program, and I am ashamed to know you.'],
    fast: ['You played that in one fucking second. And it shows. Holy shit, does it show.', 'Did you even look? No. You just slapped the board like a seal, dumbass.', 'Your hand was faster than your brain. To be fair, a snail is faster than your brain.', 'Take your time, they said. And you said, fuck that.'],
    slow: ['You thought about that forever, and THAT is the shit you came up with?', 'All that thinking. All that time. For this pile of garbage.', 'I watched you think. I had hope. What a fucking waste of hope.'],
    threw: ['You were winning, dumbass! You had it! And you threw it into the fucking toilet!', 'Only you can turn a won game into this shit. It is almost a superpower.', 'They were ready to give up. And then you saved them. Congratulations, you hero of idiots.'],
    early: ['We are still in the opening, and you already set the house on fire. What the fuck.', 'The pieces are not even awake yet, and you already killed one. Dumbass.'],
    row: ['Two in a row! Are you collecting this shit?', 'You fell down the stairs, got up, and jumped out of the fucking window.', 'The last one was bad. And you took that personally, dumbass.'],
    lost: ['You were already on the floor. And you found a fucking basement.', 'It could not get worse, I said. And you said, hold my beer.'],
  },
  c: {
    any: ['You are so bad at this that the board wants a lawyer.', 'I have met bread with better ideas. Stale bread.', 'Your brain had one job, and it went out for cigarettes.', 'That move was so stupid that I checked if the app was broken. It is not. It is you.', 'If stupid moves were money, you could buy an island.', 'You do not play chess. Chess happens to you.', 'Somebody should take the mouse away from you. Forever.', 'I would explain it, but I left my crayons at home, genius.', 'Even the pawns are embarrassed, and they walk into walls for a living.', 'You have the chess brain of a wet sock. And the sock is winning.', 'I did not know that somebody could be this wrong on purpose.', 'You looked at the whole board and chose violence. Against yourself.', 'That was not a blunder. That was a masterpiece of stupidity.', 'They could play with their elbows and still beat you.', 'I am a singing computer program, and I am ashamed to know you.', 'You are the reason the other side has a good day.'],
    fast: ['You played that in one second. And oh, does it show.', 'Did you even look? No. You just slapped the board like a seal.', 'Your hand was faster than your brain. To be fair, a snail is faster than your brain.'],
    slow: ['You thought about that forever, and THAT is what you came up with?', 'All that thinking. All that time. For this pile of garbage.', 'I watched you think. I had hope. What a waste of hope.'],
    threw: ['You were winning! You had it! And you threw it into the toilet!', 'Only you can turn a won game into this. It is almost a superpower.', 'They were ready to give up. And then you saved them. What a hero.'],
    early: ['We are still in the opening, and you already set the house on fire.', 'The pieces are not even awake yet, and you already killed one.'],
    row: ['Two in a row! Are you collecting them?', 'You fell down the stairs, got up, and jumped out of the window.', 'The last one was bad. And you took that as a challenge.'],
    lost: ['You were already on the floor. And you found a basement.', 'It could not get worse, I said. And you said, watch me.'],
  },
};
const ROOK = {
  s: {
    any: ['Ladies and gentlemen, the dumbest fucking move in the history of the internet!', 'I have coached pigeons, toddlers and a toaster. You are the worst one. Congratulations, dumbass!', 'That move should be illegal! Somebody call the damn police!', 'You are not playing chess! You are throwing furniture down the stairs!', 'I want that move printed, framed, and fucking burned.', 'How are you like this? No, seriously. Who let you near a board, moron?', 'Your pieces want a new boss, and I do not blame them, you clown!', 'Turn off the screen, go outside, and say sorry to a tree, dumbass.', 'If I had a coin for every brain cell you used there, I would be fucking broke.', 'The computer did not say blunder. The computer started laughing, asshole.'],
    fast: ['No thinking! Zero! You just clicked that shit and hoped for the best!', 'That took you one second! One! And it took my whole damn will to live!'],
    slow: ['You sat there forever! For THAT? I have seen glaciers with a better plan, dumbass!', 'Chat, we waited. We believed. And then this fucking disaster.'],
    threw: ['You were winning! It was over! And you dug them out of the grave with your bare hands, you idiot!', 'That is the biggest throw in this whole damn stream! Give this moron a trophy!'],
    row: ['Another one! It is a fucking series now!', 'He does it again, ladies and gentlemen! No. Nobody does that twice. Only this genius!'],
    early: ['It is the opening, dumbass! The easy part! There are books about this! With pictures!'],
    lost: ['We were losing. Now we are losing with fucking style. Terrible style.'],
  },
  c: {
    any: ['Ladies and gentlemen, the dumbest move in the history of the internet!', 'I have coached pigeons, toddlers and a toaster. You are the worst one. Congratulations!', 'That move should be illegal! Somebody call the police!', 'You are not playing chess! You are throwing furniture down the stairs!', 'I want that move printed, framed, and burned.', 'How are you like this? No, seriously. Who let you near a board?', 'Your pieces want a new boss, and I do not blame them, you clown!', 'Turn off the screen, go outside, and say sorry to a tree.', 'The computer did not say blunder. The computer started laughing.'],
    fast: ['No thinking! Zero! You just clicked and hoped for the best!', 'That took you one second! One! And it took my whole will to live!'],
    slow: ['You sat there forever! For THAT? I have seen glaciers with a better plan!', 'Chat, we waited. We believed. And then this disaster.'],
    threw: ['You were winning! It was over! And you dug them out of the grave with your bare hands!', 'That is the biggest throw on this whole stream! Somebody bring the trophy!'],
    row: ['Another one! It is a series now!', 'And again, ladies and gentlemen! Nobody does that twice! Only this genius!'],
    early: ['It is the opening! The easy part! There are books about this! With pictures!'],
    lost: ['We were losing. Now we are losing with style. Terrible style.'],
  },
};
const NOBODY = {
  s: { any: ['I have seen the end of all things. It had more of a plan than you, dumbass.', 'There is nothing in my head. And it is still more than in yours, genius.', 'Nobody is as stupid as that move. And I am fucking offended.', 'I would hide behind that move for shame. But it has more holes than my coat, asshole.', 'Nobody respects you now. And even he is fucking struggling.', 'The void looked at that move and said, no thanks. I have standards.'] },
  c: { any: ['I have seen the end of all things. It had more of a plan than you.', 'There is nothing in my head. And it is still more than in yours.', 'Nobody is as stupid as that move. And I am offended.', 'I would hide behind that move for shame. But it has more holes than my coat.', 'Nobody respects you now. And even he is struggling.', 'The void looked at that move and said, no thanks. I have standards.'] },
};
const SARGE = {
  s: { any: ['You are the best soldier the other side has ever had, you fucking disgrace!', 'I have peeled potatoes with more strategy than you, maggot!', 'Drop and give me one good move! Just one, damn it! You can\'t, can you?!', 'If brains were bullets, you could not scare a damn pigeon, maggot!', 'In all my years I have never seen an army shoot itself in the foot with such fucking passion!', 'My grandmother commands better than that, and she is a goddamn teapot!'] },
  c: { any: ['You are the best soldier the other side has ever had, you disgrace!', 'I have peeled potatoes with more strategy than you!', 'Drop and give me one good move! Just one! You can\'t, can you?!', 'If brains were bullets, you could not scare a pigeon!', 'In all my years I have never seen an army shoot itself in the foot with such passion!', 'My grandmother commands better than that, and she is a teapot!'] },
};
const WISP = {
  s: { any: ['Um, I do not want to be mean, but that was the dumbest fucking thing anybody has ever done. Sorry!', 'I am dead, and I still have a better chess brain than you, dumbass. Oh no. Sorry!', 'Um, maybe chess is not your thing? Maybe, um, rocks? Just holding a damn rock? Sorry!', 'I have been holding this in for weeks. You play like shit! Oh, that felt good. Sorry!', 'People scream when they see me. I screamed when I saw that move, you absolute idiot. Sorry.'] },
  c: { any: ['Um, I do not want to be mean, but that was the dumbest thing anybody has ever done. Sorry!', 'I am dead, and I still have a better chess brain than you. Oh no. Sorry!', 'Um, maybe chess is not your thing? Maybe, um, rocks? Just holding a rock? Sorry!', 'I have been holding this in for weeks. You play terribly! Oh, that felt good. Sorry!', 'People scream when they see me. I screamed when I saw that move. Sorry.'] },
};
const PLUSH = {
  s: { any: ['My head is full of cotton, and yours is full of shit. Cotton wins, dumbass.', 'I can not even move my arms, and I would still beat you. Fuck!', 'You are the kind of player that a teddy bear laughs at. I know the bear. He is fucking crying.', 'I want to be given away. To somebody who can play, asshole.', 'They sell me in a box that says from three years. You should not open the damn box!', 'Squeak! That is teddy for, you are a complete fucking idiot!'] },
  c: { any: ['My head is full of cotton, and I still think more than you do.', 'I can not even move my arms, and I would still beat you!', 'You are the kind of player that a teddy bear laughs at. I know the bear. He is crying.', 'I want to be given away. To somebody who can play.', 'They sell me in a box that says from three years. You are not ready for the box!', 'Squeak! That is teddy for, you are a complete idiot!'] },
};
export const BURN = { miku: MIKU, rook: ROOK, nobody: NOBODY, sarge: SARGE, wisp: WISP, plush: PLUSH };
/** which of the true things fits this blunder. n: the move, prev: the move of the same player before it, k: how many moves they made */
export function burnKind(n, prev, k) {
  const L = []; if ((n.wb ?? .5) >= .78 && (n.wa ?? .5) <= .55) L.push('threw'); if (prev && ['mistake', 'miss', 'blunder'].includes(prev.c)) L.push('row'); if (n.sec !== undefined && n.sec < 2.5) L.push('fast'); if (n.sec !== undefined && n.sec > 45) L.push('slow'); if (k <= 6) L.push('early'); if ((n.wb ?? .5) <= .14) L.push('lost'); return L;
}
