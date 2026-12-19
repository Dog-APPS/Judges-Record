/* ALL rules live here, nowhere else. A version applies from its `from` date; later versions override
   earlier ones (objects merge key by key). null = placeholder: copy the figure from the RKC page. */
const RULES = {
  note: "Based on Royal Kennel Club information as at 19 Dec 2026. Check the RKC before relying on any figure.",
  sourceUrl: "https://www.royalkennelclub.com/activities/heritage-sports/dog-showing/judging-dog-shows/",
  versions: [
    { from: "2000-01-01",
      tiers: { 1: 15, 2: 20, 3: 35, 4: 60, 5: 90, 6: 125 },
      variety: { "Dachshund": 125, "Poodle": 75, "German Spitz": 35, "Fox Terrier": 35, "Bull Terrier": 40, "Belgian Shepherd Dog": 35, "Chihuahua": 100 },
      capPct: 0,
      // id: [label, counts as hands-on: y | cap | no | cc, flag]
      types: {
        champ_nocc: ["Championship show, breed class (no CCs for the breed)", "y"],
        champ_cc: ["Championship show, CCs for the breed (CC appointment)", "cc"],
        open: ["Open show, breed class", "y"],
        limited: ["Limited show, breed class", "y"],
        special: ["Special award class", "y"],
        supported: ["Supported entry show", "y"],
        doty: ["Single-breed Dog of the Year", "y"],
        match: ["Single-breed match", "y"],
        overseas: ["Overseas appointment", "y"],
        mock: ["Mock class or KC-approved assessment (one only, max 5 dogs)", "y", "oneoff"],
        avnsc: ["AVNSC or variety class", "no"],
        stakes: ["AV or stakes class", "no"],
        fun: ["Fun day or companion class", "no"],
        joint: ["Class judged jointly", "no"]
      },
      stewarding: { total: 12, perLevel: 0 },
      mentoring: { routes: [{ sessions: 3, ready: 2, obs: 1 }], months: 12 },
      gaps: { ccMonths: 18, groupMonths: 9, bisMonths: 9 } },
    { from: "2026-12-01", stewarding: { perLevel: 4 } },
    { from: "2027-01-01", mentoring: { routes: [{ sessions: 3, ready: 2, obs: 1 }, { sessions: 4, ready: 4, obs: 0 }] } },
    { from: "2028-01-01",
      tiers: { 1: null, 2: null, 3: null, 4: null, 5: null, 6: null },   // PLACEHOLDERS: new 2028 numbers
      variety: { "Dachshund": 180, "Poodle": 90, "German Spitz": 50, "Fox Terrier": 50, "Bull Terrier": 90, "Belgian Shepherd Dog": 50, "Chihuahua": 135 },
      capPct: 20,
      appointmentsRequired: null,                                         // PLACEHOLDER: judging appointments needed
      types: {
        supported: ["Supported entry show (not on RKC's 2028 list: check)", "no"],
        doty: ["Single-breed Dog of the Year", "cap"],
        match: ["Single-breed match", "cap"],
        avnsc: ["AVNSC or variety class", "cap"] } },
    { from: "2029-01-01", gaps: { groupMonths: 12, bisMonths: 12 } },
    { from: "2030-01-01", gaps: { ccMonths: 24 } }
  ]
};
if (typeof module !== "undefined") module.exports = RULES;
