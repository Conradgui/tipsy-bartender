module.exports = {
  "$meta": {
    "doc": "Ingredient Catalog — Phase C.1A (C.0-R2 formal)",
    "status": "FORMAL v1 — applied at C.1A (2026-07-13). Skeleton covering the 8 migrated drinks; extended during Catalog Research Pilot.",
    "purpose": "Provides ingredientId → {name, category} registry so Canonical recipe.ingredients[].ingredientId references resolve. Future: add abv, availability (convenience_store), tags to power ingredientAvailability Hard Constraint.",
    "ingredientAvailability_status": "NOT computed in C.1A. The 'convenience' production constraint uses legacy_collection_proxy (collection==convstore_5) in the adapter only; real ingredientAvailability is deferred until this catalog is enriched."
  },
  "ingredients": [
    {
      "id": "whiskey",
      "name": "威士忌",
      "category": "spirit"
    },
    {
      "id": "gin",
      "name": "金酒",
      "category": "spirit"
    },
    {
      "id": "rum",
      "name": "白朗姆",
      "category": "spirit"
    },
    {
      "id": "dark-rum",
      "name": "深色朗姆",
      "category": "spirit"
    },
    {
      "id": "vodka",
      "name": "伏特加",
      "category": "spirit"
    },
    {
      "id": "sake",
      "name": "清酒",
      "category": "spirit"
    },
    {
      "id": "lemon-juice",
      "name": "柠檬汁",
      "category": "citrus"
    },
    {
      "id": "lime",
      "name": "青柠",
      "category": "citrus"
    },
    {
      "id": "lime-juice",
      "name": "青柠汁",
      "category": "citrus"
    },
    {
      "id": "simple-syrup",
      "name": "糖浆",
      "category": "syrup"
    },
    {
      "id": "cranberry-juice",
      "name": "蔓越莓汁",
      "category": "juice"
    },
    {
      "id": "egg-white",
      "name": "蛋清",
      "category": "other"
    },
    {
      "id": "angostura-bitters",
      "name": "苦精",
      "category": "bitters"
    },
    {
      "id": "tonic-water",
      "name": "汤力水",
      "category": "mixer"
    },
    {
      "id": "soda-water",
      "name": "苏打水",
      "category": "mixer"
    },
    {
      "id": "mint-leaf",
      "name": "薄荷叶",
      "category": "garnish"
    },
    {
      "id": "cointreau",
      "name": "君度",
      "category": "liqueur"
    },
    {
      "id": "citrus-vodka",
      "name": "柑橘伏特加",
      "category": "spirit"
    },
    {
      "id": "sugar-cube",
      "name": "糖块",
      "category": "sweetener"
    },
    {
      "id": "water",
      "name": "水",
      "category": "other"
    },
    {
      "id": "tequila",
      "name": "龙舌兰",
      "category": "spirit"
    },
    {
      "id": "triple-sec",
      "name": "白橙皮酒",
      "category": "liqueur"
    },
    {
      "id": "campari",
      "name": "金巴利",
      "category": "liqueur"
    },
    {
      "id": "sweet-vermouth",
      "name": "红味美思",
      "category": "vermouth"
    },
    {
      "id": "dry-vermouth",
      "name": "干味美思",
      "category": "vermouth"
    },
    {
      "id": "agave-syrup",
      "name": "龙舌兰糖浆",
      "category": "syrup"
    },
    {
      "id": "grapefruit-soda",
      "name": "西柚苏打",
      "category": "mixer"
    },
    {
      "id": "ginger-beer",
      "name": "姜汁汽水",
      "category": "mixer"
    },
    {
      "id": "orange-curacao",
      "name": "橙味库拉索",
      "category": "liqueur"
    },
    {
      "id": "orgeat-syrup",
      "name": "杏仁糖浆",
      "category": "syrup"
    },
    {
      "id": "brandy",
      "name": "白兰地",
      "category": "spirit"
    },
    {
      "id": "creme-de-cacao",
      "name": "白可可酒",
      "category": "liqueur"
    },
    {
      "id": "cream",
      "name": "鲜奶油",
      "category": "dairy"
    },
    {
      "id": "benedictine",
      "name": "廊酒",
      "category": "liqueur"
    },
    {
      "id": "maraschino",
      "name": "马拉斯奇诺樱桃酒",
      "category": "liqueur"
    },
    {
      "id": "creme-de-violette",
      "name": "紫罗兰利口酒",
      "category": "liqueur"
    },
    {
      "id": "champagne",
      "name": "香槟",
      "category": "wine"
    },
    {
      "id": "coconut-cream",
      "name": "椰浆",
      "category": "other"
    },
    {
      "id": "pineapple-juice",
      "name": "菠萝汁",
      "category": "juice"
    },
    {
      "id": "coffee-liqueur",
      "name": "咖啡利口酒",
      "category": "liqueur"
    },
    {
      "id": "espresso",
      "name": "浓缩咖啡",
      "category": "other"
    },
    {
      "id": "tomato-juice",
      "name": "番茄汁",
      "category": "juice"
    },
    {
      "id": "orange-juice",
      "name": "橙汁",
      "category": "juice"
    },
    {
      "id": "grenadine",
      "name": "石榴糖浆",
      "category": "syrup"
    },
    {
      "id": "chartreuse",
      "name": "查特酒",
      "category": "liqueur"
    },
    {
      "id": "absinthe",
      "name": "苦艾酒",
      "category": "spirit"
    },
    {
      "id": "peychaud-bitters",
      "name": "裴乔苦精",
      "category": "bitters"
    },
    {
      "id": "falernum",
      "name": "法勒南糖浆",
      "category": "syrup"
    },
    {
      "id": "passion-fruit-juice",
      "name": "百香果",
      "category": "juice"
    },
    {
      "id": "grapefruit-juice",
      "name": "西柚汁",
      "category": "juice"
    },
    {
      "id": "cola",
      "name": "可乐",
      "category": "mixer"
    },
    {
      "id": "creme-de-menthe",
      "name": "白薄荷酒",
      "category": "liqueur"
    },
    {
      "id": "pisco",
      "name": "皮斯科",
      "category": "spirit"
    },
    {
      "id": "nutmeg",
      "name": "肉豆蔻",
      "category": "garnish"
    }
  ]
};
