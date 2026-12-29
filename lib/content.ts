// Sales page copy. Edit here to change wording; layout follows the reference funnel.

export const INSIDE: { icon: string; big: string; text: string; href?: string }[] = [
  { icon: "trend", big: "{kg}+ kg", text: "Lost by the clients you'll see below", href: "#results" },
  { icon: "user", big: "1:1", text: "Your own coach, not a group chat" },
  { icon: "food", big: "{dishes} dishes", text: "Burgers, biryani, pizza. Macros counted", href: "#pricing" },
  { icon: "check", big: "Daily", text: "Check-ins and motivation on Hybrid", href: "#pricing" },
  { icon: "clock", big: "24/7", text: "WhatsApp support on Hybrid", href: "#pricing" },
  { icon: "dumbbell", big: "Home", text: "Or gym. Built for your equipment" },
];

export const PROBLEMS = [
  { title: "Boring food", text: "Boiled chicken and plain salad every day. Most people quit by week two.", fix: "Burgers, biryani and pizza, made to fit your macros." },
  { title: "Copied charts", text: "A diet plan full of foods nobody in your house cooks. It lasts a week.", fix: "A plan built around your body, goal and routine." },
  { title: "All or nothing", text: "One dawat or one late night and the whole week feels ruined.", fix: "Flexible meal options, so one off day doesn't undo the week." },
  { title: "Nobody checking", text: "No one notices when you slip, so a bad day turns into a bad month.", fix: "Daily check-ins on Hybrid. Someone always notices." },
];

export const PHASES = [
  { label: "Phase 1", word: "Start", title: "Your plan, built around you", text: "We look at your routine, your food and your body, then set targets you can actually hit.", get: "A diet and training plan made for your home and your timings." },
  { label: "Phase 2", word: "Build", title: "Habits that hold", text: "Weekly check-ins, portion fixes and training progress. Small changes, every week.", get: "Visible progress and a routine that sticks." },
  { label: "Phase 3", word: "Adapt", title: "Life happens, the plan adjusts", text: "Shaadi season, Ramzan, travel, exams. The plan changes so you don't have to stop.", get: "No more starting over every Monday." },
  { label: "Phase 4", word: "Keep", title: "Results you keep", text: "You learn to run the plan yourself, so the results stay after coaching ends.", get: "The skills to stay in shape on your own." },
];

export const WHO = [
  "Working professionals", "University students", "Mothers at home", "Busy business owners",
  "Gym beginners", "Overseas Pakistanis", "People who've tried every diet", "Anyone starting again after 30",
];
export const NOT_FOR = [
  "want a crash diet before an event",
  "want a guaranteed number on the scale",
  "can't give training a few hours each week",
];

export const STEPS = [
  { label: "Step 01", word: "Talk", text: "A free call about your goal, your history and what has gone wrong before." },
  { label: "Step 02", word: "Plan", text: "A plan built for your food, your timings and your level." },
  { label: "Step 03", word: "Check in", text: "Regular check-ins on WhatsApp, and changes when your week changes." },
];

export const FAQ = [
  ["Is the call really free?", "Yes. We talk about your goal, your routine and whether coaching suits you. You don't pay anything to book, and you can say no."],
  ["Is the coaching online?", "Yes. Everything happens on WhatsApp and video calls, so you can join from anywhere in Pakistan or abroad."],
  ["Do I need a gym?", "No. Tell us on the call whether you train at home or at a gym, and the plan is built around what you have."],
  ["Will I have to give up desi food?", "No. The plan works with the food your family already cooks. We adjust portions and protein before we take anything away."],
  ["How do I pay?", "By bank transfer, JazzCash or Easypaisa. If you decide to join after the call, we send you a private payment link."],
  ["I have an injury or a health condition. Can I join?", "Mention it when you book and check with your doctor first. We'll tell you on the call if coaching isn't the right fit."],
];

/** A package feature line: "Title | short description | value in PKR". Only the title is required. */
export function parseFeature(line: string) {
  const [title = "", desc = "", value = ""] = line.split("|").map((x) => x.trim());
  const n = Number(value.replace(/[^\d]/g, ""));
  const bonus = /^bonus:/i.test(title);
  return { title: bonus ? title.replace(/^bonus:\s*/i, "") : title, desc, value: n > 0 ? n : null, bonus };
}
