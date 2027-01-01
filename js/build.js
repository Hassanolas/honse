// Which Honse is this? 'mine': the player's own page in Claude. 'friends': the page in Claude for everybody. 'app': the website that installs like an app.
export const BUILD = 'app';
/** when the app of its own was made, in UTC. empty in the pages in Claude, they are always the newest */
export const STAMP = '202701010153-877c62c01c';
export const FRIENDS = BUILD !== 'mine', SITE = BUILD === 'app';
