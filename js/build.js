// Which Honse is this? 'mine': the player's own page in Claude. 'friends': the page in Claude for everybody. 'app': the website that installs like an app.
export const BUILD = 'app';
export const FRIENDS = BUILD !== 'mine', SITE = BUILD === 'app';
