import type { Recipe } from '../types';

/**
 * Raw seed recipe dataset (v2) — 40 curated recipes.
 *
 * Regional mix: 20 Nigerian/West African, 20 international
 * (Italian, Indian, Mediterranean, American, Asian).
 *
 * Diet-tag conventions used throughout this dataset:
 * - A recipe carries EVERY diet it satisfies, because the repo filter requires
 *   a recipe to match ALL selected tags. So: vegan recipes also carry
 *   `vegetarian`, `pescatarian`, and `dairy_free`; vegetarian recipes also
 *   carry `pescatarian`.
 * - `halal`: no pork, no alcohol, no shellfish anywhere in the recipe.
 * - `kosher`: only unambiguous cases — fully plant-based (pareve) dishes, or
 *   fin-fish dishes with no meat/dairy mixing.
 * - `diabetic_friendly`: low added sugar and either high fiber or low carb.
 *
 * Images use picsum.photos, a royalty-free deterministic placeholder service
 * (seeded per recipe id so each recipe always gets the same image).
 */

const img = (id: string): string => `https://picsum.photos/seed/foodshuffle-${id}/800/600`;

export const rawSeedRecipes: Recipe[] = [
  // ==========================================================
  // Nigerian / West African (20)
  // ==========================================================
  {
    id: 'jollof-rice',
    name: 'Classic Jollof Rice',
    description:
      'Smoky, one-pot West African party rice simmered in a rich blended pepper and tomato base with warm spices.',
    cuisine: 'Nigerian',
    imageUrl: img('jollof-rice'),
    mealTypes: ['lunch', 'dinner'],
    ingredients: [
      { name: 'Long grain parboiled rice', quantity: 400, unit: 'g', normalizedName: 'rice' },
      { name: 'Red bell peppers', quantity: 2, unit: 'pieces', normalizedName: 'bell pepper' },
      { name: 'Plum tomatoes', quantity: 4, unit: 'pieces', normalizedName: 'tomato' },
      { name: 'Scotch bonnet pepper', quantity: 1, unit: 'piece', normalizedName: 'scotch bonnet' },
      { name: 'Red onions', quantity: 2, unit: 'pieces', normalizedName: 'onion' },
      { name: 'Tomato paste', quantity: 70, unit: 'g', normalizedName: 'tomato paste' },
      { name: 'Vegetable oil', quantity: 80, unit: 'ml', normalizedName: 'vegetable oil' },
      { name: 'Vegetable stock', quantity: 500, unit: 'ml', normalizedName: 'vegetable stock' },
      { name: 'Curry powder', quantity: 1, unit: 'tbsp', normalizedName: 'curry powder' },
      { name: 'Dried thyme', quantity: 1, unit: 'tsp', normalizedName: 'thyme' },
      { name: 'Bay leaves', quantity: 2, unit: 'pieces', normalizedName: 'bay leaf' }
    ],
    steps: [
      'Blend the bell peppers, tomatoes, scotch bonnet, and one onion into a smooth puree.',
      'Heat the oil in a heavy pot and saute the second onion, sliced, until soft.',
      'Stir in the tomato paste, curry powder, and thyme and fry for 3-4 minutes.',
      'Add the pepper puree and cook down on medium heat until the oil rises, about 15 minutes.',
      'Wash the rice, add it with the stock and bay leaves, and stir once.',
      'Cover with foil and a tight lid, then steam on low for 30 minutes until tender, letting the bottom catch slightly for smoky flavour.'
    ],
    prepTimeMins: 15,
    cookTimeMins: 50,
    servings: 4,
    nutritionPerServing: { calories: 420, protein: 8, carbs: 70, fat: 12, fiber: 3, sugar: 6, sodium: 620 },
    dietTags: ['vegan', 'vegetarian', 'pescatarian', 'dairy_free', 'gluten_free', 'halal', 'kosher'],
    allergens: [],
    estimatedCostPerServing: 800,
    costCurrency: 'NGN',
    difficulty: 'medium',
    tags: ['classic', 'one_pot', 'party', 'comfort_food']
  },
  {
    id: 'egusi-soup',
    name: 'Egusi Soup with Spinach',
    description:
      'Thick Nigerian melon-seed soup with beef and fresh spinach in a palm oil and pepper base. Rich, hearty, and naturally low-carb.',
    cuisine: 'Nigerian',
    imageUrl: img('egusi-soup'),
    mealTypes: ['lunch', 'dinner'],
    ingredients: [
      { name: 'Ground egusi (melon seeds)', quantity: 200, unit: 'g', normalizedName: 'egusi' },
      { name: 'Beef, cubed', quantity: 500, unit: 'g', normalizedName: 'beef' },
      { name: 'Fresh spinach', quantity: 300, unit: 'g', normalizedName: 'spinach' },
      { name: 'Palm oil', quantity: 80, unit: 'ml', normalizedName: 'palm oil' },
      { name: 'Red bell pepper', quantity: 1, unit: 'piece', normalizedName: 'bell pepper' },
      { name: 'Scotch bonnet pepper', quantity: 1, unit: 'piece', normalizedName: 'scotch bonnet' },
      { name: 'Onion', quantity: 1, unit: 'piece', normalizedName: 'onion' },
      { name: 'Beef stock', quantity: 500, unit: 'ml', normalizedName: 'beef stock' },
      { name: 'Ground locust beans (iru)', quantity: 1, unit: 'tbsp', normalizedName: 'locust beans', optional: true }
    ],
    steps: [
      'Season and boil the beef until tender, reserving the stock.',
      'Blend the bell pepper, scotch bonnet, and half the onion into a rough paste.',
      'Heat the palm oil and fry the remaining chopped onion, then add the pepper paste and iru and fry for 5 minutes.',
      'Mix the ground egusi with a little water into a thick paste, add in lumps, and fry gently for 10 minutes without breaking them up too much.',
      'Add the beef and stock and simmer for 15 minutes until the egusi cooks through.',
      'Stir in the spinach, simmer 3 more minutes, and adjust seasoning.'
    ],
    prepTimeMins: 20,
    cookTimeMins: 55,
    servings: 6,
    nutritionPerServing: { calories: 520, protein: 28, carbs: 12, fat: 41, fiber: 6, sugar: 4, sodium: 750 },
    dietTags: ['gluten_free', 'dairy_free', 'low_carb', 'keto', 'diabetic_friendly', 'halal'],
    allergens: [],
    estimatedCostPerServing: 1500,
    costCurrency: 'NGN',
    difficulty: 'medium',
    tags: ['high_protein', 'soup', 'comfort_food']
  },
  {
    id: 'moi-moi',
    name: 'Moi Moi (Steamed Bean Pudding)',
    description:
      'Silky steamed pudding of peeled black-eyed beans blended with peppers and onions. A protein-packed Nigerian staple.',
    cuisine: 'Nigerian',
    imageUrl: img('moi-moi'),
    mealTypes: ['breakfast', 'lunch'],
    ingredients: [
      { name: 'Black-eyed beans, peeled', quantity: 300, unit: 'g', normalizedName: 'black-eyed beans' },
      { name: 'Red bell pepper', quantity: 1, unit: 'piece', normalizedName: 'bell pepper' },
      { name: 'Scotch bonnet pepper', quantity: 0.5, unit: 'piece', normalizedName: 'scotch bonnet' },
      { name: 'Onion', quantity: 1, unit: 'piece', normalizedName: 'onion' },
      { name: 'Vegetable oil', quantity: 60, unit: 'ml', normalizedName: 'vegetable oil' },
      { name: 'Vegetable stock powder', quantity: 1, unit: 'tsp', normalizedName: 'stock powder' },
      { name: 'Warm water', quantity: 250, unit: 'ml', normalizedName: 'water' }
    ],
    steps: [
      'Soak and rub the beans to remove the skins, then rinse until clean.',
      'Blend the beans with the peppers, onion, and warm water into a completely smooth, pourable batter.',
      'Whisk in the oil and stock powder and adjust the thickness to a heavy cream consistency.',
      'Pour into greased ramekins or moi moi leaves and cover.',
      'Steam in a pot with simmering water for 45 minutes until set; a skewer should come out clean.'
    ],
    prepTimeMins: 25,
    cookTimeMins: 45,
    servings: 4,
    nutritionPerServing: { calories: 280, protein: 15, carbs: 32, fat: 10, fiber: 8, sugar: 3, sodium: 380 },
    dietTags: ['vegan', 'vegetarian', 'pescatarian', 'dairy_free', 'gluten_free', 'diabetic_friendly', 'halal', 'kosher'],
    allergens: [],
    estimatedCostPerServing: 500,
    costCurrency: 'NGN',
    difficulty: 'medium',
    tags: ['high_protein', 'high_fiber', 'steamed', 'budget']
  },
  {
    id: 'efo-riro',
    name: 'Efo Riro (Yoruba Spinach Stew)',
    description:
      'Deeply savoury Yoruba spinach stew with beef, stockfish, and crayfish in a palm oil pepper base.',
    cuisine: 'Nigerian',
    imageUrl: img('efo-riro'),
    mealTypes: ['lunch', 'dinner'],
    ingredients: [
      { name: 'Fresh spinach or shoko leaves', quantity: 500, unit: 'g', normalizedName: 'spinach' },
      { name: 'Beef, cubed', quantity: 400, unit: 'g', normalizedName: 'beef' },
      { name: 'Stockfish, soaked', quantity: 100, unit: 'g', normalizedName: 'stockfish' },
      { name: 'Ground crayfish', quantity: 2, unit: 'tbsp', normalizedName: 'crayfish' },
      { name: 'Palm oil', quantity: 70, unit: 'ml', normalizedName: 'palm oil' },
      { name: 'Red bell peppers', quantity: 2, unit: 'pieces', normalizedName: 'bell pepper' },
      { name: 'Scotch bonnet pepper', quantity: 1, unit: 'piece', normalizedName: 'scotch bonnet' },
      { name: 'Onion', quantity: 1, unit: 'piece', normalizedName: 'onion' },
      { name: 'Ground locust beans (iru)', quantity: 1, unit: 'tbsp', normalizedName: 'locust beans' }
    ],
    steps: [
      'Season and boil the beef and stockfish until tender, reserving a cup of stock.',
      'Coarsely blend the peppers and onion (the stew should have texture, not be smooth).',
      'Heat the palm oil, fry the iru briefly, then add the pepper blend and fry until reduced and the oil separates.',
      'Add the meats, crayfish, and reserved stock and simmer for 10 minutes.',
      'Blanch the spinach in hot water for 1 minute, squeeze dry, and stir into the stew.',
      'Simmer 5 more minutes and adjust seasoning.'
    ],
    prepTimeMins: 25,
    cookTimeMins: 50,
    servings: 6,
    nutritionPerServing: { calories: 380, protein: 26, carbs: 10, fat: 27, fiber: 5, sugar: 4, sodium: 820 },
    dietTags: ['gluten_free', 'dairy_free', 'low_carb', 'diabetic_friendly'],
    allergens: ['shellfish', 'fish'],
    estimatedCostPerServing: 1400,
    costCurrency: 'NGN',
    difficulty: 'medium',
    tags: ['high_protein', 'stew', 'iron_rich']
  },
  {
    id: 'akara',
    name: 'Akara (Bean Fritters)',
    description:
      'Crisp, fluffy deep-fried fritters of whipped black-eyed bean batter with onions and pepper. A beloved street breakfast.',
    cuisine: 'Nigerian',
    imageUrl: img('akara'),
    mealTypes: ['breakfast', 'snack'],
    ingredients: [
      { name: 'Black-eyed beans, peeled', quantity: 250, unit: 'g', normalizedName: 'black-eyed beans' },
      { name: 'Onion, finely chopped', quantity: 1, unit: 'piece', normalizedName: 'onion' },
      { name: 'Scotch bonnet pepper', quantity: 0.5, unit: 'piece', normalizedName: 'scotch bonnet' },
      { name: 'Salt', quantity: 0.5, unit: 'tsp', normalizedName: 'salt' },
      { name: 'Vegetable oil, for deep frying', quantity: 500, unit: 'ml', normalizedName: 'vegetable oil' }
    ],
    steps: [
      'Soak and peel the beans, then blend with as little water as possible into a thick paste.',
      'Whisk the paste vigorously for several minutes to aerate it — this makes the akara fluffy.',
      'Fold in the chopped onion, pepper, and salt just before frying.',
      'Heat the oil to 175°C and drop in spoonfuls of batter.',
      'Fry in batches, turning once, until deep golden, about 4 minutes; drain on paper.'
    ],
    prepTimeMins: 20,
    cookTimeMins: 15,
    servings: 4,
    nutritionPerServing: { calories: 220, protein: 10, carbs: 18, fat: 12, fiber: 5, sugar: 2, sodium: 300 },
    dietTags: ['vegan', 'vegetarian', 'pescatarian', 'dairy_free', 'gluten_free', 'halal', 'kosher'],
    allergens: [],
    estimatedCostPerServing: 300,
    costCurrency: 'NGN',
    difficulty: 'medium',
    tags: ['street_food', 'budget', 'high_protein', 'fried']
  },
  {
    id: 'beans-and-plantain',
    name: 'Stewed Beans & Fried Plantain',
    description:
      'Honey beans simmered soft in a palm oil pepper sauce, served with sweet fried plantain. Filling, cheap, and completely plant-based.',
    cuisine: 'Nigerian',
    imageUrl: img('beans-and-plantain'),
    mealTypes: ['lunch', 'dinner'],
    ingredients: [
      { name: 'Honey beans (oloyin)', quantity: 350, unit: 'g', normalizedName: 'honey beans' },
      { name: 'Ripe plantains', quantity: 2, unit: 'pieces', normalizedName: 'plantain' },
      { name: 'Palm oil', quantity: 50, unit: 'ml', normalizedName: 'palm oil' },
      { name: 'Onion', quantity: 1, unit: 'piece', normalizedName: 'onion' },
      { name: 'Scotch bonnet pepper', quantity: 1, unit: 'piece', normalizedName: 'scotch bonnet' },
      { name: 'Vegetable oil, for frying', quantity: 200, unit: 'ml', normalizedName: 'vegetable oil' }
    ],
    steps: [
      'Boil the beans with half the onion until very soft, topping up water as needed, about 60 minutes.',
      'Blend or pound the scotch bonnet with the remaining onion.',
      'Stir the palm oil and pepper mix into the beans and simmer 10 minutes until thick; season to taste.',
      'Slice the plantains diagonally and fry in hot vegetable oil until golden on both sides.',
      'Serve the beans topped with the fried plantain.'
    ],
    prepTimeMins: 10,
    cookTimeMins: 75,
    servings: 4,
    nutritionPerServing: { calories: 480, protein: 18, carbs: 78, fat: 12, fiber: 14, sugar: 14, sodium: 400 },
    dietTags: ['vegan', 'vegetarian', 'pescatarian', 'dairy_free', 'gluten_free', 'halal', 'kosher'],
    allergens: [],
    estimatedCostPerServing: 600,
    costCurrency: 'NGN',
    difficulty: 'easy',
    tags: ['budget', 'high_fiber', 'comfort_food']
  },
  {
    id: 'goat-pepper-soup',
    name: 'Goat Meat Pepper Soup',
    description:
      'Aromatic, brothy Nigerian pepper soup with tender goat meat, calabash nutmeg, and uziza. Light but intensely flavoured.',
    cuisine: 'Nigerian',
    imageUrl: img('goat-pepper-soup'),
    mealTypes: ['dinner'],
    ingredients: [
      { name: 'Goat meat, cut up', quantity: 700, unit: 'g', normalizedName: 'goat meat' },
      { name: 'Pepper soup spice mix', quantity: 2, unit: 'tbsp', normalizedName: 'pepper soup spice' },
      { name: 'Scotch bonnet pepper', quantity: 1, unit: 'piece', normalizedName: 'scotch bonnet' },
      { name: 'Onion', quantity: 1, unit: 'piece', normalizedName: 'onion' },
      { name: 'Fresh scent leaves (or basil)', quantity: 10, unit: 'g', normalizedName: 'scent leaves' },
      { name: 'Water', quantity: 1.5, unit: 'l', normalizedName: 'water' },
      { name: 'Salt', quantity: 1, unit: 'tsp', normalizedName: 'salt' }
    ],
    steps: [
      'Season the goat meat with salt and half the chopped onion and brown briefly in a dry pot.',
      'Add the water, remaining onion, and pepper soup spice and bring to a boil.',
      'Simmer partly covered for 50 minutes until the meat is tender.',
      'Add the chopped scotch bonnet and simmer 10 more minutes.',
      'Tear in the scent leaves, turn off the heat, and rest 2 minutes before serving hot.'
    ],
    prepTimeMins: 10,
    cookTimeMins: 65,
    servings: 4,
    nutritionPerServing: { calories: 310, protein: 34, carbs: 6, fat: 16, fiber: 1, sugar: 2, sodium: 780 },
    dietTags: ['gluten_free', 'dairy_free', 'low_carb', 'keto', 'diabetic_friendly', 'halal'],
    allergens: [],
    estimatedCostPerServing: 1800,
    costCurrency: 'NGN',
    difficulty: 'medium',
    tags: ['soup', 'high_protein', 'spicy', 'comfort_food']
  },
  {
    id: 'chicken-suya',
    name: 'Chicken Suya Skewers',
    description:
      'Grilled chicken skewers crusted in yaji — the smoky Northern Nigerian spice blend of ground peanuts, ginger, and chilli.',
    cuisine: 'Nigerian',
    imageUrl: img('chicken-suya'),
    mealTypes: ['dinner', 'snack'],
    ingredients: [
      { name: 'Chicken breast or thigh, sliced thin', quantity: 500, unit: 'g', normalizedName: 'chicken' },
      { name: 'Yaji (suya spice with ground peanuts)', quantity: 4, unit: 'tbsp', normalizedName: 'suya spice' },
      { name: 'Groundnut oil', quantity: 2, unit: 'tbsp', normalizedName: 'groundnut oil' },
      { name: 'Red onion', quantity: 1, unit: 'piece', normalizedName: 'onion' },
      { name: 'Tomato', quantity: 1, unit: 'piece', normalizedName: 'tomato' },
      { name: 'Cucumber', quantity: 0.5, unit: 'piece', normalizedName: 'cucumber' }
    ],
    steps: [
      'Thread the sliced chicken onto soaked skewers.',
      'Brush with oil and coat generously with three-quarters of the yaji; rest 30 minutes.',
      'Grill over high heat or under a broiler, turning, for 10-12 minutes until charred at the edges and cooked through.',
      'Dust with the remaining yaji straight off the heat.',
      'Serve with sliced raw onion, tomato, and cucumber.'
    ],
    prepTimeMins: 40,
    cookTimeMins: 12,
    servings: 4,
    nutritionPerServing: { calories: 340, protein: 38, carbs: 8, fat: 17, fiber: 2, sugar: 3, sodium: 640 },
    dietTags: ['gluten_free', 'dairy_free', 'low_carb', 'halal'],
    allergens: ['peanuts'],
    estimatedCostPerServing: 1200,
    costCurrency: 'NGN',
    difficulty: 'medium',
    tags: ['grilled', 'street_food', 'high_protein', 'spicy']
  },
  {
    id: 'ofada-ayamase',
    name: 'Ofada Rice & Ayamase Sauce',
    description:
      'Unpolished ofada rice with ayamase — the famous bleached-palm-oil green pepper sauce loaded with assorted beef and locust beans.',
    cuisine: 'Nigerian',
    imageUrl: img('ofada-ayamase'),
    mealTypes: ['lunch', 'dinner'],
    ingredients: [
      { name: 'Ofada rice', quantity: 400, unit: 'g', normalizedName: 'ofada rice' },
      { name: 'Green bell peppers', quantity: 4, unit: 'pieces', normalizedName: 'green bell pepper' },
      { name: 'Green scotch bonnets', quantity: 2, unit: 'pieces', normalizedName: 'scotch bonnet' },
      { name: 'Assorted beef (brisket, shaki), cubed', quantity: 500, unit: 'g', normalizedName: 'beef' },
      { name: 'Palm oil', quantity: 150, unit: 'ml', normalizedName: 'palm oil' },
      { name: 'Ground locust beans (iru)', quantity: 2, unit: 'tbsp', normalizedName: 'locust beans' },
      { name: 'Onions', quantity: 2, unit: 'pieces', normalizedName: 'onion' },
      { name: 'Boiled eggs', quantity: 4, unit: 'pieces', normalizedName: 'egg', optional: true }
    ],
    steps: [
      'Season and boil the assorted beef until tender.',
      'Blend the green peppers, scotch bonnets, and one onion coarsely, then boil the blend until the water evaporates.',
      'Bleach the palm oil in a covered pot over medium heat for 8-10 minutes until it turns pale; cool slightly.',
      'Fry the sliced second onion and iru in the bleached oil, add the pepper blend, and fry for 15 minutes.',
      'Add the meats and a splash of stock and simmer for 15 minutes until the sauce darkens and the oil floats.',
      'Meanwhile wash the ofada rice thoroughly and boil until tender, about 30 minutes.',
      'Serve the sauce over the rice, with halved boiled eggs if using.'
    ],
    prepTimeMins: 25,
    cookTimeMins: 80,
    servings: 6,
    nutritionPerServing: { calories: 640, protein: 30, carbs: 68, fat: 27, fiber: 5, sugar: 5, sodium: 880 },
    dietTags: ['gluten_free', 'dairy_free', 'halal'],
    allergens: ['eggs'],
    estimatedCostPerServing: 1600,
    costCurrency: 'NGN',
    difficulty: 'hard',
    tags: ['classic', 'spicy', 'weekend_cooking']
  },
  {
    id: 'yam-and-egg-sauce',
    name: 'Boiled Yam & Egg Sauce',
    description:
      'Soft boiled yam slices with a quick scrambled-egg and tomato pepper sauce. A comforting Nigerian breakfast in under 30 minutes.',
    cuisine: 'Nigerian',
    imageUrl: img('yam-and-egg-sauce'),
    mealTypes: ['breakfast'],
    ingredients: [
      { name: 'Puna yam', quantity: 600, unit: 'g', normalizedName: 'yam' },
      { name: 'Eggs', quantity: 4, unit: 'pieces', normalizedName: 'egg' },
      { name: 'Tomatoes', quantity: 3, unit: 'pieces', normalizedName: 'tomato' },
      { name: 'Onion', quantity: 1, unit: 'piece', normalizedName: 'onion' },
      { name: 'Scotch bonnet pepper', quantity: 0.5, unit: 'piece', normalizedName: 'scotch bonnet' },
      { name: 'Vegetable oil', quantity: 3, unit: 'tbsp', normalizedName: 'vegetable oil' },
      { name: 'Salt', quantity: 1, unit: 'tsp', normalizedName: 'salt' }
    ],
    steps: [
      'Peel the yam, cut into thick slices, and boil in salted water until fork-tender, about 15 minutes.',
      'Saute the chopped onion in oil, then add the chopped tomatoes and scotch bonnet and fry for 8 minutes.',
      'Beat the eggs with a pinch of salt and pour into the sauce.',
      'Stir gently until the eggs are just set in soft curds.',
      'Serve the sauce over the drained yam slices.'
    ],
    prepTimeMins: 10,
    cookTimeMins: 20,
    servings: 3,
    nutritionPerServing: { calories: 420, protein: 14, carbs: 64, fat: 13, fiber: 6, sugar: 6, sodium: 520 },
    dietTags: ['vegetarian', 'pescatarian', 'gluten_free', 'dairy_free', 'halal'],
    allergens: ['eggs'],
    estimatedCostPerServing: 700,
    costCurrency: 'NGN',
    difficulty: 'easy',
    tags: ['quick', 'comfort_food', 'budget']
  },
  {
    id: 'okra-soup',
    name: 'Okra Soup with Shrimp',
    description:
      'Light, fresh Nigerian okro soup with shrimp and a gentle palm oil base. Naturally low-carb and quick to make.',
    cuisine: 'Nigerian',
    imageUrl: img('okra-soup'),
    mealTypes: ['lunch', 'dinner'],
    ingredients: [
      { name: 'Fresh okra, chopped', quantity: 400, unit: 'g', normalizedName: 'okra' },
      { name: 'Shrimp, peeled', quantity: 300, unit: 'g', normalizedName: 'shrimp' },
      { name: 'Palm oil', quantity: 50, unit: 'ml', normalizedName: 'palm oil' },
      { name: 'Onion', quantity: 1, unit: 'piece', normalizedName: 'onion' },
      { name: 'Scotch bonnet pepper', quantity: 1, unit: 'piece', normalizedName: 'scotch bonnet' },
      { name: 'Ground crayfish', quantity: 1, unit: 'tbsp', normalizedName: 'crayfish' },
      { name: 'Fish or vegetable stock', quantity: 500, unit: 'ml', normalizedName: 'stock' },
      { name: 'Spinach, shredded', quantity: 100, unit: 'g', normalizedName: 'spinach', optional: true }
    ],
    steps: [
      'Grate or finely chop the okra for maximum draw.',
      'Heat the palm oil and saute the chopped onion and scotch bonnet for 3 minutes.',
      'Add the stock and crayfish and bring to a simmer.',
      'Stir in the okra and cook uncovered for 5-7 minutes, keeping the green colour.',
      'Add the shrimp and spinach and cook 3 more minutes until the shrimp turn pink; season and serve.'
    ],
    prepTimeMins: 15,
    cookTimeMins: 20,
    servings: 4,
    nutritionPerServing: { calories: 290, protein: 22, carbs: 12, fat: 18, fiber: 6, sugar: 4, sodium: 700 },
    dietTags: ['gluten_free', 'dairy_free', 'low_carb', 'diabetic_friendly'],
    // 'fish': the stock is "Fish or vegetable stock" — as written the dish may
    // be made with fish stock, so a fish allergy must exclude it (audit finding)
    allergens: ['shellfish', 'fish'],
    estimatedCostPerServing: 1000,
    costCurrency: 'NGN',
    difficulty: 'easy',
    tags: ['quick', 'soup', 'low_calorie']
  },
  {
    id: 'nigerian-fried-rice',
    name: 'Nigerian Fried Rice',
    description:
      'Golden curried rice tossed with pan-fried chicken, sweetcorn, carrots, green beans, and peas — the celebration classic.',
    cuisine: 'Nigerian',
    imageUrl: img('nigerian-fried-rice'),
    mealTypes: ['lunch', 'dinner'],
    ingredients: [
      { name: 'Long grain parboiled rice', quantity: 400, unit: 'g', normalizedName: 'rice' },
      { name: 'Chicken breast, diced', quantity: 300, unit: 'g', normalizedName: 'chicken' },
      { name: 'Carrots, diced', quantity: 2, unit: 'pieces', normalizedName: 'carrot' },
      { name: 'Green beans, chopped', quantity: 100, unit: 'g', normalizedName: 'green beans' },
      { name: 'Sweetcorn', quantity: 100, unit: 'g', normalizedName: 'sweetcorn' },
      { name: 'Green peas', quantity: 100, unit: 'g', normalizedName: 'peas' },
      { name: 'Chicken stock', quantity: 600, unit: 'ml', normalizedName: 'chicken stock' },
      { name: 'Curry powder', quantity: 1.5, unit: 'tbsp', normalizedName: 'curry powder' },
      { name: 'Vegetable oil', quantity: 60, unit: 'ml', normalizedName: 'vegetable oil' },
      { name: 'Onion', quantity: 1, unit: 'piece', normalizedName: 'onion' }
    ],
    steps: [
      'Parboil the washed rice in the stock with half the curry powder until just underdone; drain.',
      'Brown the diced chicken in a little oil and set aside.',
      'Stir-fry the onion and all the vegetables in the remaining oil for 4 minutes with the rest of the curry powder.',
      'Add the rice and chicken and toss on high heat for 5 minutes until every grain is coated and golden.',
      'Season, cover for 3 minutes on low, and serve.'
    ],
    prepTimeMins: 20,
    cookTimeMins: 35,
    servings: 5,
    nutritionPerServing: { calories: 460, protein: 22, carbs: 62, fat: 14, fiber: 4, sugar: 6, sodium: 720 },
    dietTags: ['gluten_free', 'dairy_free', 'halal'],
    allergens: [],
    estimatedCostPerServing: 1000,
    costCurrency: 'NGN',
    difficulty: 'medium',
    tags: ['party', 'classic', 'family_meal']
  },
  {
    id: 'puff-puff',
    name: 'Puff Puff',
    description:
      'Pillowy deep-fried Nigerian dough balls, lightly sweet with a hint of nutmeg. The ultimate street snack.',
    cuisine: 'Nigerian',
    imageUrl: img('puff-puff'),
    mealTypes: ['snack'],
    ingredients: [
      { name: 'Plain flour', quantity: 250, unit: 'g', normalizedName: 'flour' },
      { name: 'Sugar', quantity: 60, unit: 'g', normalizedName: 'sugar' },
      { name: 'Instant yeast', quantity: 1.5, unit: 'tsp', normalizedName: 'yeast' },
      { name: 'Ground nutmeg', quantity: 0.5, unit: 'tsp', normalizedName: 'nutmeg' },
      { name: 'Warm water', quantity: 250, unit: 'ml', normalizedName: 'water' },
      { name: 'Salt', quantity: 0.5, unit: 'tsp', normalizedName: 'salt' },
      { name: 'Vegetable oil, for deep frying', quantity: 750, unit: 'ml', normalizedName: 'vegetable oil' }
    ],
    steps: [
      'Whisk the flour, sugar, yeast, nutmeg, and salt together.',
      'Stir in the warm water to make a thick, stretchy batter.',
      'Cover and rise in a warm spot for about 1 hour until doubled and bubbly.',
      'Heat the oil to 170°C and scoop in balls of batter with an oiled hand or spoon.',
      'Fry, turning, until deep golden brown all over, about 5 minutes; drain and dust with sugar if you like.'
    ],
    prepTimeMins: 70,
    cookTimeMins: 15,
    servings: 6,
    nutritionPerServing: { calories: 290, protein: 5, carbs: 48, fat: 9, fiber: 1, sugar: 14, sodium: 190 },
    dietTags: ['vegan', 'vegetarian', 'pescatarian', 'dairy_free', 'halal', 'kosher'],
    allergens: ['gluten'],
    estimatedCostPerServing: 200,
    costCurrency: 'NGN',
    difficulty: 'medium',
    tags: ['street_food', 'sweet', 'budget', 'fried']
  },
  {
    id: 'ogi-pap',
    name: 'Ogi (Fermented Corn Pap)',
    description:
      'Smooth, gently sour fermented corn porridge. Light, easy on the stomach, and ready in minutes.',
    cuisine: 'Nigerian',
    imageUrl: img('ogi-pap'),
    mealTypes: ['breakfast'],
    ingredients: [
      { name: 'Ogi paste (fermented corn starch)', quantity: 150, unit: 'g', normalizedName: 'ogi' },
      { name: 'Cold water', quantity: 100, unit: 'ml', normalizedName: 'water' },
      { name: 'Boiling water', quantity: 400, unit: 'ml', normalizedName: 'water' },
      { name: 'Sugar or honey', quantity: 1, unit: 'tbsp', normalizedName: 'sugar', optional: true }
    ],
    steps: [
      'Mix the ogi paste with the cold water into a smooth slurry.',
      'Pour the boiling water over it in a steady stream, stirring constantly, until it thickens and turns translucent.',
      'Simmer for 2 minutes if a thicker pap is preferred.',
      'Sweeten to taste and serve hot, ideally with akara or moi moi.'
    ],
    prepTimeMins: 5,
    cookTimeMins: 5,
    servings: 2,
    nutritionPerServing: { calories: 180, protein: 4, carbs: 38, fat: 2, fiber: 2, sugar: 6, sodium: 10 },
    dietTags: ['vegan', 'vegetarian', 'pescatarian', 'dairy_free', 'gluten_free', 'halal', 'kosher'],
    allergens: [],
    estimatedCostPerServing: 250,
    costCurrency: 'NGN',
    difficulty: 'easy',
    tags: ['quick', 'budget', 'light', 'traditional']
  },
  {
    id: 'asaro-yam-porridge',
    name: 'Asaro (Yam Porridge)',
    description:
      'Creamy Yoruba yam pottage cooked down in a palm oil pepper sauce until the yam melts into the base.',
    cuisine: 'Nigerian',
    imageUrl: img('asaro-yam-porridge'),
    mealTypes: ['lunch', 'dinner'],
    ingredients: [
      { name: 'Puna yam', quantity: 800, unit: 'g', normalizedName: 'yam' },
      { name: 'Palm oil', quantity: 60, unit: 'ml', normalizedName: 'palm oil' },
      { name: 'Red bell pepper', quantity: 1, unit: 'piece', normalizedName: 'bell pepper' },
      { name: 'Tomatoes', quantity: 2, unit: 'pieces', normalizedName: 'tomato' },
      { name: 'Scotch bonnet pepper', quantity: 1, unit: 'piece', normalizedName: 'scotch bonnet' },
      { name: 'Onion', quantity: 1, unit: 'piece', normalizedName: 'onion' },
      { name: 'Vegetable stock', quantity: 750, unit: 'ml', normalizedName: 'vegetable stock' },
      { name: 'Fresh spinach', quantity: 100, unit: 'g', normalizedName: 'spinach', optional: true }
    ],
    steps: [
      'Peel and cube the yam.',
      'Blend the pepper, tomatoes, scotch bonnet, and onion.',
      'Combine the yam, pepper blend, palm oil, and stock in a pot and boil until the yam is very soft, about 25 minutes.',
      'Mash about a third of the yam against the pot to thicken the porridge.',
      'Fold in the spinach, simmer 2 minutes, season, and serve.'
    ],
    prepTimeMins: 15,
    cookTimeMins: 35,
    servings: 4,
    nutritionPerServing: { calories: 390, protein: 6, carbs: 70, fat: 10, fiber: 7, sugar: 8, sodium: 480 },
    dietTags: ['vegan', 'vegetarian', 'pescatarian', 'dairy_free', 'gluten_free', 'halal', 'kosher'],
    allergens: [],
    estimatedCostPerServing: 700,
    costCurrency: 'NGN',
    difficulty: 'easy',
    tags: ['one_pot', 'comfort_food', 'budget']
  },
  {
    id: 'grilled-tilapia',
    name: 'Grilled Tilapia with Pepper Sauce',
    description:
      'Whole tilapia marinated in ginger and garlic, grilled until crisp-skinned, and finished with a fiery ata dindin pepper sauce.',
    cuisine: 'Nigerian',
    imageUrl: img('grilled-tilapia'),
    mealTypes: ['dinner'],
    ingredients: [
      { name: 'Whole tilapia, cleaned', quantity: 2, unit: 'pieces', normalizedName: 'tilapia' },
      { name: 'Fresh ginger', quantity: 20, unit: 'g', normalizedName: 'ginger' },
      { name: 'Garlic cloves', quantity: 4, unit: 'pieces', normalizedName: 'garlic' },
      { name: 'Red bell peppers', quantity: 2, unit: 'pieces', normalizedName: 'bell pepper' },
      { name: 'Scotch bonnet pepper', quantity: 1, unit: 'piece', normalizedName: 'scotch bonnet' },
      { name: 'Onion', quantity: 1, unit: 'piece', normalizedName: 'onion' },
      { name: 'Vegetable oil', quantity: 50, unit: 'ml', normalizedName: 'vegetable oil' },
      { name: 'Lime', quantity: 1, unit: 'piece', normalizedName: 'lime' }
    ],
    steps: [
      'Score the fish, rub with lime, and marinate with blended ginger, garlic, and salt for 30 minutes.',
      'Grill over medium-hot coals or under a broiler for 8-10 minutes per side until the skin crisps.',
      'Meanwhile blend the peppers and onion coarsely and fry in the oil until reduced and jammy.',
      'Spoon the pepper sauce over the grilled fish and serve with extra lime.'
    ],
    prepTimeMins: 40,
    cookTimeMins: 25,
    servings: 4,
    nutritionPerServing: { calories: 350, protein: 42, carbs: 8, fat: 16, fiber: 2, sugar: 4, sodium: 560 },
    dietTags: ['pescatarian', 'gluten_free', 'dairy_free', 'low_carb', 'keto', 'diabetic_friendly', 'halal', 'kosher'],
    allergens: ['fish'],
    estimatedCostPerServing: 2000,
    costCurrency: 'NGN',
    difficulty: 'medium',
    tags: ['grilled', 'high_protein', 'spicy']
  },
  {
    id: 'beef-stew-rice',
    name: 'Nigerian Beef Stew with White Rice',
    description:
      'The everyday Nigerian red stew — beef simmered in a fried tomato-pepper base — over fluffy white rice.',
    cuisine: 'Nigerian',
    imageUrl: img('beef-stew-rice'),
    mealTypes: ['lunch', 'dinner'],
    ingredients: [
      { name: 'Beef, cubed', quantity: 500, unit: 'g', normalizedName: 'beef' },
      { name: 'Long grain rice', quantity: 350, unit: 'g', normalizedName: 'rice' },
      { name: 'Plum tomatoes', quantity: 5, unit: 'pieces', normalizedName: 'tomato' },
      { name: 'Red bell peppers', quantity: 2, unit: 'pieces', normalizedName: 'bell pepper' },
      { name: 'Scotch bonnet pepper', quantity: 1, unit: 'piece', normalizedName: 'scotch bonnet' },
      { name: 'Onions', quantity: 2, unit: 'pieces', normalizedName: 'onion' },
      { name: 'Tomato paste', quantity: 70, unit: 'g', normalizedName: 'tomato paste' },
      { name: 'Vegetable oil', quantity: 100, unit: 'ml', normalizedName: 'vegetable oil' },
      { name: 'Curry powder', quantity: 1, unit: 'tsp', normalizedName: 'curry powder' },
      { name: 'Dried thyme', quantity: 1, unit: 'tsp', normalizedName: 'thyme' }
    ],
    steps: [
      'Season and boil the beef until tender; reserve the stock and brown the beef in a little oil.',
      'Blend the tomatoes, peppers, and one onion, then boil the blend down until thick.',
      'Fry the sliced second onion in oil, add the tomato paste, then the boiled blend, curry, and thyme.',
      'Fry the stew on medium heat, stirring, for 20 minutes until the oil rises.',
      'Add the beef and stock and simmer 10 minutes; season to taste.',
      'Cook the rice in salted water until fluffy and serve under a generous ladle of stew.'
    ],
    prepTimeMins: 20,
    cookTimeMins: 70,
    servings: 5,
    nutritionPerServing: { calories: 580, protein: 32, carbs: 60, fat: 22, fiber: 4, sugar: 8, sodium: 760 },
    dietTags: ['gluten_free', 'dairy_free', 'halal'],
    allergens: [],
    estimatedCostPerServing: 1300,
    costCurrency: 'NGN',
    difficulty: 'medium',
    tags: ['classic', 'family_meal', 'comfort_food']
  },
  {
    id: 'ewa-agoyin',
    name: 'Ewa Agoyin',
    description:
      'Lagos street-food legend: beans mashed until creamy, topped with a deeply caramelised dried-pepper and palm oil sauce.',
    cuisine: 'Nigerian',
    imageUrl: img('ewa-agoyin'),
    mealTypes: ['lunch', 'dinner'],
    ingredients: [
      { name: 'Black-eyed or honey beans', quantity: 400, unit: 'g', normalizedName: 'beans' },
      { name: 'Dried bell peppers (tatashe), soaked', quantity: 4, unit: 'pieces', normalizedName: 'dried pepper' },
      { name: 'Dried chilli peppers', quantity: 2, unit: 'pieces', normalizedName: 'dried chilli' },
      { name: 'Palm oil', quantity: 120, unit: 'ml', normalizedName: 'palm oil' },
      { name: 'Onions', quantity: 2, unit: 'pieces', normalizedName: 'onion' },
      { name: 'Salt', quantity: 1, unit: 'tsp', normalizedName: 'salt' }
    ],
    steps: [
      'Boil the beans until they fall apart, about 90 minutes, then mash roughly with a little of the cooking water.',
      'Blend the soaked dried peppers and chillies coarsely.',
      'Heat the palm oil until nearly smoking and fry the sliced onions slowly until very dark (not burnt), about 15 minutes.',
      'Add the pepper blend and fry on low heat for 20 minutes until the sauce is nearly black and the oil separates.',
      'Season the sauce and serve spooned generously over the mashed beans.'
    ],
    prepTimeMins: 15,
    cookTimeMins: 110,
    servings: 4,
    nutritionPerServing: { calories: 450, protein: 20, carbs: 64, fat: 14, fiber: 15, sugar: 5, sodium: 520 },
    dietTags: ['vegan', 'vegetarian', 'pescatarian', 'dairy_free', 'gluten_free', 'halal', 'kosher'],
    allergens: [],
    estimatedCostPerServing: 500,
    costCurrency: 'NGN',
    difficulty: 'medium',
    tags: ['street_food', 'budget', 'high_fiber']
  },
  {
    id: 'kelewele',
    name: 'Kelewele (Spiced Fried Plantain)',
    description:
      'Ghanaian street snack of ripe plantain cubes tossed in ginger, cayenne, and nutmeg, then fried until caramelised.',
    cuisine: 'Ghanaian',
    imageUrl: img('kelewele'),
    mealTypes: ['snack'],
    ingredients: [
      { name: 'Ripe plantains', quantity: 3, unit: 'pieces', normalizedName: 'plantain' },
      { name: 'Fresh ginger, grated', quantity: 15, unit: 'g', normalizedName: 'ginger' },
      { name: 'Cayenne pepper', quantity: 1, unit: 'tsp', normalizedName: 'cayenne' },
      { name: 'Ground nutmeg', quantity: 0.5, unit: 'tsp', normalizedName: 'nutmeg' },
      { name: 'Onion, grated', quantity: 0.5, unit: 'piece', normalizedName: 'onion' },
      { name: 'Salt', quantity: 0.5, unit: 'tsp', normalizedName: 'salt' },
      { name: 'Vegetable oil, for frying', quantity: 300, unit: 'ml', normalizedName: 'vegetable oil' }
    ],
    steps: [
      'Peel the plantains and cut into bite-size cubes.',
      'Toss with the grated ginger, onion, cayenne, nutmeg, and salt; rest 10 minutes.',
      'Heat the oil to 180°C.',
      'Fry the plantain in batches until deep golden and caramelised at the edges, about 4 minutes.',
      'Drain on paper and serve hot, traditionally with roasted peanuts on the side.'
    ],
    prepTimeMins: 15,
    cookTimeMins: 10,
    servings: 4,
    nutritionPerServing: { calories: 260, protein: 2, carbs: 42, fat: 11, fiber: 3, sugar: 20, sodium: 210 },
    dietTags: ['vegan', 'vegetarian', 'pescatarian', 'dairy_free', 'gluten_free', 'halal', 'kosher'],
    allergens: [],
    estimatedCostPerServing: 350,
    costCurrency: 'NGN',
    difficulty: 'easy',
    tags: ['street_food', 'sweet', 'spicy', 'budget']
  },
  {
    id: 'waakye',
    name: 'Waakye (Rice & Beans)',
    description:
      'Ghana’s beloved rice and black-eyed beans cooked together with dried sorghum leaves for the signature reddish hue.',
    cuisine: 'Ghanaian',
    imageUrl: img('waakye'),
    mealTypes: ['lunch', 'dinner'],
    ingredients: [
      { name: 'Long grain rice', quantity: 300, unit: 'g', normalizedName: 'rice' },
      { name: 'Black-eyed beans', quantity: 200, unit: 'g', normalizedName: 'black-eyed beans' },
      { name: 'Dried sorghum leaves (waakye leaves)', quantity: 4, unit: 'pieces', normalizedName: 'sorghum leaves' },
      { name: 'Baking soda', quantity: 0.25, unit: 'tsp', normalizedName: 'baking soda', optional: true },
      { name: 'Salt', quantity: 1, unit: 'tsp', normalizedName: 'salt' },
      { name: 'Water', quantity: 1.2, unit: 'l', normalizedName: 'water' }
    ],
    steps: [
      'Boil the beans with the sorghum leaves and baking soda for 40 minutes until nearly soft.',
      'Remove the leaves once the water is deep burgundy.',
      'Add the washed rice and salt, topping up water to just cover.',
      'Cover and cook on low for 20 minutes until the rice and beans are tender and the colour is even.',
      'Fluff and serve with shito, gari, or a protein of choice.'
    ],
    prepTimeMins: 10,
    cookTimeMins: 65,
    servings: 5,
    nutritionPerServing: { calories: 430, protein: 16, carbs: 74, fat: 8, fiber: 12, sugar: 4, sodium: 380 },
    dietTags: ['vegan', 'vegetarian', 'pescatarian', 'dairy_free', 'gluten_free', 'halal', 'kosher'],
    allergens: [],
    estimatedCostPerServing: 450,
    costCurrency: 'NGN',
    difficulty: 'easy',
    tags: ['budget', 'high_fiber', 'one_pot', 'street_food']
  },

  // ==========================================================
  // International (20)
  // ==========================================================
  {
    id: 'spaghetti-bolognese',
    name: 'Spaghetti Bolognese',
    description:
      'Slow-simmered beef and tomato ragù over spaghetti, finished with parmesan. A weeknight-friendly take on the Italian classic.',
    cuisine: 'Italian',
    imageUrl: img('spaghetti-bolognese'),
    mealTypes: ['dinner'],
    ingredients: [
      { name: 'Spaghetti', quantity: 400, unit: 'g', normalizedName: 'spaghetti' },
      { name: 'Minced beef', quantity: 500, unit: 'g', normalizedName: 'minced beef' },
      { name: 'Canned chopped tomatoes', quantity: 800, unit: 'g', normalizedName: 'canned tomatoes' },
      { name: 'Onion', quantity: 1, unit: 'piece', normalizedName: 'onion' },
      { name: 'Carrot', quantity: 1, unit: 'piece', normalizedName: 'carrot' },
      { name: 'Celery stalk', quantity: 1, unit: 'piece', normalizedName: 'celery' },
      { name: 'Garlic cloves', quantity: 3, unit: 'pieces', normalizedName: 'garlic' },
      { name: 'Tomato paste', quantity: 2, unit: 'tbsp', normalizedName: 'tomato paste' },
      { name: 'Olive oil', quantity: 2, unit: 'tbsp', normalizedName: 'olive oil' },
      { name: 'Parmesan, grated', quantity: 40, unit: 'g', normalizedName: 'parmesan' },
      { name: 'Dried oregano', quantity: 1, unit: 'tsp', normalizedName: 'oregano' }
    ],
    steps: [
      'Soften the finely chopped onion, carrot, and celery in olive oil for 8 minutes.',
      'Add the garlic and minced beef and brown well, breaking it up.',
      'Stir in the tomato paste, canned tomatoes, and oregano and simmer gently for 30 minutes.',
      'Cook the spaghetti in salted boiling water until al dente; reserve a cup of pasta water.',
      'Toss the pasta with the ragù, loosening with pasta water as needed.',
      'Serve topped with grated parmesan.'
    ],
    prepTimeMins: 15,
    cookTimeMins: 45,
    servings: 4,
    nutritionPerServing: { calories: 620, protein: 32, carbs: 68, fat: 24, fiber: 6, sugar: 10, sodium: 720 },
    dietTags: ['halal'],
    allergens: ['gluten', 'dairy'],
    estimatedCostPerServing: 1400,
    costCurrency: 'NGN',
    difficulty: 'medium',
    tags: ['family_meal', 'comfort_food', 'classic']
  },
  {
    id: 'margherita-pizza',
    name: 'Margherita Pizza',
    description:
      'Homemade thin-crust pizza with a slow-risen dough, crushed tomato sauce, fresh mozzarella, and basil.',
    cuisine: 'Italian',
    imageUrl: img('margherita-pizza'),
    mealTypes: ['dinner'],
    ingredients: [
      { name: 'Strong bread flour', quantity: 500, unit: 'g', normalizedName: 'flour' },
      { name: 'Instant yeast', quantity: 7, unit: 'g', normalizedName: 'yeast' },
      { name: 'Warm water', quantity: 325, unit: 'ml', normalizedName: 'water' },
      { name: 'Canned crushed tomatoes', quantity: 300, unit: 'g', normalizedName: 'canned tomatoes' },
      { name: 'Fresh mozzarella', quantity: 250, unit: 'g', normalizedName: 'mozzarella' },
      { name: 'Fresh basil leaves', quantity: 15, unit: 'g', normalizedName: 'basil' },
      { name: 'Olive oil', quantity: 2, unit: 'tbsp', normalizedName: 'olive oil' },
      { name: 'Salt', quantity: 2, unit: 'tsp', normalizedName: 'salt' }
    ],
    steps: [
      'Mix the flour, yeast, salt, and water into a shaggy dough and knead for 10 minutes until smooth.',
      'Rise covered for 1.5-2 hours until doubled, then divide into two balls and rest 20 minutes.',
      'Heat the oven to its maximum with a pizza stone or upturned tray inside.',
      'Stretch each ball thin, top with crushed tomatoes, torn mozzarella, and a drizzle of oil.',
      'Bake for 8-10 minutes until blistered; finish with fresh basil.'
    ],
    prepTimeMins: 140,
    cookTimeMins: 20,
    servings: 4,
    nutritionPerServing: { calories: 580, protein: 22, carbs: 70, fat: 24, fiber: 4, sugar: 6, sodium: 980 },
    dietTags: ['vegetarian', 'pescatarian', 'halal'],
    allergens: ['gluten', 'dairy'],
    estimatedCostPerServing: 1500,
    costCurrency: 'NGN',
    difficulty: 'hard',
    tags: ['weekend_cooking', 'baking', 'crowd_pleaser']
  },
  {
    id: 'mushroom-risotto',
    name: 'Mushroom Risotto',
    description:
      'Creamy arborio rice cooked slowly with mushrooms, stock, butter, and parmesan. Rich, silky, and naturally gluten-free.',
    cuisine: 'Italian',
    imageUrl: img('mushroom-risotto'),
    mealTypes: ['dinner'],
    ingredients: [
      { name: 'Arborio rice', quantity: 300, unit: 'g', normalizedName: 'arborio rice' },
      { name: 'Mixed mushrooms, sliced', quantity: 400, unit: 'g', normalizedName: 'mushroom' },
      { name: 'Vegetable stock, hot', quantity: 1.2, unit: 'l', normalizedName: 'vegetable stock' },
      { name: 'Onion, finely chopped', quantity: 1, unit: 'piece', normalizedName: 'onion' },
      { name: 'Garlic cloves', quantity: 2, unit: 'pieces', normalizedName: 'garlic' },
      { name: 'Butter', quantity: 50, unit: 'g', normalizedName: 'butter' },
      { name: 'Parmesan, grated', quantity: 60, unit: 'g', normalizedName: 'parmesan' },
      { name: 'Olive oil', quantity: 2, unit: 'tbsp', normalizedName: 'olive oil' }
    ],
    steps: [
      'Fry the mushrooms in olive oil until golden; set aside.',
      'Soften the onion and garlic in half the butter, then toast the rice for 2 minutes.',
      'Add the hot stock a ladle at a time, stirring, letting each addition absorb before the next, about 18 minutes.',
      'Fold in the mushrooms for the final 5 minutes.',
      'Off the heat, beat in the remaining butter and parmesan; rest 2 minutes and serve.'
    ],
    prepTimeMins: 15,
    cookTimeMins: 35,
    servings: 4,
    nutritionPerServing: { calories: 520, protein: 14, carbs: 68, fat: 20, fiber: 3, sugar: 4, sodium: 840 },
    dietTags: ['vegetarian', 'pescatarian', 'gluten_free', 'halal'],
    allergens: ['dairy'],
    estimatedCostPerServing: 1400,
    costCurrency: 'NGN',
    difficulty: 'hard',
    tags: ['comfort_food', 'date_night']
  },
  {
    id: 'chicken-tikka-masala',
    name: 'Chicken Tikka Masala with Rice',
    description:
      'Yogurt-marinated chicken charred then simmered in a spiced tomato-cream sauce, served over basmati rice.',
    cuisine: 'Indian',
    imageUrl: img('chicken-tikka-masala'),
    mealTypes: ['dinner'],
    ingredients: [
      { name: 'Chicken thighs, cubed', quantity: 600, unit: 'g', normalizedName: 'chicken' },
      { name: 'Plain yogurt', quantity: 150, unit: 'g', normalizedName: 'yogurt' },
      { name: 'Basmati rice', quantity: 300, unit: 'g', normalizedName: 'basmati rice' },
      { name: 'Canned chopped tomatoes', quantity: 400, unit: 'g', normalizedName: 'canned tomatoes' },
      { name: 'Double cream', quantity: 100, unit: 'ml', normalizedName: 'cream' },
      { name: 'Onion', quantity: 1, unit: 'piece', normalizedName: 'onion' },
      { name: 'Garlic cloves', quantity: 4, unit: 'pieces', normalizedName: 'garlic' },
      { name: 'Fresh ginger', quantity: 20, unit: 'g', normalizedName: 'ginger' },
      { name: 'Garam masala', quantity: 2, unit: 'tbsp', normalizedName: 'garam masala' },
      { name: 'Ground turmeric', quantity: 1, unit: 'tsp', normalizedName: 'turmeric' },
      { name: 'Vegetable oil', quantity: 3, unit: 'tbsp', normalizedName: 'vegetable oil' }
    ],
    steps: [
      'Marinate the chicken in yogurt, half the garam masala, turmeric, and half the ginger-garlic for at least 30 minutes.',
      'Char the chicken under a hot broiler or in a dry pan; set aside.',
      'Fry the chopped onion in oil, add the remaining ginger-garlic and spices, then the tomatoes; simmer 15 minutes.',
      'Blend the sauce smooth, return to the pan, and stir in the cream.',
      'Add the chicken and simmer 10 minutes.',
      'Cook the basmati rice and serve the curry over it.'
    ],
    prepTimeMins: 45,
    cookTimeMins: 40,
    servings: 4,
    nutritionPerServing: { calories: 640, protein: 38, carbs: 58, fat: 26, fiber: 4, sugar: 9, sodium: 690 },
    dietTags: ['gluten_free', 'halal'],
    allergens: ['dairy'],
    estimatedCostPerServing: 1500,
    costCurrency: 'NGN',
    difficulty: 'medium',
    tags: ['curry', 'comfort_food', 'crowd_pleaser']
  },
  {
    id: 'chana-masala',
    name: 'Chana Masala',
    description:
      'Chickpeas simmered in a punchy tomato, onion, and spice gravy. Vegan, cheap, high-fibre, and better the next day.',
    cuisine: 'Indian',
    imageUrl: img('chana-masala'),
    mealTypes: ['lunch', 'dinner'],
    ingredients: [
      { name: 'Canned chickpeas, drained', quantity: 480, unit: 'g', normalizedName: 'chickpeas' },
      { name: 'Canned chopped tomatoes', quantity: 400, unit: 'g', normalizedName: 'canned tomatoes' },
      { name: 'Onions, finely chopped', quantity: 2, unit: 'pieces', normalizedName: 'onion' },
      { name: 'Garlic cloves', quantity: 4, unit: 'pieces', normalizedName: 'garlic' },
      { name: 'Fresh ginger', quantity: 20, unit: 'g', normalizedName: 'ginger' },
      { name: 'Ground cumin', quantity: 1.5, unit: 'tsp', normalizedName: 'cumin' },
      { name: 'Ground coriander', quantity: 1.5, unit: 'tsp', normalizedName: 'coriander' },
      { name: 'Garam masala', quantity: 1, unit: 'tsp', normalizedName: 'garam masala' },
      { name: 'Vegetable oil', quantity: 2, unit: 'tbsp', normalizedName: 'vegetable oil' },
      { name: 'Fresh coriander leaves', quantity: 10, unit: 'g', normalizedName: 'coriander leaves', optional: true }
    ],
    steps: [
      'Fry the onions in oil until deeply golden, about 10 minutes.',
      'Add the crushed garlic and ginger and cook 2 minutes, then the ground spices for 30 seconds.',
      'Pour in the tomatoes and simmer until thick, about 10 minutes.',
      'Add the chickpeas with a splash of water and simmer 15 minutes, crushing a few against the pan.',
      'Finish with garam masala and fresh coriander.'
    ],
    prepTimeMins: 10,
    cookTimeMins: 35,
    servings: 4,
    nutritionPerServing: { calories: 380, protein: 14, carbs: 58, fat: 10, fiber: 13, sugar: 9, sodium: 560 },
    dietTags: ['vegan', 'vegetarian', 'pescatarian', 'dairy_free', 'gluten_free', 'diabetic_friendly', 'halal', 'kosher'],
    allergens: [],
    estimatedCostPerServing: 500,
    costCurrency: 'NGN',
    difficulty: 'easy',
    tags: ['budget', 'high_fiber', 'meal_prep', 'curry']
  },
  {
    id: 'vegetable-biryani',
    name: 'Vegetable Biryani',
    description:
      'Fragrant layered basmati rice with spiced vegetables, saffron, fried onions, and whole spices, steamed dum-style.',
    cuisine: 'Indian',
    imageUrl: img('vegetable-biryani'),
    mealTypes: ['lunch', 'dinner'],
    ingredients: [
      { name: 'Basmati rice', quantity: 400, unit: 'g', normalizedName: 'basmati rice' },
      { name: 'Mixed vegetables (carrot, beans, cauliflower, peas)', quantity: 500, unit: 'g', normalizedName: 'mixed vegetables' },
      { name: 'Onions, thinly sliced', quantity: 3, unit: 'pieces', normalizedName: 'onion' },
      { name: 'Tomatoes', quantity: 2, unit: 'pieces', normalizedName: 'tomato' },
      { name: 'Garlic cloves', quantity: 5, unit: 'pieces', normalizedName: 'garlic' },
      { name: 'Fresh ginger', quantity: 25, unit: 'g', normalizedName: 'ginger' },
      { name: 'Biryani masala', quantity: 2, unit: 'tbsp', normalizedName: 'biryani masala' },
      { name: 'Whole spices (bay, cardamom, cinnamon, cloves)', quantity: 1, unit: 'tbsp', normalizedName: 'whole spices' },
      { name: 'Saffron soaked in warm water', quantity: 1, unit: 'pinch', normalizedName: 'saffron', optional: true },
      { name: 'Vegetable oil', quantity: 80, unit: 'ml', normalizedName: 'vegetable oil' },
      { name: 'Fresh mint and coriander', quantity: 20, unit: 'g', normalizedName: 'mint' }
    ],
    steps: [
      'Fry two of the sliced onions in oil until crisp and golden; drain and reserve.',
      'Parboil the soaked basmati with the whole spices until 70% cooked; drain.',
      'Fry the remaining onion, ginger-garlic, and tomatoes, add the biryani masala and vegetables, and cook 10 minutes.',
      'Layer the vegetables and rice in a heavy pot, scattering fried onions, herbs, and saffron water between layers.',
      'Seal with a tight lid and steam on the lowest heat for 20 minutes.',
      'Rest 10 minutes, then fluff gently from the bottom to serve.'
    ],
    prepTimeMins: 40,
    cookTimeMins: 50,
    servings: 6,
    nutritionPerServing: { calories: 520, protein: 10, carbs: 86, fat: 14, fiber: 7, sugar: 8, sodium: 620 },
    dietTags: ['vegan', 'vegetarian', 'pescatarian', 'dairy_free', 'gluten_free', 'halal', 'kosher'],
    allergens: [],
    estimatedCostPerServing: 900,
    costCurrency: 'NGN',
    difficulty: 'hard',
    tags: ['weekend_cooking', 'crowd_pleaser', 'one_pot']
  },
  {
    id: 'dal-tadka',
    name: 'Dal Tadka (Red Lentil Dal)',
    description:
      'Soft-simmered red lentils finished with a sizzling tadka of cumin, garlic, and chilli in hot oil. Comfort in a bowl for pennies.',
    cuisine: 'Indian',
    imageUrl: img('dal-tadka'),
    mealTypes: ['lunch', 'dinner'],
    ingredients: [
      { name: 'Red lentils', quantity: 300, unit: 'g', normalizedName: 'red lentils' },
      { name: 'Ground turmeric', quantity: 1, unit: 'tsp', normalizedName: 'turmeric' },
      { name: 'Tomato, chopped', quantity: 1, unit: 'piece', normalizedName: 'tomato' },
      { name: 'Onion, chopped', quantity: 1, unit: 'piece', normalizedName: 'onion' },
      { name: 'Garlic cloves, sliced', quantity: 4, unit: 'pieces', normalizedName: 'garlic' },
      { name: 'Cumin seeds', quantity: 1, unit: 'tsp', normalizedName: 'cumin' },
      { name: 'Dried red chillies', quantity: 2, unit: 'pieces', normalizedName: 'dried chilli' },
      { name: 'Vegetable oil', quantity: 3, unit: 'tbsp', normalizedName: 'vegetable oil' },
      { name: 'Water', quantity: 900, unit: 'ml', normalizedName: 'water' }
    ],
    steps: [
      'Rinse the lentils and simmer with the turmeric, onion, and tomato until completely soft, about 25 minutes.',
      'Whisk the dal to a creamy consistency and season with salt.',
      'Heat the oil in a small pan and sizzle the cumin seeds, garlic, and dried chillies until the garlic is golden.',
      'Pour the sizzling tadka over the dal and cover immediately for 2 minutes to trap the aroma.',
      'Stir once and serve with rice or flatbread.'
    ],
    prepTimeMins: 10,
    cookTimeMins: 30,
    servings: 4,
    nutritionPerServing: { calories: 320, protein: 16, carbs: 46, fat: 8, fiber: 11, sugar: 4, sodium: 420 },
    dietTags: ['vegan', 'vegetarian', 'pescatarian', 'dairy_free', 'gluten_free', 'diabetic_friendly', 'halal', 'kosher'],
    allergens: [],
    estimatedCostPerServing: 400,
    costCurrency: 'NGN',
    difficulty: 'easy',
    tags: ['budget', 'high_fiber', 'meal_prep', 'comfort_food']
  },
  {
    id: 'greek-salad',
    name: 'Greek Salad',
    description:
      'Chunky tomatoes, cucumber, olives, red onion, and feta with oregano and olive oil. No lettuce, no cooking, all crunch.',
    cuisine: 'Mediterranean',
    imageUrl: img('greek-salad'),
    mealTypes: ['lunch'],
    ingredients: [
      { name: 'Ripe tomatoes', quantity: 4, unit: 'pieces', normalizedName: 'tomato' },
      { name: 'Cucumber', quantity: 1, unit: 'piece', normalizedName: 'cucumber' },
      { name: 'Red onion', quantity: 0.5, unit: 'piece', normalizedName: 'onion' },
      { name: 'Kalamata olives', quantity: 80, unit: 'g', normalizedName: 'olives' },
      { name: 'Feta cheese', quantity: 150, unit: 'g', normalizedName: 'feta' },
      { name: 'Extra virgin olive oil', quantity: 4, unit: 'tbsp', normalizedName: 'olive oil' },
      { name: 'Dried oregano', quantity: 1, unit: 'tsp', normalizedName: 'oregano' },
      { name: 'Red wine vinegar', quantity: 1, unit: 'tbsp', normalizedName: 'vinegar' }
    ],
    steps: [
      'Cut the tomatoes into chunky wedges and the cucumber into thick half-moons.',
      'Slice the red onion thinly and combine everything in a wide bowl with the olives.',
      'Dress with olive oil, vinegar, oregano, and a pinch of salt.',
      'Lay thick slabs of feta on top, dust with more oregano, and serve immediately.'
    ],
    prepTimeMins: 15,
    cookTimeMins: 0,
    servings: 2,
    nutritionPerServing: { calories: 320, protein: 10, carbs: 14, fat: 26, fiber: 4, sugar: 8, sodium: 890 },
    dietTags: ['vegetarian', 'pescatarian', 'gluten_free', 'low_carb', 'keto', 'diabetic_friendly', 'halal'],
    allergens: ['dairy'],
    estimatedCostPerServing: 900,
    costCurrency: 'NGN',
    difficulty: 'easy',
    tags: ['no_cook', 'quick', 'fresh', 'low_calorie']
  },
  {
    id: 'hummus-veggie-wrap',
    name: 'Hummus & Roasted Veggie Wrap',
    description:
      'Warm flatbread wrapped around creamy hummus, roasted peppers and courgette, and crunchy leaves. Portable plant-based lunch.',
    cuisine: 'Mediterranean',
    imageUrl: img('hummus-veggie-wrap'),
    mealTypes: ['lunch', 'snack'],
    ingredients: [
      { name: 'Large wheat tortilla wraps', quantity: 2, unit: 'pieces', normalizedName: 'tortilla' },
      { name: 'Hummus (contains tahini)', quantity: 120, unit: 'g', normalizedName: 'hummus' },
      { name: 'Red bell pepper', quantity: 1, unit: 'piece', normalizedName: 'bell pepper' },
      { name: 'Courgette (zucchini)', quantity: 1, unit: 'piece', normalizedName: 'courgette' },
      { name: 'Mixed salad leaves', quantity: 50, unit: 'g', normalizedName: 'salad leaves' },
      { name: 'Olive oil', quantity: 1, unit: 'tbsp', normalizedName: 'olive oil' },
      { name: 'Smoked paprika', quantity: 0.5, unit: 'tsp', normalizedName: 'paprika' }
    ],
    steps: [
      'Slice the pepper and courgette, toss with oil and paprika, and roast at 210°C for 18 minutes.',
      'Warm the wraps briefly in a dry pan.',
      'Spread each wrap generously with hummus.',
      'Pile on the roasted vegetables and salad leaves.',
      'Fold in the sides, roll tightly, and halve on the diagonal.'
    ],
    prepTimeMins: 10,
    cookTimeMins: 18,
    servings: 2,
    nutritionPerServing: { calories: 420, protein: 13, carbs: 56, fat: 16, fiber: 9, sugar: 8, sodium: 640 },
    dietTags: ['vegan', 'vegetarian', 'pescatarian', 'dairy_free', 'halal', 'kosher'],
    allergens: ['gluten', 'sesame'],
    estimatedCostPerServing: 700,
    costCurrency: 'NGN',
    difficulty: 'easy',
    tags: ['quick', 'portable', 'meal_prep']
  },
  {
    id: 'chicken-souvlaki',
    name: 'Chicken Souvlaki with Tzatziki',
    description:
      'Lemon-and-oregano marinated chicken skewers grilled and served with cool garlicky tzatziki and a tomato-cucumber salad.',
    cuisine: 'Mediterranean',
    imageUrl: img('chicken-souvlaki'),
    mealTypes: ['dinner'],
    ingredients: [
      { name: 'Chicken breast, cubed', quantity: 600, unit: 'g', normalizedName: 'chicken' },
      { name: 'Lemon', quantity: 1, unit: 'piece', normalizedName: 'lemon' },
      { name: 'Dried oregano', quantity: 2, unit: 'tsp', normalizedName: 'oregano' },
      { name: 'Olive oil', quantity: 3, unit: 'tbsp', normalizedName: 'olive oil' },
      { name: 'Garlic cloves', quantity: 3, unit: 'pieces', normalizedName: 'garlic' },
      { name: 'Greek yogurt', quantity: 200, unit: 'g', normalizedName: 'greek yogurt' },
      { name: 'Cucumber', quantity: 1, unit: 'piece', normalizedName: 'cucumber' },
      { name: 'Tomatoes', quantity: 2, unit: 'pieces', normalizedName: 'tomato' }
    ],
    steps: [
      'Marinate the chicken in olive oil, lemon juice, oregano, and two crushed garlic cloves for 30 minutes.',
      'Grate half the cucumber, squeeze dry, and mix with the yogurt, remaining garlic, and a pinch of salt for tzatziki.',
      'Thread the chicken onto skewers and grill on high, turning, for 10-12 minutes until charred and cooked through.',
      'Chop the tomatoes and remaining cucumber into a quick salad.',
      'Serve the skewers with tzatziki and salad.'
    ],
    prepTimeMins: 40,
    cookTimeMins: 12,
    servings: 4,
    nutritionPerServing: { calories: 380, protein: 40, carbs: 10, fat: 19, fiber: 2, sugar: 6, sodium: 480 },
    dietTags: ['gluten_free', 'low_carb', 'diabetic_friendly', 'halal'],
    allergens: ['dairy'],
    estimatedCostPerServing: 1300,
    costCurrency: 'NGN',
    difficulty: 'medium',
    tags: ['grilled', 'high_protein', 'fresh']
  },
  {
    id: 'shakshuka',
    name: 'Shakshuka',
    description:
      'Eggs poached directly in a smoky, gently spiced tomato and pepper sauce. One pan, big flavour, breakfast or dinner.',
    cuisine: 'Mediterranean',
    imageUrl: img('shakshuka'),
    mealTypes: ['breakfast', 'dinner'],
    ingredients: [
      { name: 'Eggs', quantity: 4, unit: 'pieces', normalizedName: 'egg' },
      { name: 'Canned chopped tomatoes', quantity: 400, unit: 'g', normalizedName: 'canned tomatoes' },
      { name: 'Red bell pepper, sliced', quantity: 1, unit: 'piece', normalizedName: 'bell pepper' },
      { name: 'Onion, sliced', quantity: 1, unit: 'piece', normalizedName: 'onion' },
      { name: 'Garlic cloves', quantity: 3, unit: 'pieces', normalizedName: 'garlic' },
      { name: 'Smoked paprika', quantity: 1, unit: 'tsp', normalizedName: 'paprika' },
      { name: 'Ground cumin', quantity: 1, unit: 'tsp', normalizedName: 'cumin' },
      { name: 'Olive oil', quantity: 2, unit: 'tbsp', normalizedName: 'olive oil' },
      { name: 'Fresh parsley', quantity: 10, unit: 'g', normalizedName: 'parsley', optional: true }
    ],
    steps: [
      'Soften the onion and pepper in olive oil for 8 minutes.',
      'Add the garlic, paprika, and cumin and cook 1 minute.',
      'Pour in the tomatoes and simmer until slightly thickened, about 10 minutes; season.',
      'Make four wells and crack an egg into each.',
      'Cover and cook gently for 6-8 minutes until the whites are set but yolks still soft.',
      'Scatter with parsley and serve from the pan.'
    ],
    prepTimeMins: 10,
    cookTimeMins: 25,
    servings: 2,
    nutritionPerServing: { calories: 300, protein: 16, carbs: 16, fat: 19, fiber: 4, sugar: 10, sodium: 520 },
    dietTags: ['vegetarian', 'pescatarian', 'gluten_free', 'dairy_free', 'low_carb', 'diabetic_friendly', 'halal'],
    allergens: ['eggs'],
    estimatedCostPerServing: 800,
    costCurrency: 'NGN',
    difficulty: 'easy',
    tags: ['one_pan', 'quick', 'brunch']
  },
  {
    id: 'classic-beef-burger',
    name: 'Classic Beef Burger',
    description:
      'A juicy hand-formed smashed beef patty with melted cheddar, lettuce, tomato, and mayo on a toasted sesame bun.',
    cuisine: 'American',
    imageUrl: img('classic-beef-burger'),
    mealTypes: ['lunch', 'dinner'],
    ingredients: [
      { name: 'Minced beef (20% fat)', quantity: 500, unit: 'g', normalizedName: 'minced beef' },
      { name: 'Sesame burger buns', quantity: 4, unit: 'pieces', normalizedName: 'burger bun' },
      { name: 'Cheddar cheese slices', quantity: 4, unit: 'pieces', normalizedName: 'cheddar' },
      { name: 'Lettuce leaves', quantity: 4, unit: 'pieces', normalizedName: 'lettuce' },
      { name: 'Tomato, sliced', quantity: 1, unit: 'piece', normalizedName: 'tomato' },
      { name: 'Red onion, sliced', quantity: 0.5, unit: 'piece', normalizedName: 'onion' },
      { name: 'Mayonnaise', quantity: 4, unit: 'tbsp', normalizedName: 'mayonnaise' },
      { name: 'Salt and black pepper', quantity: 1, unit: 'tsp', normalizedName: 'salt' }
    ],
    steps: [
      'Divide the beef into four loose balls; season the outsides generously.',
      'Smash each ball onto a screaming-hot pan or griddle and cook 2-3 minutes until crusted.',
      'Flip, top with cheddar, and cook 2 more minutes.',
      'Toast the buns cut-side down in the beef fat.',
      'Build: mayo, lettuce, patty, tomato, onion, top bun. Serve immediately.'
    ],
    prepTimeMins: 10,
    cookTimeMins: 15,
    servings: 4,
    nutritionPerServing: { calories: 680, protein: 34, carbs: 46, fat: 38, fiber: 3, sugar: 7, sodium: 940 },
    dietTags: ['halal'],
    allergens: ['gluten', 'dairy', 'eggs', 'sesame'],
    estimatedCostPerServing: 1500,
    costCurrency: 'NGN',
    difficulty: 'medium',
    tags: ['comfort_food', 'crowd_pleaser', 'quick']
  },
  {
    id: 'buttermilk-pancakes',
    name: 'Buttermilk Pancakes',
    description:
      'Tall, fluffy American pancakes with crisp buttered edges, stacked with maple syrup and fresh fruit.',
    cuisine: 'American',
    imageUrl: img('buttermilk-pancakes'),
    mealTypes: ['breakfast'],
    ingredients: [
      { name: 'Plain flour', quantity: 250, unit: 'g', normalizedName: 'flour' },
      { name: 'Buttermilk', quantity: 350, unit: 'ml', normalizedName: 'buttermilk' },
      { name: 'Eggs', quantity: 2, unit: 'pieces', normalizedName: 'egg' },
      { name: 'Baking powder', quantity: 2, unit: 'tsp', normalizedName: 'baking powder' },
      { name: 'Sugar', quantity: 2, unit: 'tbsp', normalizedName: 'sugar' },
      { name: 'Butter', quantity: 40, unit: 'g', normalizedName: 'butter' },
      { name: 'Maple syrup', quantity: 4, unit: 'tbsp', normalizedName: 'maple syrup' },
      { name: 'Fresh berries', quantity: 100, unit: 'g', normalizedName: 'berries', optional: true }
    ],
    steps: [
      'Whisk the flour, baking powder, sugar, and a pinch of salt.',
      'Beat the eggs into the buttermilk, then fold into the dry mix — leave it slightly lumpy.',
      'Rest the batter 10 minutes while a pan heats on medium.',
      'Cook ladlefuls in a little butter until bubbles burst on top, then flip for 1-2 minutes.',
      'Stack with butter, maple syrup, and berries.'
    ],
    prepTimeMins: 15,
    cookTimeMins: 20,
    servings: 4,
    nutritionPerServing: { calories: 480, protein: 12, carbs: 68, fat: 17, fiber: 2, sugar: 22, sodium: 520 },
    dietTags: ['vegetarian', 'pescatarian', 'halal'],
    allergens: ['gluten', 'dairy', 'eggs'],
    estimatedCostPerServing: 600,
    costCurrency: 'NGN',
    difficulty: 'easy',
    tags: ['brunch', 'sweet', 'family_meal']
  },
  {
    id: 'chicken-cobb-salad',
    name: 'Chicken Cobb Salad',
    description:
      'A full-meal salad of grilled chicken, boiled eggs, avocado, blue cheese, and tomatoes over crisp lettuce with a mustard vinaigrette.',
    cuisine: 'American',
    imageUrl: img('chicken-cobb-salad'),
    mealTypes: ['lunch', 'dinner'],
    ingredients: [
      { name: 'Chicken breast', quantity: 400, unit: 'g', normalizedName: 'chicken' },
      { name: 'Eggs', quantity: 3, unit: 'pieces', normalizedName: 'egg' },
      { name: 'Avocado', quantity: 1, unit: 'piece', normalizedName: 'avocado' },
      { name: 'Blue cheese, crumbled', quantity: 80, unit: 'g', normalizedName: 'blue cheese' },
      { name: 'Cherry tomatoes', quantity: 200, unit: 'g', normalizedName: 'cherry tomatoes' },
      { name: 'Romaine lettuce', quantity: 1, unit: 'piece', normalizedName: 'lettuce' },
      { name: 'Olive oil', quantity: 3, unit: 'tbsp', normalizedName: 'olive oil' },
      { name: 'Dijon mustard', quantity: 1, unit: 'tsp', normalizedName: 'mustard' },
      { name: 'Red wine vinegar', quantity: 1, unit: 'tbsp', normalizedName: 'vinegar' }
    ],
    steps: [
      'Season and grill the chicken breasts 5-6 minutes per side; rest, then slice.',
      'Boil the eggs for 8 minutes, cool, peel, and quarter.',
      'Whisk the olive oil, mustard, and vinegar into a dressing.',
      'Arrange chopped romaine in a wide bowl and lay the chicken, eggs, avocado, tomatoes, and blue cheese in rows.',
      'Season, drizzle with the dressing, and toss at the table.'
    ],
    prepTimeMins: 20,
    cookTimeMins: 15,
    servings: 3,
    nutritionPerServing: { calories: 520, protein: 40, carbs: 10, fat: 35, fiber: 5, sugar: 4, sodium: 720 },
    dietTags: ['gluten_free', 'low_carb', 'keto', 'diabetic_friendly', 'halal'],
    allergens: ['eggs', 'dairy'],
    estimatedCostPerServing: 1600,
    costCurrency: 'NGN',
    difficulty: 'easy',
    tags: ['high_protein', 'fresh', 'meal_salad']
  },
  {
    id: 'veggie-stir-fry-noodles',
    name: 'Veggie Stir-Fry Noodles',
    description:
      'Wok-tossed wheat noodles with crunchy vegetables in a garlicky soy and ginger sauce. Faster than delivery.',
    cuisine: 'Chinese',
    imageUrl: img('veggie-stir-fry-noodles'),
    mealTypes: ['lunch', 'dinner'],
    ingredients: [
      { name: 'Wheat noodles', quantity: 300, unit: 'g', normalizedName: 'noodles' },
      { name: 'Broccoli florets', quantity: 200, unit: 'g', normalizedName: 'broccoli' },
      { name: 'Carrot, julienned', quantity: 1, unit: 'piece', normalizedName: 'carrot' },
      { name: 'Red bell pepper, sliced', quantity: 1, unit: 'piece', normalizedName: 'bell pepper' },
      { name: 'Spring onions', quantity: 3, unit: 'pieces', normalizedName: 'spring onion' },
      { name: 'Soy sauce', quantity: 3, unit: 'tbsp', normalizedName: 'soy sauce' },
      { name: 'Garlic cloves', quantity: 3, unit: 'pieces', normalizedName: 'garlic' },
      { name: 'Fresh ginger', quantity: 15, unit: 'g', normalizedName: 'ginger' },
      { name: 'Vegetable oil', quantity: 2, unit: 'tbsp', normalizedName: 'vegetable oil' }
    ],
    steps: [
      'Cook the noodles per the pack, drain, and toss with a little oil.',
      'Heat a wok until smoking and stir-fry the broccoli, carrot, and pepper for 3 minutes.',
      'Add the garlic and ginger and toss 30 seconds.',
      'Add the noodles and soy sauce and toss on high heat for 2 minutes until everything is glossy.',
      'Finish with sliced spring onions.'
    ],
    prepTimeMins: 15,
    cookTimeMins: 10,
    servings: 3,
    nutritionPerServing: { calories: 440, protein: 14, carbs: 66, fat: 13, fiber: 6, sugar: 7, sodium: 980 },
    dietTags: ['vegan', 'vegetarian', 'pescatarian', 'dairy_free', 'halal', 'kosher'],
    allergens: ['gluten', 'soy'],
    estimatedCostPerServing: 700,
    costCurrency: 'NGN',
    difficulty: 'easy',
    tags: ['quick', 'weeknight', 'budget']
  },
  {
    id: 'chicken-teriyaki-bowl',
    name: 'Chicken Teriyaki Rice Bowl',
    description:
      'Sticky-glazed chicken thighs over steamed rice with sesame and spring onion. A five-ingredient sauce that tastes like takeout.',
    cuisine: 'Japanese',
    imageUrl: img('chicken-teriyaki-bowl'),
    mealTypes: ['lunch', 'dinner'],
    ingredients: [
      { name: 'Chicken thighs, boneless', quantity: 500, unit: 'g', normalizedName: 'chicken' },
      { name: 'Short grain rice', quantity: 300, unit: 'g', normalizedName: 'rice' },
      { name: 'Soy sauce', quantity: 4, unit: 'tbsp', normalizedName: 'soy sauce' },
      { name: 'Honey', quantity: 2, unit: 'tbsp', normalizedName: 'honey' },
      { name: 'Rice vinegar', quantity: 1, unit: 'tbsp', normalizedName: 'rice vinegar' },
      { name: 'Fresh ginger, grated', quantity: 15, unit: 'g', normalizedName: 'ginger' },
      { name: 'Garlic cloves', quantity: 2, unit: 'pieces', normalizedName: 'garlic' },
      { name: 'Sesame seeds', quantity: 1, unit: 'tbsp', normalizedName: 'sesame seeds' },
      { name: 'Spring onions', quantity: 2, unit: 'pieces', normalizedName: 'spring onion' },
      { name: 'Steamed broccoli', quantity: 200, unit: 'g', normalizedName: 'broccoli', optional: true }
    ],
    steps: [
      'Cook the rice.',
      'Mix the soy sauce, honey, vinegar, ginger, and garlic into a teriyaki sauce.',
      'Pan-fry the chicken thighs skin-side first until golden and cooked through; slice.',
      'Pour the sauce into the hot pan and bubble 2 minutes until sticky, then coat the chicken.',
      'Serve over rice, scattered with sesame seeds and spring onions, with broccoli alongside.'
    ],
    prepTimeMins: 10,
    cookTimeMins: 30,
    servings: 3,
    nutritionPerServing: { calories: 560, protein: 34, carbs: 72, fat: 14, fiber: 3, sugar: 14, sodium: 1050 },
    dietTags: ['dairy_free', 'halal'],
    allergens: ['soy', 'gluten', 'sesame'],
    estimatedCostPerServing: 1100,
    costCurrency: 'NGN',
    difficulty: 'easy',
    tags: ['weeknight', 'rice_bowl', 'crowd_pleaser']
  },
  {
    id: 'thai-green-curry-tofu',
    name: 'Thai Green Curry with Tofu',
    description:
      'Fragrant coconut green curry with crispy tofu, aubergine, and green beans (made with vegan curry paste).',
    cuisine: 'Thai',
    imageUrl: img('thai-green-curry-tofu'),
    mealTypes: ['dinner'],
    ingredients: [
      { name: 'Firm tofu, cubed', quantity: 400, unit: 'g', normalizedName: 'tofu' },
      { name: 'Vegan green curry paste', quantity: 3, unit: 'tbsp', normalizedName: 'green curry paste' },
      { name: 'Coconut milk', quantity: 400, unit: 'ml', normalizedName: 'coconut milk' },
      { name: 'Aubergine, cubed', quantity: 1, unit: 'piece', normalizedName: 'aubergine' },
      { name: 'Green beans', quantity: 150, unit: 'g', normalizedName: 'green beans' },
      { name: 'Kaffir lime leaves', quantity: 3, unit: 'pieces', normalizedName: 'lime leaves', optional: true },
      { name: 'Thai basil', quantity: 10, unit: 'g', normalizedName: 'thai basil', optional: true },
      { name: 'Jasmine rice', quantity: 300, unit: 'g', normalizedName: 'rice' },
      { name: 'Vegetable oil', quantity: 2, unit: 'tbsp', normalizedName: 'vegetable oil' }
    ],
    steps: [
      'Press the tofu, cube it, and pan-fry in oil until golden on all sides; set aside.',
      'Fry the curry paste in the thick top of the coconut milk for 2 minutes until fragrant.',
      'Add the rest of the coconut milk, aubergine, and lime leaves and simmer 10 minutes.',
      'Add the green beans and tofu and simmer 5 more minutes.',
      'Cook the jasmine rice, finish the curry with Thai basil, and serve together.'
    ],
    prepTimeMins: 20,
    cookTimeMins: 30,
    servings: 4,
    nutritionPerServing: { calories: 450, protein: 16, carbs: 28, fat: 30, fiber: 5, sugar: 6, sodium: 680 },
    dietTags: ['vegan', 'vegetarian', 'pescatarian', 'dairy_free', 'gluten_free', 'halal', 'kosher'],
    allergens: ['soy'],
    estimatedCostPerServing: 1000,
    costCurrency: 'NGN',
    difficulty: 'medium',
    tags: ['curry', 'weeknight', 'fragrant']
  },
  {
    id: 'beef-pho',
    name: 'Beef Pho',
    description:
      'Vietnamese rice-noodle soup with a spiced, slow-simmered beef broth, thin-sliced steak, and a pile of fresh herbs.',
    cuisine: 'Vietnamese',
    imageUrl: img('beef-pho'),
    mealTypes: ['dinner'],
    ingredients: [
      { name: 'Beef bones', quantity: 1, unit: 'kg', normalizedName: 'beef bones' },
      { name: 'Sirloin steak, sliced paper thin', quantity: 300, unit: 'g', normalizedName: 'beef' },
      { name: 'Flat rice noodles', quantity: 400, unit: 'g', normalizedName: 'rice noodles' },
      { name: 'Onion, halved', quantity: 1, unit: 'piece', normalizedName: 'onion' },
      { name: 'Fresh ginger', quantity: 50, unit: 'g', normalizedName: 'ginger' },
      { name: 'Star anise', quantity: 3, unit: 'pieces', normalizedName: 'star anise' },
      { name: 'Cinnamon stick', quantity: 1, unit: 'piece', normalizedName: 'cinnamon' },
      { name: 'Fish sauce', quantity: 3, unit: 'tbsp', normalizedName: 'fish sauce' },
      { name: 'Bean sprouts', quantity: 150, unit: 'g', normalizedName: 'bean sprouts' },
      { name: 'Fresh herbs (coriander, basil, mint)', quantity: 30, unit: 'g', normalizedName: 'herbs' },
      { name: 'Lime', quantity: 1, unit: 'piece', normalizedName: 'lime' }
    ],
    steps: [
      'Blanch the bones in boiling water for 5 minutes, rinse, and return to a clean pot with 3 litres of water.',
      'Char the onion halves and ginger over a flame and add to the pot with the star anise and cinnamon.',
      'Simmer gently, skimming, for at least 2.5 hours; season the broth with fish sauce.',
      'Soak or cook the rice noodles per the pack and divide between bowls.',
      'Top with the raw sliced steak and ladle the boiling broth over to cook it.',
      'Serve with bean sprouts, herbs, and lime to add at the table.'
    ],
    prepTimeMins: 30,
    cookTimeMins: 165,
    servings: 4,
    nutritionPerServing: { calories: 480, protein: 30, carbs: 58, fat: 12, fiber: 3, sugar: 5, sodium: 1150 },
    dietTags: ['gluten_free', 'dairy_free', 'halal'],
    allergens: ['fish'],
    estimatedCostPerServing: 1400,
    costCurrency: 'NGN',
    difficulty: 'hard',
    tags: ['soup', 'weekend_cooking', 'aromatic']
  },
  {
    id: 'baked-salmon-veg',
    name: 'Baked Salmon with Roasted Vegetables',
    description:
      'Herb-crusted salmon fillets baked over a tray of roasted courgette, peppers, and cherry tomatoes. One tray, minimal cleanup.',
    cuisine: 'International',
    imageUrl: img('baked-salmon-veg'),
    mealTypes: ['dinner'],
    ingredients: [
      { name: 'Salmon fillets', quantity: 4, unit: 'pieces', normalizedName: 'salmon' },
      { name: 'Courgette (zucchini)', quantity: 1, unit: 'piece', normalizedName: 'courgette' },
      { name: 'Red bell peppers', quantity: 2, unit: 'pieces', normalizedName: 'bell pepper' },
      { name: 'Cherry tomatoes', quantity: 250, unit: 'g', normalizedName: 'cherry tomatoes' },
      { name: 'Olive oil', quantity: 3, unit: 'tbsp', normalizedName: 'olive oil' },
      { name: 'Lemon', quantity: 1, unit: 'piece', normalizedName: 'lemon' },
      { name: 'Garlic cloves', quantity: 3, unit: 'pieces', normalizedName: 'garlic' },
      { name: 'Fresh dill or parsley', quantity: 10, unit: 'g', normalizedName: 'dill' }
    ],
    steps: [
      'Heat the oven to 200°C.',
      'Toss the chopped vegetables with oil and crushed garlic on a large tray and roast 15 minutes.',
      'Season the salmon, nestle it among the vegetables, and top with lemon slices.',
      'Bake 12-14 minutes until the salmon flakes easily.',
      'Shower with fresh herbs and serve from the tray.'
    ],
    prepTimeMins: 15,
    cookTimeMins: 30,
    servings: 4,
    nutritionPerServing: { calories: 460, protein: 36, carbs: 18, fat: 27, fiber: 4, sugar: 9, sodium: 380 },
    dietTags: ['pescatarian', 'gluten_free', 'dairy_free', 'low_carb', 'keto', 'diabetic_friendly', 'halal', 'kosher'],
    allergens: ['fish'],
    estimatedCostPerServing: 2200,
    costCurrency: 'NGN',
    difficulty: 'easy',
    tags: ['one_tray', 'high_protein', 'healthy', 'quick']
  },
  {
    id: 'greek-yogurt-parfait',
    name: 'Greek Yogurt Parfait',
    description:
      'Layers of thick Greek yogurt, almond granola, honey, and fresh fruit. A five-minute breakfast or snack with real protein.',
    cuisine: 'International',
    imageUrl: img('greek-yogurt-parfait'),
    mealTypes: ['breakfast', 'snack'],
    ingredients: [
      { name: 'Greek yogurt', quantity: 300, unit: 'g', normalizedName: 'greek yogurt' },
      { name: 'Granola with almonds', quantity: 80, unit: 'g', normalizedName: 'granola' },
      { name: 'Mixed berries', quantity: 150, unit: 'g', normalizedName: 'berries' },
      { name: 'Banana, sliced', quantity: 1, unit: 'piece', normalizedName: 'banana' },
      { name: 'Honey', quantity: 2, unit: 'tbsp', normalizedName: 'honey' }
    ],
    steps: [
      'Spoon a layer of Greek yogurt into two glasses.',
      'Add a layer of granola, then berries and banana.',
      'Repeat the layers, finishing with fruit on top.',
      'Drizzle with honey and serve immediately so the granola stays crunchy.'
    ],
    prepTimeMins: 5,
    cookTimeMins: 0,
    servings: 2,
    nutritionPerServing: { calories: 340, protein: 18, carbs: 46, fat: 10, fiber: 4, sugar: 24, sodium: 95 },
    dietTags: ['vegetarian', 'pescatarian', 'halal'],
    allergens: ['dairy', 'gluten', 'tree_nuts'],
    estimatedCostPerServing: 800,
    costCurrency: 'NGN',
    difficulty: 'easy',
    tags: ['no_cook', 'quick', 'high_protein', 'sweet']
  }
];
