/**
 * scripts/seed-bot-pages.ts
 *
 * ONE-TIME SETUP SCRIPT.
 *
 * What this does, in plain terms:
 * ---------------------------------
 * Your chatbot only links to a page if it's listed in the `bot_pages`
 * table. This script fills that table with your real recipe and
 * category pages (title + exact URL), so the bot always has the right
 * link available instead of guessing.
 *
 * Run this once. Re-run it any time you add new recipes/pages — it's
 * safe to run repeatedly (it upserts, so it won't create duplicates).
 *
 * HOW TO RUN
 * ----------
 * 1. Make sure your .env has SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
 *    (a service-role key is needed here, not the public anon key, since
 *    this writes data).
 * 2. From your project root:
 *      npx tsx scripts/seed-bot-pages.ts <your-bot-id>
 *    Replace <your-bot-id> with the bot's id from your dashboard/DB.
 *
 * WHAT'S PRE-FILLED BELOW
 * ------------------------
 * The `SEED_PAGES` list was pulled directly from ilfornino.com's live
 * navigation menu (Recipes + top-level product categories), so it's
 * already accurate as of today. Add new rows here whenever you publish
 * a new recipe, product, or blog post — or extend this script later to
 * pull automatically from BigCommerce's sitemap.
 */

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in your environment.');
  process.exit(1);
}

const botId = process.argv[2];
if (!botId) {
  console.error('Usage: npx tsx scripts/seed-bot-pages.ts <bot-id>');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

interface SeedPage {
  title: string;
  url: string;
  keywords?: string[];
}

const BASE = 'https://www.ilfornino.com';

const SEED_PAGES: SeedPage[] = [
  // --- Recipes ---
  { title: 'Homemade French Bread Recipe', url: `${BASE}/recipes/homemade-french-bread-recipe/`, keywords: ['bread', 'baguette', 'french'] },
  { title: 'Homemade Pizza Dough Recipe', url: `${BASE}/recipes/homemade-pizza-dough-recipe/`, keywords: ['dough', 'pizza'] },
  { title: 'Wood-Fired Focaccia', url: `${BASE}/recipes/wood-fired-focaccia/`, keywords: ['focaccia', 'bread'] },
  { title: 'Make Perfect Wood Fired Pizza by ilFornino', url: `${BASE}/recipes/make-perfect-wood-fired-pizza-by-ilfornino/` },
  { title: 'Wood-Fired Butternut Squash Pizza', url: `${BASE}/recipes/wood-fired-butternut-squash-pizza/` },
  { title: 'Entertaining a Crowd on The Big Game Sunday', url: `${BASE}/recipes/entertaining-a-crowd-on-the-big-game-sunday/` },
  { title: 'Alaskan Salmon using ilFornino Wood Fired Oven', url: `${BASE}/recipes/alaskan-salmon-using-ilfornino-wood-fired-oven/`, keywords: ['salmon', 'fish'] },
  { title: 'Caramelizing Enhance Flavor of Wood Fired Pizza', url: `${BASE}/recipes/caramelizing-enhance-flavor-of-wood-fired-pizza/` },
  { title: 'Classical Pizza Dough Recipe from Eastern Europe', url: `${BASE}/recipes/classical-pizza-dough-recipe-from-eastern-europe/`, keywords: ['dough', 'pizza'] },
  { title: 'Cook Ribeye Steaks in ilFornino Wood Fired Oven', url: `${BASE}/recipes/cook-ribeye-steaks-in-ilfornino-wood-fired-oven/`, keywords: ['steak', 'ribeye', 'beef'] },
  { title: 'Cook White Pizza Blanca Recipe in Wood Fired Oven', url: `${BASE}/recipes/cook-white-pizza-blanca-recipe-in-wood-fired-oven/`, keywords: ['pizza', 'white pizza'] },
  { title: 'Cooking Hidden Pepperoni & Bacon Pizza in a Wood-Fired Oven', url: `${BASE}/recipes/cooking-hidden-pepperoni-bacon-pizza-in-a-wood-fired-oven/`, keywords: ['pepperoni', 'bacon', 'pizza'] },
  { title: 'Easy Recipe for San Marzano Pizza Sauce', url: `${BASE}/recipes/easy-recipe-for-san-marzano-pizza-sauce/`, keywords: ['sauce', 'san marzano'] },
  { title: 'Easy Wood-Fired Margherita Pizza Recipe', url: `${BASE}/recipes/easy-wood-fired-margherita-pizza-recipe/`, keywords: ['margherita', 'pizza'] },
  { title: 'How to bake Lobster Surf & Turf in Pizza Oven', url: `${BASE}/recipes/how-to-bake-lobster-surf-turf-in-pizza-oven/`, keywords: ['lobster', 'surf and turf'] },
  { title: 'How to make Neapolitan Pizza Dough', url: `${BASE}/recipes/how-to-make-neapolitan-pizza-dough/`, keywords: ['neapolitan', 'dough', 'pizza'] },
  { title: 'Kaak El Kudus: Authentic Palestinian Sesame Bread', url: `${BASE}/recipes/kaak-el-kudus-authentic-palestinian-sesame-bread/`, keywords: ['bread', 'sesame'] },
  { title: 'Lemon-Zested Arugula White Pizza Recipe', url: `${BASE}/recipes/lemon-zested-arugula-white-pizza-recipe/`, keywords: ['arugula', 'white pizza'] },
  { title: 'Make Hasselback Potatoes in Wood Burning Oven', url: `${BASE}/recipes/make-hasselback-potatoes-in-wood-burning-oven/`, keywords: ['potatoes'] },
  { title: 'Napoletana Pizza Made In Wood Fired Pizza Oven', url: `${BASE}/recipes/napoletana-pizza-made-in-wood-fired-pizza-oven/`, keywords: ['neapolitan', 'napoletana', 'pizza'] },
  { title: 'Napolitana Pizza Dough by ilFornino', url: `${BASE}/recipes/napolitana-pizza-dough-by-ilfornino/`, keywords: ['dough', 'pizza'] },
  { title: 'Neapolitan Pizza Dough Recipe - Pizza Academy', url: `${BASE}/recipes/neapolitan-pizza-dough-recipe-pizza-academy/`, keywords: ['neapolitan', 'dough'] },
  { title: 'New York Strip Steak Using Wood Fired Oven', url: `${BASE}/recipes/new-york-strip-steak-using-wood-fired-oven/`, keywords: ['steak', 'beef'] },
  { title: 'Sockeye Salmon Recipe - Wood Fired Cooking', url: `${BASE}/recipes/sockeye-salmon-recipe-wood-fired-cooking/`, keywords: ['salmon', 'fish'] },
  { title: "St Patrick Day Celebration w/t Wood Fired Pizza", url: `${BASE}/recipes/st-patrick-day-celebration-w-t-wood-fired-pizza/` },
  { title: 'Succulent Crab Boil in Wood Fired Oven', url: `${BASE}/recipes/succulent-crab-boil-in-wood-fired-oven/`, keywords: ['crab', 'seafood'] },
  { title: 'Unique White Pizza Recipe - Gypsy Pizza', url: `${BASE}/recipes/unique-white-pizza-recipe-gypsy-pizza/`, keywords: ['white pizza'] },
  { title: 'Wood Fire Roasted Oyster', url: `${BASE}/recipes/wood-fire-roasted-oyster/`, keywords: ['oyster', 'seafood'] },
  { title: 'Wood Fired Cedar Planked Salmon Recipe', url: `${BASE}/recipes/wood-fired-cedar-planked-salmon-recipe/`, keywords: ['salmon', 'cedar plank'] },
  { title: 'Wood Fired MeatBall Pizza Recipe', url: `${BASE}/recipes/wood-fired-meatball-pizza-recipe/`, keywords: ['meatball', 'pizza'] },
  { title: 'Wood Fired Sausage & Peppers Pizza by ilFornino', url: `${BASE}/recipes/wood-fired-sausage-peppers-pizza-by-ilfornino/`, keywords: ['sausage', 'peppers', 'pizza'] },
  { title: 'Wood-Fired Cheese Pizza Recipe', url: `${BASE}/recipes/wood-fired-cheese-pizza-recipe/`, keywords: ['cheese', 'pizza'] },
  { title: 'Wood-Fired Italian Sausage by ilFornino', url: `${BASE}/recipes/wood-fired-italian-sausage-by-ilfornino/`, keywords: ['sausage'] },
  { title: 'Wood-Fired White Pizza Recipe', url: `${BASE}/recipes/wood-fired-white-pizza-recipe/`, keywords: ['white pizza'] },
  { title: 'Buffalo Chicken Pizza in Wood Fired Oven - Recipe', url: `${BASE}/recipes/buffalo-chicken-pizza-in-wood-fired-oven-recipe/`, keywords: ['buffalo chicken', 'pizza'] },
  { title: 'How to Bake Seafood in Wood Fired Oven', url: `${BASE}/recipes/how-to-bake-seafood-in-wood-fired-oven/`, keywords: ['seafood'] },
  { title: 'Simple & Delicious Wood-Fired Oven Roasted Cherry Tomatoes', url: `${BASE}/recipes/simple-delicious-wood-fired-oven-roasted-cherry-tomatoes/`, keywords: ['tomatoes'] },
  { title: 'Wood Fired New Zealand Lamb Chops with Fresh Mint Sauce Recipe', url: `${BASE}/recipes/wood-fired-new-zealand-lamb-chops-with-fresh-mint-sauce-recipe/`, keywords: ['lamb'] },
  { title: 'Wood Fired Pernil Tacos Using Wood Fired Oven', url: `${BASE}/recipes/wood-fired-pernil-tacos-using-wood-fired-oven/`, keywords: ['pernil', 'tacos', 'pork'] },
  { title: 'Wood Fired Striped Bass Recipe', url: `${BASE}/recipes/wood-fired-striped-bass-recipe/`, keywords: ['striped bass', 'fish'] },
  { title: 'Wood-Fired Pepperoni Pizza Recipe', url: `${BASE}/recipes/wood-fired-pepperoni-pizza-recipe/`, keywords: ['pepperoni', 'pizza'] },
  { title: 'Ai Frutti Di Mare Pizza', url: `${BASE}/recipes/ai-frutti-di-mare-pizza/`, keywords: ['seafood', 'pizza'] },
  { title: 'Arabic Style Baked Lasagna', url: `${BASE}/recipes/arabic-style-baked-lasagna/`, keywords: ['lasagna'] },
  { title: 'Arabic Style Spicy Sausage Pizza Recipe', url: `${BASE}/recipes/arabic-style-spicy-sausage-pizza-recipe/`, keywords: ['sausage', 'pizza'] },
  { title: 'Chicago-Style Deep Dish Wood Fired Pizza Recipe', url: `${BASE}/recipes/chicago-style-deep-dish-wood-fired-pizza-recipe/`, keywords: ['deep dish', 'chicago', 'pizza'] },
  { title: 'Easy Roasted Vegetables In Wood Fired Oven', url: `${BASE}/recipes/easy-roasted-vegetables-in-wood-fired-oven/`, keywords: ['vegetables'] },
  { title: 'Gluten Free Pizza and Dough Recipe', url: `${BASE}/recipes/gluten-free-pizza-and-dough-recipe/`, keywords: ['gluten free', 'dough', 'pizza'] },
  { title: 'Halloween Pizza Recipe - Spooky Ghost Pizza', url: `${BASE}/recipes/halloween-pizza-recipe-spooky-ghost-pizza/`, keywords: ['halloween', 'pizza'] },
  { title: 'How to make English Apple Pie in Wood Fired Oven', url: `${BASE}/recipes/how-to-make-english-apple-pie-in-wood-fired-oven/`, keywords: ['apple pie', 'dessert'] },
  { title: "Lebanese Kaak - Ka'ak Al Manarat by ilFornino Pizza Ovens", url: `${BASE}/recipes/lebanese-kaak-ka-ak-al-manarat-by-ilfornino-pizza-ovens/`, keywords: ['kaak', 'lebanese', 'bread'] },
  { title: 'Lemon Garlic Red Snapper Recipe', url: `${BASE}/recipes/lemon-garlic-red-snapper-recipe/`, keywords: ['red snapper', 'fish'] },
  { title: 'Peel and Eat Wood Fired Shrimp', url: `${BASE}/recipes/peel-and-eat-wood-fired-shrimp/`, keywords: ['shrimp', 'seafood'] },
  { title: 'Wood Fired Pizza in Ninety Seconds by ilFornino Oven', url: `${BASE}/recipes/wood-fired-pizza-in-ninety-seconds-by-ilfornino-oven/`, keywords: ['pizza'] },
  { title: 'Wood Fired Turkey Recipe for Thanksgiving Dinner', url: `${BASE}/recipes/wood-fired-turkey-recipe-for-thanksgiving-dinner/`, keywords: ['turkey', 'thanksgiving'] },
  { title: 'Wood Oven Baked Shakshuka', url: `${BASE}/recipes/wood-oven-baked-shakshuka/`, keywords: ['shakshuka'] },
  { title: 'Wood-Fired Cast Iron Garlic Knots Recipe', url: `${BASE}/recipes/wood-fired-cast-iron-garlic-knots-recipe/`, keywords: ['garlic knots', 'bread'] },
  { title: 'ilFornino Smoked Salmon Pizza Pie Recipe', url: `${BASE}/recipes/ilfornino-smoked-salmon-pizza-pie-recipe/`, keywords: ['smoked salmon', 'pizza'] },
  { title: 'Zaatar Pizza - Mediterranean Flatbread', url: `${BASE}/recipes/zaatar-pizza-mediterranean-flatbread/`, keywords: ['zaatar', 'flatbread'] },
  { title: 'Buffalo Chicken Wood Fired Pizza By ilFornino', url: `${BASE}/recipes/buffalo-chicken-wood-fired-pizza-by-ilfornino/`, keywords: ['buffalo chicken', 'pizza'] },
  { title: 'Pizza-Ghetti: How To Make Woodfired Pizza-Ghetti', url: `${BASE}/recipes/pizza-ghetti-how-to-make-woodfired-pizza-ghetti/`, keywords: ['pizza-ghetti', 'spaghetti'] },

  // --- Top-level pages & categories (useful for general product questions) ---
  { title: 'All Recipes', url: `${BASE}/recipes/`, keywords: ['recipes'] },
  { title: 'All Pizza Ovens', url: `${BASE}/ilfornino-pizza-ovens/`, keywords: ['ovens'] },
  { title: 'Nino Series Ovens', url: `${BASE}/nino/`, keywords: ['nino'] },
  { title: 'Largo Series Ovens', url: `${BASE}/largo-series/`, keywords: ['largo'] },
  { title: 'Professional Series Ovens', url: `${BASE}/professional-series/`, keywords: ['professional'] },
  { title: 'Roma Series Ovens', url: `${BASE}/roma-series/`, keywords: ['roma'] },
  { title: 'Fiamma Rossa Ovens', url: `${BASE}/fiamma-rossa/`, keywords: ['fiamma rossa'] },
  { title: 'Elite Series Ovens', url: `${BASE}/elite-series/`, keywords: ['elite'] },
  { title: 'Grande "G" Series Ovens', url: `${BASE}/grande-g-series/`, keywords: ['grande', 'g series'] },
  { title: 'Gas Pizza Ovens', url: `${BASE}/gas-pizza-ovens/`, keywords: ['gas oven'] },
  { title: 'Milano Hybrid Series Ovens', url: `${BASE}/milano-hybrid-series/`, keywords: ['milano', 'hybrid'] },
  { title: 'Wood Fired Concession Trailer', url: `${BASE}/wood-fired-concession-trailer/`, keywords: ['trailer', 'concession'] },
  { title: 'Commercial Ovens UL/NSF Certified', url: `${BASE}/commercial-ovens-ul-nsf-certified/`, keywords: ['commercial'] },
  { title: 'Wood Fired Grills', url: `${BASE}/wood-fired-grills/`, keywords: ['grill'] },
  { title: 'Matzah Ovens', url: `${BASE}/matzah-ovens/`, keywords: ['matzah'] },
  { title: 'Scratch & Dent', url: `${BASE}/scratch-dent/`, keywords: ['clearance', 'discount'] },
  { title: 'Wood Fired Oven Rental', url: `${BASE}/wood-fired-oven-rental/`, keywords: ['rental'] },
  { title: 'Portable Ovens', url: `${BASE}/portable-ovens/`, keywords: ['portable'] },
  { title: 'Wood Fired Ovens', url: `${BASE}/wood-fired-ovens/`, keywords: ['wood fired'] },
  { title: 'Parts', url: `${BASE}/parts/`, keywords: ['parts', 'replacement'] },
  { title: 'All Accessories', url: `${BASE}/accessories/`, keywords: ['accessories'] },
  { title: 'Pizza Oven Cooking Accessories', url: `${BASE}/pizza-oven-cooking-accessories/`, keywords: ['cooking accessories', 'peels', 'tools'] },
  { title: 'Licensed Clothing & T-Shirts', url: `${BASE}/licensed-clothing-t-shirts/`, keywords: ['clothing', 'shirts', 'merch'] },
  { title: 'Pizza Oven Covers', url: `${BASE}/pizza-oven-covers/`, keywords: ['covers'] },
  { title: 'Dough Mixers', url: `${BASE}/dough-mixers/`, keywords: ['mixer'] },
  { title: 'Chimneys & Extensions', url: `${BASE}/chimneys-extensions/`, keywords: ['chimney'] },
  { title: 'Pantry', url: `${BASE}/pantry/`, keywords: ['pantry', 'ingredients'] },
  { title: 'Gift Sets', url: `${BASE}/gift-sets/`, keywords: ['gift'] },
  { title: 'Pizza Academy', url: `${BASE}/pizza-academy/`, keywords: ['academy', 'classes'] },
  { title: 'Blog', url: `${BASE}/blog/`, keywords: ['blog'] },
  { title: "Pizza Oven Buyer's Guide", url: `${BASE}/pizza-oven-buyers-guide/`, keywords: ['buyers guide'] },
  { title: 'Pizza Calculator', url: `${BASE}/pizza-calculator/`, keywords: ['calculator'] },
  { title: 'Photo Gallery', url: `${BASE}/photo-gallery/`, keywords: ['photos'] },
  { title: 'Videos Gallery', url: `${BASE}/videos/`, keywords: ['videos'] },
  { title: 'Our Story', url: `${BASE}/our-story/`, keywords: ['about', 'story'] },
  { title: 'Why ilFornino', url: `${BASE}/why-ilfornino/`, keywords: ['why'] },
  { title: 'Customer Reviews', url: `${BASE}/testimonials/`, keywords: ['reviews', 'testimonials'] },
  { title: 'FAQs', url: `${BASE}/faqs/`, keywords: ['faq'] },
  { title: 'Contact Us', url: `${BASE}/contact-us/`, keywords: ['contact'] },
  { title: 'Support', url: `${BASE}/support/`, keywords: ['support'] },
  { title: 'Warranty', url: `${BASE}/warranty/`, keywords: ['warranty'] },
  { title: 'Shipping & Installation', url: `${BASE}/shipping-delivery/`, keywords: ['shipping', 'delivery', 'installation'] },
  { title: 'Return Policy', url: `${BASE}/return-policy/`, keywords: ['returns'] },
];

async function main() {
  console.log(`Seeding ${SEED_PAGES.length} pages for bot ${botId}...`);

  const rows = SEED_PAGES.map((p) => ({
    bot_id: botId,
    title: p.title,
    url: p.url,
    keywords: p.keywords || [],
  }));

  // Upsert on (bot_id, url) so re-running this is always safe.
  const { error, count } = await supabase
    .from('bot_pages')
    .upsert(rows, { onConflict: 'bot_id,url', count: 'exact' });

  if (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }

  console.log(`Done. ${count ?? rows.length} rows upserted into bot_pages.`);
}

main();