import { ruleBasedRecommender } from '../core/ruleBasedRecommender';
import { staticNutritionProvider } from '../core/staticNutritionProvider';
import type { RecommendationProvider, NutritionProvider } from '../core/providers';

// Instantiate concrete implementations exactly ONCE
// Export them as their interfaces to enforce dependency inversion

export const recommendationProvider: RecommendationProvider = ruleBasedRecommender;
export const nutritionProvider: NutritionProvider = staticNutritionProvider;
