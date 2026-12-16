// Where the site reads results from. Swap this for your live source later.
// Examples: "results.csv"  |  a Google Sheets "Publish to web" CSV link  |  your own API that returns the same CSV
window.TALLY = {
  feedUrl: "results.csv",
  refreshSeconds: 30,
  colors: { "Candidate A": "#d0a000", "Candidate B": "#1f6fd1" },
  parties: { "Candidate A": "", "Candidate B": "" }
};
