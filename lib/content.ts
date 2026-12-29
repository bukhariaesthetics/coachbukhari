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
  { word: "Start", when: "Week 1", title: "Your plan, built around you", text: "Diet and training built on your body, routine and food, with meals you actually enjoy.", stat: "{dishes}", proof: "tasty dishes, macros counted" },
  { word: "Build", when: "Month 1", title: "First results show", text: "Check-ins (daily on Hybrid), portion fixes and training progress.", stat: "-9 kg", proof: "Shehryar, in 23 days" },
  { word: "Adapt", when: "Months 2–3", title: "Life happens, plan adjusts", text: "Shaadi, Ramzan, travel. The plan changes so you never stop. Hybrid adds strength and 3D physique work.", stat: "-15.5 kg", proof: "Hamza Shahid, 60 days" },
  { word: "Keep", when: "Months 4–6", title: "Results you keep", text: "You learn to run the plan yourself, so results stay after coaching ends.", stat: "-16 kg", proof: "Hamza Israr, no fatty liver" },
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
  ["What's the difference between Basic and Hybrid?", "Basic gives you a custom diet plan, a custom workout plan, lifestyle guidance and WhatsApp support on weekends. Hybrid includes everything in Basic, plus tasty meal options, 3D physique and sports performance training, daily check-ins, and 24/7 WhatsApp support."],
  ["Which length should I choose?", "We recommend 3 months, because that's enough time to build habits and see real change. 6 months gives you the most time to lock in your results, and it saves the most."],
  ["How do I pay?", "By bank transfer, JazzCash or Easypaisa. If you decide to join after the call, we send you a private payment link."],
  ["Can I upgrade from Basic to Hybrid later?", "Yes. You can upgrade within the first 10 days of your plan. You only pay the difference between the two packages."],
  ["What if I have an emergency?", "Life happens. In case of an emergency, you can pause your plan and pick up where you left off."],
  ["Is the coach certified?", "Yes. Sheraz is a two-time powerlifting champion with 8 years of coaching experience. He is certified in fitness, nutrition, training and supplements. You can view all 6 certificates in the Coach section."],
  ["When are the calls?", "Every day between 6 and 9 pm, Pakistan time. You pick the time that suits you when you book."],
  ["Is this for women too?", "Yes. Coaching is for both men and women, and every plan is built around your body and your goal."],
  ["How soon will I see results?", "Most clients see a difference in the first month. Shehryar lost 9 kg in 23 days, and Waqas lost 9 kg in 30 days. Results vary from person to person."],
  ["Will I have to give up the food I love?", "No. Burgers, biryani, pizza and desi food can all fit your plan. We adjust portions and macros so you can enjoy your food and still get results."],
  ["Is the coaching online?", "Yes. Everything happens on WhatsApp, so you can join from anywhere in Pakistan or abroad."],
  ["Do I need a gym?", "No. Tell us on the call whether you train at home or at a gym. Your plan is built around the equipment you have."],
  ["I have an injury or a health condition. Can I join?", "Mention it when you book and check with your doctor first. We'll tell you on the call if coaching isn't the right fit."],
];

/** A package feature line: "Title | short description | value in PKR". Only the title is required. */
export function parseFeature(line: string) {
  const [title = "", desc = "", value = ""] = line.split("|").map((x) => x.trim());
  const n = Number(value.replace(/[^\d]/g, ""));
  const bonus = /^bonus:/i.test(title);
  return { title: bonus ? title.replace(/^bonus:\s*/i, "") : title, desc, value: n > 0 ? n : null, bonus };
}
