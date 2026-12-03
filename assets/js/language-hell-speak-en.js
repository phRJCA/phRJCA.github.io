/* English Speak-mode matcher: is what a recognizer heard the same line as a monster's goal?
   Pure functions, used by language-hell.js in the page and by tools/language-hell-speak-check.mjs
   in node. A goal is a line in the game's typed form ("i am a teacher"). */
(function (root) {
  const NUM_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
    "eleven", "twelve"];
  const SPOKEN_FORMS = [[/\bi'm\b/g, "i am"], [/\bit's\b/g, "it is"], [/\bthat's\b/g, "that is"],
    [/\byou're\b/g, "you are"], [/\bdon't\b/g, "do not"], [/\bwhat's\b/g, "what is"],
    [/\bwhere's\b/g, "where is"], [/\bcan't\b/g, "can not"], [/\bcannot\b/g, "can not"],
    [/\bokay\b/g, "ok"], [/\bo\.k\.?/g, "ok"],
    // Recognizers don't know the boss's made-up name and write "Bob" (tested).
    [/\bbub\b/g, "bob"]];
  const HESITATIONS = ["uh", "um", "er", "erm", "ah", "hmm", "mm"];
  // Words a recognizer writes for a short word said alone ("hi" comes back as "high").
  // Only counted when the line wants that word, so "by five o'clock" stays "by".
  const SOUNDS_LIKE = {
    hi: ["high", "hai", "hy"], i: ["hi", "eye", "aye"], bye: ["by", "buy", "bi"],
    yes: ["yeah", "yep", "yah"], hello: ["hallo", "hullo"], hey: ["hay", "hei"], there: ["their"],
    you: ["ya", "u"], see: ["sea", "c"], to: ["too", "two"], here: ["hear"], night: ["knight"],
    morning: ["mourning"], wait: ["weight"], ok: ["k", "kay"], are: ["where"]
  };
  // Small words a learner may drop or a recognizer may mishear without changing the
  // meaning. The lesson words (teacher, school, work...) are never in here.
  const FUNCTION_WORDS = ["a", "an", "the", "at", "to", "in", "on", "of", "for", "by", "is", "am", "are", "do",
    "does", "i", "you", "your", "my", "me", "we", "it", "this", "that", "and", "be", "very", "please",
    "o'clock"]; // recognizers write "five o'clock" as "5:00"

  function normBasic(text) {
    return String(text || "").toLowerCase().replace(/[^a-z'\s]/g, " ").replace(/\s+/g, " ").trim();
  }
  // Words a learner said, in the same form as a goal. normFn is the game's norm (it fills in
  // the hero's name); without it, plain lower-case words.
  function spokenWords(text, normFn) {
    let s = String(text || "").toLowerCase().replace(/\$(\d+)/g, "$1 dollars");
    s = s.replace(/\b(\d{1,2})(:00)?\b/g, function (m, n) { return NUM_WORDS[+n] || m; });
    s = (normFn || normBasic)(s);
    SPOKEN_FORMS.forEach(function (f) { s = s.replace(f[0], f[1]); });
    // Hesitations ("uh, hi") are not words of the line.
    const words = s ? s.split(" ") : [];
    return words.filter(function (w) { return HESITATIONS.indexOf(w) < 0; });
  }
  function goalWords(goal) {
    let s = goal;
    SPOKEN_FORMS.forEach(function (f) { s = s.replace(f[0], f[1]); });
    return s.split(" ");
  }
  function sameWord(h, w) {
    return h === w || (!!SOUNDS_LIKE[w] && SOUNDS_LIKE[w].indexOf(h) >= 0);
  }
  function hasWord(list, w) {
    return list.some(function (h) { return sameWord(h, w); });
  }
  function small(w) { return FUNCTION_WORDS.indexOf(w) >= 0; }
  // 1 = every word right, in order; each missing, extra or wrong word costs 1/len.
  function wordScore(heard, want) {
    const d = [];
    for (let i = 0; i <= heard.length; i += 1) {
      d[i] = [i];
      for (let j = 1; j <= want.length; j += 1) {
        d[i][j] = i === 0 ? j : Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (sameWord(heard[i - 1], want[j - 1]) ? 0 : 1));
      }
    }
    return Math.max(0, 1 - d[heard.length][want.length] / Math.max(want.length, 1));
  }
  // Short lines must be said exactly. Longer ones may miss about one word in four,
  // but only small words: every content word of the line has to be heard, and no
  // other content word may be said, or "I am a teacher" would pass for "I am a
  // doctor" and "What do you study?" for "What do you do?".
  function speakPass(score, want, heard) {
    if (want.length <= 2) return score === 1;
    heard = heard || [];
    const allSaid = want.every(function (w) { return small(w) || hasWord(heard, w); });
    const nothingElse = heard.every(function (h) {
      return small(h) || want.some(function (w) { return sameWord(h, w); });
    });
    return allSaid && nothingElse && score >= 0.75;
  }
  // Vosk's own words, read leniently for one goal (hands-free, when it named no line exactly):
  // "[unk]" dropped, "good bye" joined to "goodbye", small words the line does not have dropped
  // ("i am a sorry"), a line word said more times than the line has it ("good morning good"),
  // a false start ("good goodbye") and a two-word line turned round ("morning good").
  // One-word lines only get the joining ("you are welcome" is not "welcome").
  function looseWords(heard, want) {
    const joined = [];
    for (let i = 0; i < heard.length; i += 1) {
      const pair = i + 1 < heard.length ? heard[i] + heard[i + 1] : "";
      const next = heard[i + 1] || "";
      if (pair && want.indexOf(pair) >= 0) { joined.push(pair); i += 1; }
      // A false start: "good goodbye".
      else if (next.length > heard[i].length && next.indexOf(heard[i]) === 0 && want.indexOf(heard[i]) < 0) continue;
      else joined.push(heard[i]);
    }
    if (want.length < 2) return joined;
    // Vosk's grammar is a word list, so a two-word line can come back turned round ("morning good").
    if (want.length === 2 && joined.length === 2 && joined[0] === want[1] && joined[1] === want[0]) return want.slice();
    const used = {};
    return joined.filter(function (h) {
      if (h === "unk") return false;
      const n = want.filter(function (w) { return sameWord(h, w); }).length;
      if (!n) return !small(h);
      used[h] = (used[h] || 0) + 1;
      return used[h] <= n;
    });
  }
  // Does `said` (recognizer text) strike `goal`?
  function says(said, goal, normFn, loose) {
    const want = goalWords(goal);
    let heard = spokenWords(said, normFn);
    if (loose) heard = looseWords(heard, want);
    return speakPass(wordScore(heard, want), want, heard);
  }

  const api = {
    FUNCTION_WORDS: FUNCTION_WORDS, SOUNDS_LIKE: SOUNDS_LIKE, normBasic: normBasic,
    spokenWords: spokenWords, goalWords: goalWords, sameWord: sameWord, hasWord: hasWord,
    wordScore: wordScore, speakPass: speakPass, looseWords: looseWords, says: says
  };
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.LANGUAGE_HELL_SPEAK_EN = api;
})(typeof window !== "undefined" ? window : null);
