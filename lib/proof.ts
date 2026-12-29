// Client proof. Every client agreed to have their name, photos and results shown.
// Images live in /public/proof: s-* are chat screenshots, t-* are before/after photos.

export type ProofResult = { name: string; stat: string; outcome: string; kg: number; shots: string[]; quote?: string };
export type ProofReview = { name: string; note: string; shots: string[] };

export const RESULTS: ProofResult[] = [
  { name: "Hamza Israr", stat: "-16 KG", outcome: "105 → 89 kg. No fatty liver, no cholesterol", kg: 16, shots: ["1f0140ae", "622116cd"], quote: "The diet plan you gave me is what did it. Now, Alhamdulillah, 89 kg and fully fit." },
  { name: "Hamza Shahid", stat: "-15.5 KG", outcome: "120 → 104.5 kg in 60 days", kg: 15.5, shots: ["2c5d09a4", "8b5cde7e"] },
  { name: "Aliha Asim", stat: "-11 KG", outcome: "70 → 59 kg", kg: 11, shots: ["558851b7"] },
  { name: "Shehryar Taimor", stat: "-9 KG", outcome: "90 → 81 kg in 23 days", kg: 9, shots: ["b129de96"] },
  { name: "Waqas Ahmad", stat: "-9 KG", outcome: "Down 9 kg in 30 days", kg: 9, shots: ["8e42a938", "6307758c"] },
  { name: "Ahmed Mustafa Sheikh", stat: "-9 KG", outcome: "Down 9 kg in 42 days", kg: 9, shots: ["86c9e2ab", "783cb425"] },
  { name: "Berry Khan", stat: "-9 KG", outcome: "Down 9 kg within a month", kg: 9, shots: ["6fbbb567"] },
  { name: "Abdul Basit Sheikh", stat: "-8 KG", outcome: "Down 8 kg in 30 days", kg: 8, shots: ["0350210b"] },
  { name: "Dr Laraib", stat: "-7 KG", outcome: "73 → 66 kg in 37 days, 2 in off waist and thighs", kg: 7, shots: ["ed00245b", "9dd70ace"] },
  { name: "Sohail", stat: "-7 KG", outcome: "142 → 135 kg in 18 days", kg: 7, shots: ["e797efc9"] },
  { name: "Mrs Gulfam", stat: "-7 KG", outcome: "Down 7 kg from 10 Aug to 7 Sep", kg: 7, shots: ["efec9d77", "9ffdfa19", "c56582da"] },
  { name: "Dr. Syeda Duriya Naqvi", stat: "-6 KG", outcome: "Down 6 kg in one month", kg: 6, shots: ["ceff7dba", "8847b094"] },
  { name: "Adeel", stat: "-5.5 KG", outcome: "92 → 86.5 kg in one month", kg: 5.5, shots: ["2a26fb35"] },
  { name: "Farwa Ali", stat: "-5 KG", outcome: "67 → 62 kg in 12 days", kg: 5, shots: ["53ab76a9"] },
  { name: "Iqra Muneer", stat: "-5 KG", outcome: "94 → 89 kg in about 20 days", kg: 5, shots: ["c0ae5003", "441842e8"] },
  { name: "Arif Ahmad Khan", stat: "-5 KG", outcome: "Down 5 kg in 4 weeks, lab reports back in control", kg: 5, shots: ["7a1ec669", "c429ae46"] },
  { name: "Muzammil Khan", stat: "-5 KG", outcome: "Down 5 kg in less than a month", kg: 5, shots: ["18cd9a0c"] },
  { name: "Muhammad Iftakhar", stat: "-4.8 KG", outcome: "97.5 → 92.7 kg in 10 days", kg: 4.8, shots: ["73347a91"] },
  { name: "Ahmed Iqbal", stat: "-4 KG", outcome: "101 → 97 kg in 2 weeks", kg: 4, shots: ["70625fc7"] },
  { name: "Muhammad", stat: "+5 KG", outcome: "50 → 55 kg, a healthy gain", kg: 0, shots: ["8908266f"] },
  { name: "Ayesha", stat: "-3.5 KG", outcome: "Down 3.5 kg in one month", kg: 3.5, shots: ["06b4551b"] },
  { name: "Abdullah Butt", stat: "-3.1 KG", outcome: "92.5 → 89.4 kg in Ramzan", kg: 3.1, shots: ["5170854f"] },
  { name: "Sheraz Bashir", stat: "-3 KG", outcome: "82 → 79 kg in 10 days", kg: 3, shots: ["7103c0bd"] },
  { name: "Tariq Khan", stat: "-3 KG", outcome: "Down 3 kg in 20 days", kg: 3, shots: ["347854ac"] },
  { name: "Sibgha", stat: "-3 KG", outcome: "Down 3 kg, 4 days into the diet", kg: 3, shots: ["84caacb9"] },
  { name: "Nauman Khalid", stat: "-2.2 KG", outcome: "Down 2.2 kg in one week", kg: 2.2, shots: ["ad189c39"] },
  { name: "Hassan Younas", stat: "-2.1 KG", outcome: "81.5 → 79.4 kg in 7 days", kg: 2.1, shots: ["0c8bbcb8"] },
  { name: "Asmara Awan", stat: "-2 KG", outcome: "85 → 83 kg, 1 inch off the chest", kg: 2, shots: ["2b318657", "ea890658"] },
  { name: "Usama Sarfraz", stat: "-2 KG", outcome: "69 → 67 kg in 7 days, in Ramzan", kg: 2, shots: ["8f008664"] },
  { name: "Hammad", stat: "85 mg/dL", outcome: "Diabetic, blood sugar now in control", kg: 0, shots: ["c19baf48"] },
];

export const REVIEWS: ProofReview[] = [
  { name: "Sajjad Ahmad", note: "Blood sugar reversed", shots: ["8ac789cd"] },
  { name: "Ihtisham Ul Haq", note: "Best coach I ever met", shots: ["5d8e1053"] },
  { name: "Umer Javaid", note: "WhatsApp", shots: ["70c5a92c", "210542f1"] },
  { name: "Muhammad Adnan", note: "Facebook", shots: ["72325e09"] },
  { name: "Jawad Gillani", note: "United Kingdom", shots: ["0f1b31c8"] },
  { name: "Mrs Faizan", note: "WhatsApp", shots: ["83f53232"] },
  { name: "Engr. Nasir Habib", note: "WhatsApp", shots: ["fb529a98"] },
  { name: "Hassan", note: "WhatsApp", shots: ["c8da7ab0"] },
  { name: "Mr Zeeshan", note: "WhatsApp", shots: ["7692e61c"] },
  { name: "Saba Kamran", note: "WhatsApp", shots: ["44fd9eb6"] },
  { name: "@reelistic_ahmad", note: "Instagram", shots: ["4aa305ab"] },
];

export type ProofPhoto = { id: string; caption?: string };
export const TRANSFORMATIONS: ProofPhoto[] = [
  { id: "f85aa0ca", caption: "110 kg → 90 kg" },
  { id: "a6487c1e" }, { id: "855969ce" }, { id: "915f4a35" }, { id: "27e9d673" }, { id: "47001cc1" },
  { id: "61a0e2d7", caption: "Day 1 → Day 30" }, { id: "a25eed13" }, { id: "282b398e" }, { id: "79f7affc" }, { id: "4ac1d5bd" },
  { id: "2705c7df" }, { id: "6b091805" }, { id: "1bdd985d", caption: "78 kg → 69 kg" }, { id: "520184e7" },
  { id: "b26a1646" }, { id: "a31fa5d8" }, { id: "a617aa9e" }, { id: "474c1f0f" }, { id: "689e9665" },
  { id: "634bbab6" }, { id: "cd243d4a" }, { id: "3ea84557" }, { id: "02877fda" }, { id: "4f6a29e1" },
  { id: "ecc45e0f", caption: "15 Sep → 23 Nov 2025" }, { id: "9d4b6ec5" }, { id: "e6216bc2" }, { id: "2328d891" },
  { id: "f4a71bf0" }, { id: "861746e3" }, { id: "9dd49293" }, { id: "26721298" }, { id: "de2b52eb" },
  { id: "2b663187" }, { id: "4310e878" }, { id: "ce3e1544" }, { id: "9228d1e1" }, { id: "4024e53c" },
  { id: "41fd2f11" }, { id: "c6077d3c", caption: "15 Sep → 23 Nov 2025" }, { id: "e3eeb5cb" }, { id: "1c921a57" },
  { id: "ce841756" }, { id: "fa910017" }, { id: "6c185ca4", caption: "Day 1 → week 3 → week 6" },
];

export const shot = (id: string) => `/proof/s-${id}.webp`;
export const photo = (id: string) => `/proof/t-${id}.webp`;
export const KG_LOST = Math.round(RESULTS.reduce((a, r) => a + r.kg, 0));
