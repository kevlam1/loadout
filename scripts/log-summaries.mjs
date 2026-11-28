// The one-sentence summary shown for each section of log.md on the logs page (logs/index.html).
// Keys are the section numbers in log.md, plus 'misread' and 'decisions' for the two lists at the end.
// scripts/make-logs-page.mjs reads these, and stops with a message if a numbered section has none.
// Written in my voice. When Claude did the fixing or finding, the sentence says so.
export const SUMMARIES = {
  1: 'I replaced my empty IntelliJ folder with my GitHub repo, fixed the 404 on my main URL, and set up CLAUDE.md, this log and the logs page, after Claude checked that my Riot development key cannot run a public site.',
  misread: 'Where the AI misunderstood me or I had to steer it back.',
  decisions: 'The choices I made and the ideas I dropped, with the reasons.',
}
