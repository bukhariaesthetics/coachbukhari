/** Dishes clients eat on Hybrid Coaching. Macros as given by the coach, per plate shown. */
export type Meal = { id: string; name: string; kcal: number; p: number; c: number; f: number };
const m = (id: string, name: string, p: number, c: number, f: number, kcal: number): Meal => ({ id, name, p, c, f, kcal });
export const MEALS: Meal[] = [
  m("a3e4af15", "Diet Biryani", 42, 63, 8, 480),
  m("7ab26052", "Protein Pizza", 45, 40, 10, 420),
  m("af077f92", "Double Decker Diet Burger", 35, 40, 6, 370),
  m("be05f990", "Diet Shawarma", 38, 35, 6, 320),
  m("1748f61d", "Barbecue Special", 44, 6, 12, 320),
  m("ca43eff5", "Diet Qorma", 40, 12, 10, 320),
  m("191d941a", "Protein Burger with Fries", 42, 48, 14, 480),
  m("ed31d561", "Diet Kabab", 36, 4, 10, 260),
  m("b6ff72c4", "Protein Pasta", 38, 54, 8, 430),
  m("06aa774d", "Diet Pulao", 38, 58, 7, 450),
  m("0dcd42ac", "The Protein Bomb", 48, 58, 10, 520),
  m("5ef7d57a", "Desi Diet Meal", 42, 64, 12, 500),
  m("8b556216", "Diet Noodles", 40, 62, 9, 460),
  m("36b55554", "Diet Sandwich", 52, 38, 14, 480),
  m("dce9bdd9", "Cheesy Salad", 42, 10, 12, 310),
  m("57e44f60", "Diet Nuggets", 35, 15, 8, 280),
  m("dcf09907", "Diet Chicken Tikki", 18, 6, 8, 210),
  m("a67ee852", "Chocolate Oats", 24, 38, 7, 300),
  m("606fd165", "Protein Chocolate Oats", 22, 38, 14, 375),
  m("d25d6915", "Chocolate Protein Yogurt", 22, 28, 4, 210),
  m("a6faf925", "Fruit Salad", 3, 30, 1, 140),
  m("3a907cdd", "Latte", 6, 8, 3, 90),
  m("e074bb98", "Cappuccino", 8, 12, 5, 125),
];
