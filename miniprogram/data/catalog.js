module.exports = {
  "schemaVersion": 1,
  "catalogVersion": "2026-08-13",
  "drinks": [
    {
      "identity": {
        "id": "whiskey-sour",
        "name": "威士忌酸酒",
        "enName": "Whiskey Sour"
      },
      "classification": {
        "primaryBaseSpirit": "whiskey",
        "baseSpirits": [
          "whiskey"
        ],
        "category": "经典鸡尾酒",
        "glass": "rocks"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "whiskey",
            "amount": {
              "quantityType": "exact",
              "value": 45,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "lemon-juice",
            "amount": {
              "quantityType": "exact",
              "value": 25,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "simple-syrup",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "egg-white",
            "amount": {
              "quantityType": "count",
              "value": 1,
              "unit": "piece"
            },
            "optional": false
          },
          {
            "ingredientId": "angostura-bitters",
            "amount": {
              "quantityType": "dash",
              "value": 2,
              "unit": "drop"
            },
            "optional": false
          }
        ],
        "steps": [
          "将所有材料（威士忌、柠檬汁、糖浆、蛋清、苦精）倒入雪克杯，先干摇（不加冰）15 秒打出泡沫。",
          "加冰摇和约 10 秒，用细滤网双重过滤（fine strain）倒入冰镇岩石杯。",
          "在泡沫上滴几滴安高天娜苦精作装饰，放一瓣柠檬或樱桃即可。"
        ],
        "estimatedMinutes": 5,
        "difficulty": 2,
        "requiredTools": [
          "shaker",
          "strainer",
          "fine_strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 3,
        "sweetness": 3,
        "sourness": 4,
        "bitterness": 2,
        "body": 3,
        "refreshment": 4,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "经典 Sour 结构（威士忌+柠檬+糖浆），酸感为定义性特征故 sourness=4 偏高；15ml 糖浆给中等甜；蛋清泡沫与威士忌基底构成中等酒体(body=3)；苦精带来低-中苦。参考 IBA/Difford 配方与标准 sour 感官区间。",
          "confidence": "medium"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "relax",
          "quiet"
        ],
        "scenes": [
          "home",
          "after_meal"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "威士忌酸酒是经典的餐后/独酌慢饮酒，柑橘酸感放松而不刺激，适合「放松 / 安静」状态与「在家 / 餐后」场景（IBA 归类为餐前/经典 sour，本目录无 before_meal，故归 after_meal）。",
          "confidence": "medium"
        }
      },
      "presentation": {
        "liquid": "classic",
        "colorHex": null,
        "quickFacts": [
          "约 5 分钟出杯",
          "蛋清干摇绵密泡沫",
          "威士忌柠檬经典酸甜"
        ],
        "servingTempC": 4,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_01_whiskey_sour.svg",
          "sourceBatch": "04",
          "sourceSlot": "r1c1",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "威士忌被柠檬酸感托住，酸甜利落带绵密泡沫——经典不出错。",
        "reasons": [
          {
            "text": "威士忌的醇厚被柠檬酸感托住，喝起来利落不黏。",
            "annotationRationale": "IBA/Difford 经典结构：威士忌 + 柠檬汁 + 糖浆。",
            "confidence": "medium"
          },
          {
            "text": "蛋清干摇带来绵密泡沫，入口柔、收尾干净。",
            "annotationRationale": "蛋清在配方中为常规加入项，提供口感与视觉泡沫。",
            "confidence": "medium"
          },
          {
            "text": "5 分钟调好，工具简单（雪克杯 + 滤网）。",
            "annotationRationale": "estimatedMinutes=5，requiredTools = shaker/strainer/fine_strainer。",
            "confidence": "medium"
          }
        ],
        "story": "公认最早的印刷配方见于 1862 年 Jerry Thomas 的《调酒师指南》，是「酸酒（Sour）」家族结构标准化的代表之一；后由 IBA 收入官方鸡尾名录。",
        "altText": "想更清爽？把威士忌换成金酒就是金酸酒（Gin Sour），再加苏打水便是金菲兹（Gin Fizz）。",
        "collectionIds": [
          "classic_must"
        ],
        "barNotes": "糖量可在 15–20ml 间微调（IBA 用 20ml，本配方 15ml 偏酸）；蛋清为可选，省略即无泡版。Difford 版会加 3 滴安高天娜苦精作泡沫装饰。杯量无权威来源故留空（null）；侍酒温度 4°C 为岩石杯冰镇出杯的估算值。运行时原文「1862 年出现在旧金山的酒谱里」的旧金山出处未获权威来源证实，已改为 Jerry Thomas 1862 年版《调酒师指南》。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-whiskey-sour",
          "src-diffords-whiskey-sour"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "gin-tonic",
        "name": "金汤力",
        "enName": "Gin Tonic"
      },
      "classification": {
        "primaryBaseSpirit": "gin",
        "baseSpirits": [
          "gin"
        ],
        "category": "经典鸡尾酒",
        "glass": "highball"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "gin",
            "amount": {
              "quantityType": "exact",
              "value": 50,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "tonic-water",
            "amount": {
              "quantityType": "exact",
              "value": 100,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "lime",
            "amount": {
              "quantityType": "count",
              "value": 1,
              "unit": "wedge"
            },
            "optional": false
          }
        ],
        "steps": [
          "高杯装满冰，倒入金酒。",
          "补满汤力水，轻轻提拉混合。",
          "青柠角挤汁后丢进杯里。"
        ],
        "estimatedMinutes": 3,
        "difficulty": 1,
        "requiredTools": []
      },
      "sensoryProfile": {
        "alcoholIntensity": 2,
        "sweetness": 2,
        "sourness": 2,
        "bitterness": 3,
        "body": 2,
        "refreshment": 4,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "经典 1:2 金汤力（金酒约 40% ABV + 汤力水补满），成品 ABV 约 10–11%（Difford 11.01%），属低酒精长饮 → alcoholIntensity=2（轻柔）；汤力水带微甜与明显奎宁苦 → sweetness=2、bitterness=3；青柠角一挤带来轻度酸感 → sourness=2；高杯气泡长饮、酒体轻薄 → body=2、refreshment=4。",
          "confidence": "medium"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "lively",
          "happy"
        ],
        "scenes": [
          "party",
          "after_meal"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "气泡清爽、易饮、社交属性强，适合聚会（lively/party）与餐前/餐后轻松小酌（after_meal）；低酒精负担带来愉悦不醉的开心感（happy）。",
          "confidence": "medium"
        }
      },
      "presentation": {
        "liquid": "citrus",
        "colorHex": null,
        "quickFacts": [
          "金酒50ml·汤力水1:2",
          "3分钟免工具",
          "清爽微苦气泡"
        ],
        "servingTempC": null,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_37_gin_tonic.svg",
          "sourceBatch": "06",
          "sourceSlot": "r1c1",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "气泡在舌尖跳，柑橘香慢慢散开——很适合今晚的轻松场子。",
        "reasons": [
          {
            "text": "金酒的杜松子香和汤力水天然合拍。",
            "annotationRationale": "G&T 经典搭配，杜松子与奎宁互补。",
            "confidence": "medium"
          },
          {
            "text": "高杯加冰，喝起来通透不压胃。",
            "annotationRationale": "低酒精长饮，冰镇气泡清爽。",
            "confidence": "medium"
          },
          {
            "text": "材料三样，调错的概率极低。",
            "annotationRationale": "仅金酒+汤力水+青柠，构建即饮无技术要求。",
            "confidence": "medium"
          }
        ],
        "story": "起源于 19 世纪英属印度的防疫药水：士兵把每日配给的金酒与抗疟奎宁汤力水混合，让苦药变得可口，后来成了全球最畅销的高球之一。",
        "altText": "想更果香？加几片黄瓜，就是一杯清爽夏日金汤力。",
        "collectionIds": [
          "light_fresh"
        ],
        "barNotes": "经典比例为金酒:汤力水 ≈ 1:2（Difford's 与 Oxford Companion 支持约 1:2 的经典结构），现代酒吧也常使用 1:3 的更轻版本。可变量在汤力水量与装饰（青柠/柠檬/黄瓜/胡椒）。用伦敦干金酒风味最标准。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-diffords-gin-tonic",
          "src-oxford-gin-tonic",
          "src-cocktailfyi-gin-tonic"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "mojito",
        "name": "莫吉托",
        "enName": "Mojito"
      },
      "classification": {
        "primaryBaseSpirit": "rum",
        "baseSpirits": [
          "rum"
        ],
        "category": "经典鸡尾酒",
        "glass": "highball"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "rum",
            "amount": {
              "quantityType": "exact",
              "value": 45,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "lime",
            "amount": {
              "quantityType": "count",
              "value": 0.5,
              "unit": "piece"
            },
            "optional": false
          },
          {
            "ingredientId": "mint-leaf",
            "amount": {
              "quantityType": "count",
              "value": 8,
              "unit": "leaf"
            },
            "optional": false
          },
          {
            "ingredientId": "simple-syrup",
            "amount": {
              "quantityType": "exact",
              "value": 20,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "soda-water",
            "amount": {
              "quantityType": "to_top_up",
              "value": null,
              "unit": null,
              "text": "补满"
            },
            "optional": false
          }
        ],
        "steps": [
          "青柠和薄荷加糖浆轻压出香（勿捣碎，仅释出精油）。",
          "加冰倒朗姆，补满苏打水。",
          "轻搅，薄荷枝装饰。"
        ],
        "estimatedMinutes": 5,
        "difficulty": 2,
        "requiredTools": [
          "muddler"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 2,
        "sweetness": 3,
        "sourness": 3,
        "bitterness": 2,
        "body": 2,
        "refreshment": 4,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "IBA 经典配方约 10% ABV 属轻柔（烈=弱→2）；糖浆+青柠构成中甜中酸；薄荷几乎无苦（弱→2）；长杯加苏打稀释、酒体偏轻（2）；气泡+薄荷清爽度高（4）。",
          "confidence": "medium"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "happy",
          "lively"
        ],
        "scenes": [
          "party",
          "home"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "低酒精、清爽气泡、薄荷凉感与社交属性，契合开心/热闹状态与聚会/居家场景；与运行时 moodTags(开心/社交)及 scenarios(聚会/在家)一致。",
          "confidence": "medium"
        }
      },
      "presentation": {
        "liquid": "grass",
        "colorHex": null,
        "quickFacts": [
          "古巴国民 highball",
          "清爽气泡型",
          "约 10% ABV"
        ],
        "servingTempC": null,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_02_mojito.svg",
          "sourceBatch": "05",
          "sourceSlot": "r1c1",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "薄荷和青柠在气泡里打转，第一口就降温了。",
        "reasons": [
          {
            "text": "薄荷的凉感让整杯酒很「呼吸」。",
            "annotationRationale": "薄荷叶轻压释出精油，带来标志性清凉感。",
            "confidence": "medium"
          },
          {
            "text": "青柠平衡了朗姆的甜，不腻。",
            "annotationRationale": "青柠酸度中和糖浆甜，形成酸甜均衡。",
            "confidence": "medium"
          },
          {
            "text": "视觉清爽，适合拍照也适合慢慢喝。",
            "annotationRationale": "长杯气泡+绿意呈现，适饮节奏舒缓。",
            "confidence": "medium"
          }
        ],
        "story": "诞生于古巴哈瓦那，是当地国民级 highball；1930 年代 Sloppy Joe's 酒吧酒谱首次以 Mojito 之名记载，海明威在 La Bodeguita del Medio 的偏爱让它声名远播。",
        "altText": "不要酒精？去掉朗姆，就是一杯 Virgin Mojito。",
        "collectionIds": [
          "light_fresh"
        ],
        "barNotes": "糖量/糖浆可按口味微调；部分酒吧加 1 滴安高天娜苦精提味，但非经典原版（La Bodeguita del Medio 风格）。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-mojito",
          "src-diffords-mojito",
          "src-wiki-mojito"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "cosmopolitan",
        "name": "大都会",
        "enName": "Cosmopolitan"
      },
      "classification": {
        "primaryBaseSpirit": "vodka",
        "baseSpirits": [
          "vodka"
        ],
        "category": "经典鸡尾酒",
        "glass": "coupe"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "citrus-vodka",
            "amount": {
              "quantityType": "exact",
              "value": 45,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "cranberry-juice",
            "amount": {
              "quantityType": "exact",
              "value": 30,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "lime-juice",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "cointreau",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "雪克杯加冰，倒入全部材料。",
          "摇和 10 秒至杯壁结霜。",
          "滤入冰镇马天尼杯（coupe）。",
          "橙皮卷一下，挤出精油后装饰（或以青柠片装饰）。"
        ],
        "estimatedMinutes": 4,
        "difficulty": 2,
        "requiredTools": [
          "shaker",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 3,
        "sweetness": 3,
        "sourness": 3,
        "bitterness": 2,
        "body": 3,
        "refreshment": 3,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "配方结构推导——伏特加+君度决定酒精强度适中(3)；蔓越莓甜+君度甜→甜(3)；青柠汁→酸(3)；橙皮微苦→苦(2)；果汁摇和→中等酒体(3)；冷藏果饮无气泡→清爽(3)。各维度有双源佐证；body 为编辑推断。",
          "confidence": "medium"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "lively",
          "happy"
        ],
        "scenes": [
          "party",
          "home"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "Cosmopolitan 是社交/派对符号（《欲望都市》意象），颜色与甜味适合开心、热闹场合；家庭调酒也常见，故含 home。",
          "confidence": "medium"
        }
      },
      "presentation": {
        "liquid": "berry",
        "colorHex": null,
        "quickFacts": [
          "4 分钟",
          "莓果酸甜",
          "优雅"
        ],
        "servingTempC": null,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_03_cosmopolitan.svg",
          "sourceBatch": "02",
          "sourceSlot": "r1c4",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "粉色的酒，酸得很克制，尾韵一点点橙香。",
        "reasons": [
          {
            "text": "蔓越莓和青柠让酸感干净不冲。",
            "annotationRationale": "cranberry+lime 结构推导",
            "confidence": "medium"
          },
          {
            "text": "君度带来橙皮香，层次比想象丰富。",
            "annotationRationale": "Cointreau 橙皮风味",
            "confidence": "medium"
          },
          {
            "text": "马天尼杯一端的优雅，适合认真喝一杯。",
            "annotationRationale": "coupe 直饮呈现",
            "confidence": "medium"
          }
        ],
        "story": "1970 年代起有多地前身，1990 年代由调酒师 Dale DeGroff 在纽约推广出公认标准配方，并因《欲望都市》成为都市鸡尾酒的符号；现为 IBA「当代经典」之一。",
        "altText": "想更酸？把蔓越莓汁减半，青柠汁加倍。",
        "collectionIds": [
          "light_fresh"
        ],
        "barNotes": "经典配方用柑橘风味伏特加（citrus vodka），可用普通伏特加替代；现代做法常 fine strain 使口感更顺。注意：本配方以青柠汁（lime-juice）为准，区别于常见误用的柠檬汁（lemon）。建议后续在 ingredient-catalog 新增 citrus-vodka（柑橘伏特加, spirit）以更精确表达经典基酒。 | 用户裁决：canonical 用柑橘伏特加（IBA 经典）；生活易用替代＝普通伏特加 45ml + 青柠汁 15ml（等价）。"
      },
      "provenance": {
        "recipeConfidence": "medium",
        "sources": [
          "src-iba-cosmopolitan",
          "src-diffords-cosmopolitan"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "old-fashioned",
        "name": "古典",
        "enName": "Old Fashioned"
      },
      "classification": {
        "primaryBaseSpirit": "whiskey",
        "baseSpirits": [
          "whiskey"
        ],
        "category": "经典鸡尾酒",
        "glass": "rocks"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "whiskey",
            "amount": {
              "quantityType": "exact",
              "value": 45,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "sugar-cube",
            "amount": {
              "quantityType": "count",
              "value": 1,
              "unit": "cube"
            },
            "optional": false
          },
          {
            "ingredientId": "angostura-bitters",
            "amount": {
              "quantityType": "dash",
              "value": 2,
              "unit": "drop"
            },
            "optional": false
          },
          {
            "ingredientId": "water",
            "amount": {
              "quantityType": "exact",
              "value": 1,
              "unit": "tsp"
            },
            "optional": false
          }
        ],
        "steps": [
          "杯中放入糖块，滴上苦精与少量水，用捣棒轻轻捣碎搅化。",
          "加威士忌与冰块，用吧勺搅拌约 20 秒至冰镇融合。",
          "橙皮在杯口拧出油脂喷于酒面，放入杯中即可。"
        ],
        "estimatedMinutes": 4,
        "difficulty": 2,
        "requiredTools": [
          "muddler",
          "bar_spoon"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 4,
        "sweetness": 3,
        "sourness": 2,
        "bitterness": 3,
        "body": 4,
        "refreshment": 2,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "Spirit-forward 短饮，约 30% ABV（Difford 实测 29–32%）→ alcoholIntensity=4（浓烈）；糖块给中等甜(sweetness=3)；无 citrus 故 sourness=2（低）；安高天娜苦精带来中等苦(bitterness=3)；纯威士忌基底、无气泡/无酸、仅靠冰融轻微稀释，酒体饱满 → body=4（饱满）。高酒精低气泡 → refreshment=2（慢饮）。参考 IBA/Difford 配方与标准 OF 感官区间。",
          "confidence": "medium"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "quiet",
          "relax"
        ],
        "scenes": [
          "home",
          "after_meal"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "Old Fashioned 是经典的独酌/餐后慢饮酒，spirit-forward 且醇厚，契合「安静 / 放松」状态与「在家 / 餐后」场景；与运行时 moodTags[独处,放松]、scenarios[在家,餐后] 映射一致。",
          "confidence": "medium"
        }
      },
      "presentation": {
        "liquid": "classic",
        "colorHex": null,
        "quickFacts": [
          "约 4 分钟出杯",
          "威士忌醇厚浓烈",
          "适合慢饮细品"
        ],
        "servingTempC": 2,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_04_old_fashioned.svg",
          "sourceBatch": "04",
          "sourceSlot": "r1c2",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "一块大冰慢慢融，威士忌的甜与苦在杯里缓缓展开——极简一杯。",
        "reasons": [
          {
            "text": "糖块与苦精把威士忌的圆润勾出来，喝的是基酒本身。",
            "annotationRationale": "IBA 经典结构：威士忌 + 糖 + 苦精 + 水，build-in-glass。",
            "confidence": "medium"
          },
          {
            "text": "大冰球融化慢，越喝越柔，适合慢慢啜饮。",
            "annotationRationale": "on the rocks + 大冰块，refreshment 低、酒精强度高。",
            "confidence": "medium"
          },
          {
            "text": "极简结构、步骤少，4 分钟就能调好。",
            "annotationRationale": "estimatedMinutes=4，requiredTools = muddler + bar_spoon，无需雪克杯。",
            "confidence": "medium"
          }
        ],
        "story": "公认最古老的鸡尾酒结构之一，19 世纪晚期已现雏形，约 1880 年代得名「Old Fashioned」；源自更早的「Whiskey Cocktail」，是以威士忌为本、仅以糖与苦精提味的极简范式。",
        "altText": "用黑麦威士忌会更辛香，适合冬天；想更清爽可改用威士忌高球的苏打水版本。",
        "collectionIds": [
          "classic_must"
        ],
        "barNotes": "威士忌量 IBA 为 45ml、现代酒吧常用 60ml（本目录按用户裁决采用 IBA 45ml；60ml 为现代酒吧常见强化版本）；糖块可用糖浆替代（Difford 版 rich syrup 12.5ml），糖量 1 块≈可微调。苦精「few dashes」约 2–3 滴。经典装饰为橙皮（+樱桃），本配方仅取橙皮油喷。杯量无权威来源留空（null）；侍酒温度 2°C 为大冰块 on-the-rocks 估算值。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-old-fashioned",
          "src-diffords-old-fashioned",
          "src-wiki-old-fashioned"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "tom-collins",
        "name": "汤姆柯林斯",
        "enName": "Tom Collins"
      },
      "classification": {
        "primaryBaseSpirit": "gin",
        "baseSpirits": [
          "gin"
        ],
        "category": "经典鸡尾酒",
        "glass": "collins"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "gin",
            "amount": {
              "quantityType": "exact",
              "value": 45,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "lemon-juice",
            "amount": {
              "quantityType": "exact",
              "value": 30,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "simple-syrup",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "soda-water",
            "amount": {
              "quantityType": "to_top_up",
              "value": null,
              "unit": null,
              "text": "补满"
            },
            "optional": false
          }
        ],
        "steps": [
          "雪克杯中加入金酒、柠檬汁、糖浆与冰块，摇和约 10 秒。",
          "滤入冰镇柯林斯杯（collins glass），杯中加满冰块。",
          "补满冰镇苏打水，用吧勺轻搅几下。",
          "柠檬片（可选红樱桃）装饰。"
        ],
        "estimatedMinutes": 4,
        "difficulty": 1,
        "requiredTools": [
          "shaker",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 2,
        "sweetness": 3,
        "sourness": 4,
        "bitterness": 2,
        "body": 2,
        "refreshment": 4,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "长饮气泡结构，金酒占比低且被苏打稀释 → 酒感轻柔(2)；鲜柠檬主导 → 偏酸(4)；糖浆补甜使酸甜居中(甜3)；配方无苦精/苦料 → 苦2；碳酸+冰镇 → 清爽(4)；气泡长饮、低粘度、无蛋清/奶油 → body=2（轻盈）。数值由结构化配方推导。",
          "confidence": "medium"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "happy",
          "lively"
        ],
        "scenes": [
          "party",
          "home"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "气泡长饮、酸香开胃、社交属性强，契合开心/热闹；在家或聚会慢饮皆宜。",
          "confidence": "medium"
        }
      },
      "presentation": {
        "liquid": "citrus",
        "colorHex": null,
        "quickFacts": [
          "4 分钟",
          "气泡清爽",
          "柠檬酸香"
        ],
        "servingTempC": 4,
        "glassVolumeMl": 300,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_38_tom_collins.svg",
          "sourceBatch": "06",
          "sourceSlot": "r1c2",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "像一杯会微醺的柠檬苏打，夏天喝很开胃。",
        "reasons": [
          {
            "text": "柠檬的酸被汽水托成气泡感，入口清爽。",
            "annotationRationale": "soda-water 碳酸 + lemon-juice 酸度(4)",
            "confidence": "medium"
          },
          {
            "text": "金酒藏在后面，度数友好，长杯慢饮不催。",
            "annotationRationale": "alcoholIntensity 2，长饮稀释",
            "confidence": "medium"
          },
          {
            "text": "雪克杯一摇、补满苏打，4 分钟搞定。",
            "annotationRationale": "estimatedMinutes 4，步骤简单",
            "confidence": "medium"
          }
        ],
        "story": "源自 1874 年纽约的「Tom Collins 恶作剧」——有人谎称一位叫 Tom Collins 的人在邻近酒吧说你坏话，引得满城找人；调酒师杰瑞·托马斯在 1876 年把金酒+柠檬+糖浆+苏打这杯酒收入酒谱，借恶作剧之名让它成了经典柯林斯家族的标杆。",
        "altText": "把金酒换成威士忌，就是一杯 Whiskey Collins；若用伦敦干金酒则更接近 John Collins（Tom 历史原版用 Old Tom 金酒）。",
        "collectionIds": [
          "light_fresh"
        ],
        "barNotes": "历史原版用微甜的 Old Tom 金酒；现代改用伦敦干金酒后常略增糖浆补偿甜度。糖量可按口味微调。Tom/John Collins 命名各家混用，核心结构共识。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-tom-collins",
          "src-diffords-tom-collins",
          "src-barsforkings-tom-collins",
          "src-baike-tom-collins"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "whiskey-highball",
        "name": "威士忌高球",
        "enName": "Whisky Highball"
      },
      "classification": {
        "primaryBaseSpirit": "whiskey",
        "baseSpirits": [
          "whiskey"
        ],
        "category": "经典鸡尾酒",
        "glass": "highball"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "whiskey",
            "amount": {
              "quantityType": "exact",
              "value": 45,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "soda-water",
            "amount": {
              "quantityType": "to_top_up",
              "value": null,
              "unit": null,
              "text": "补满"
            },
            "optional": false
          }
        ],
        "steps": [
          "高杯加满冰，倒入威士忌。",
          "沿杯壁缓缓补满冰镇苏打水，尽量保留气泡。",
          "用吧勺极轻地提拉一次混合（避免过度搅拌流失气泡）。",
          "可选：在液面挤柠檬皮释香作装饰。"
        ],
        "estimatedMinutes": 2,
        "difficulty": 1,
        "requiredTools": []
      },
      "sensoryProfile": {
        "alcoholIntensity": 3,
        "sweetness": 2,
        "sourness": 2,
        "bitterness": 2,
        "body": 2,
        "refreshment": 5,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "基于配方结构（威士忌 45ml + 苏打补满、直调长饮、碳酸稀释）+ recitail 给定 ABV≈12% 推断六维；清爽度为该品类原型。",
          "confidence": "medium"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "relax"
        ],
        "scenes": [
          "home",
          "outdoor"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "高球易饮、低负担、下班/居家放松场景突出；户外长饮清爽，契合 home/outdoor；状态主打 relax（legacy「微醺」非 canonical desiredState，按 taxonomy 归并 relax）。",
          "confidence": "medium"
        }
      },
      "presentation": {
        "liquid": "classic",
        "colorHex": null,
        "quickFacts": [
          "约 12% 酒精度",
          "2 分钟",
          "气泡长饮"
        ],
        "servingTempC": null,
        "glassVolumeMl": 240,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_39_whisky_highball.svg",
          "sourceBatch": "06",
          "sourceSlot": "r1c3",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "威士忌与气泡水在杯里相遇，清爽、利落、零负担——最诚实的一杯。",
        "reasons": [
          {
            "text": "气泡放大了威士忌的谷物香，喝起来通透不压胃。",
            "annotationRationale": "苏打碳酸提升香气挥发，直调不掩盖基酒",
            "confidence": "medium"
          },
          {
            "text": "两样材料，永远调得出来。",
            "annotationRationale": "仅 whiskey + soda-water，便利店可得",
            "confidence": "medium"
          },
          {
            "text": "低负担，适合想喝点但不想醉。",
            "annotationRationale": "ABV≈12% 适中，长饮慢啜",
            "confidence": "medium"
          }
        ],
        "story": "概念起于 19 世纪碳酸水普及后的「威士忌加苏打」，确切起源已不可考；真正把它作成一门艺术的，是日本酒吧对冰、注流与气泡的极致讲究，使其成为国民喝法。",
        "altText": "用生姜汽水就是姜味高球，更暖。",
        "collectionIds": [
          "light_fresh"
        ],
        "barNotes": "比例可依口味在 1:2–1:3 间调整；装饰柠檬皮或橙皮皆可；关键在于冰要足、苏打要冰、沿杯壁缓注以保气泡。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-diffords-highball",
          "src-chivas-whisky-highball",
          "src-recitail-whisky-highball"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "sake-sour",
        "name": "清酒酸酒",
        "enName": "Sake Sour"
      },
      "classification": {
        "primaryBaseSpirit": "sake",
        "baseSpirits": [
          "sake"
        ],
        "category": "便利店调酒",
        "glass": "rocks"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "sake",
            "amount": {
              "quantityType": "exact",
              "value": 60,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "lemon-juice",
            "amount": {
              "quantityType": "exact",
              "value": 20,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "simple-syrup",
            "amount": {
              "quantityType": "exact",
              "value": 10,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "材料加冰摇和 8 秒。",
          "滤入岩石杯加冰。"
        ],
        "estimatedMinutes": 3,
        "difficulty": 1,
        "requiredTools": [
          "shaker",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 2,
        "sweetness": 3,
        "sourness": 3,
        "bitterness": 2,
        "body": 2,
        "refreshment": 3,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "清酒基酒(14–16% ABV)用量小、整杯≈10% ABV 属轻柔；酸甜来自柠檬汁与糖浆均衡(中)；无苦精故苦度低；静置无气泡故清爽度中；无蛋清、无气泡、米酿轻盈 → body=2（轻盈）。来源(Difford / Jigger&Joy / CocktailFlavors)一致描述为轻盈、柑橘前调、低酒精 aperitivo，结构化推导获双源佐证，故 confidence 由 needsReview 升为 medium。",
          "confidence": "medium"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "relax",
          "quiet"
        ],
        "scenes": [
          "home",
          "outdoor"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "低酒精、米香柔和，适合放松/独处；在家易调、户外便携，符合清酒酸酒轻饮定位；来源支持其作为 aperitivo / 低酒精休闲饮。",
          "confidence": "medium"
        }
      },
      "presentation": {
        "liquid": "tea",
        "colorHex": null,
        "quickFacts": [
          "约 3 分钟",
          "清酒米香",
          "酸甜柔和"
        ],
        "servingTempC": null,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_40_sake_sour.svg",
          "sourceBatch": "03",
          "sourceSlot": "r2c4",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "清酒的米香被柠檬轻轻一提，尾韵干净得像叹了口气。",
        "reasons": [
          {
            "text": "清酒本身柔和，加酸更立体。",
            "annotationRationale": "清酒低酒精、米香柔和，柠檬汁提升酸感层次。",
            "confidence": "medium"
          },
          {
            "text": "便利店就能凑齐材料。",
            "annotationRationale": "清酒、柠檬汁、糖浆均为便利店可得，契合 convstore_5 定位。",
            "confidence": "medium"
          },
          {
            "text": "口感圆润，不挑场合。",
            "annotationRationale": "无蛋清、无气泡，酒体轻、易饮。",
            "confidence": "low"
          }
        ],
        "story": "清酒友好的酸酒化，是近年亚洲酒吧的常客；以经典酸酒结构（基酒 + 柑橘酸 + 糖浆 + 可选蛋清）承载清酒，向西方饮者介绍这种米酿。",
        "altText": "换成气泡清酒更轻盈。",
        "collectionIds": [
          "flavor_explore"
        ],
        "barNotes": "可选增强：加 1 个蛋清做干摇(dry shake)可得绵密泡沫，更接近 Difford's / Jigger&Joy 等专业配方；杯型多数来源用岩石杯，Difford's 用 Coupe，按产品定位保留 rocks。"
      },
      "provenance": {
        "recipeConfidence": "medium",
        "sources": [
          "src-diffords-sake-sour",
          "src-jiggerjoy-sake-sour",
          "src-cocktailflavors-sake-sour"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "margarita",
        "name": "玛格丽特",
        "enName": "Margarita"
      },
      "classification": {
        "primaryBaseSpirit": "tequila",
        "baseSpirits": [
          "tequila"
        ],
        "category": "经典酸酒",
        "glass": "coupe"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "tequila",
            "amount": {
              "quantityType": "exact",
              "value": 50,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "triple-sec",
            "amount": {
              "quantityType": "exact",
              "value": 20,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "lime-juice",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "agave-syrup",
            "amount": {
              "quantityType": "exact",
              "value": 5,
              "unit": "ml"
            },
            "optional": true
          }
        ],
        "steps": [
          "杯口外圈用青柠润湿后蘸盐（盐边，仅外圈，不落入酒中）。",
          "龙舌兰、白橙皮酒、青柠汁、龙舌兰糖浆加冰摇和 8–10 秒。",
          "滤入冰镇鸡尾酒杯（coupe），青柠角装饰。"
        ],
        "estimatedMinutes": 4,
        "difficulty": 2,
        "requiredTools": [
          "shaker",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 3,
        "sweetness": 3,
        "sourness": 4,
        "bitterness": 2,
        "body": 3,
        "refreshment": 3,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "龙舌兰基酒(40% ABV)为主、青柠带来明显酸感、白橙皮酒补甜，盐边增咸不计入苦；整体柑橘明亮、酸甜平衡。IBA/CocktailFYI/Difford's 一致描述为 Tequila Sour，结构化推导获双源佐证。",
          "confidence": "medium"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "happy",
          "lively"
        ],
        "scenes": [
          "party",
          "outdoor"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "柑橘明亮、带盐边的小刺激，适合聚会与户外轻松氛围；IBA 当代经典，社交属性强。",
          "confidence": "medium"
        }
      },
      "presentation": {
        "liquid": "citrus",
        "colorHex": null,
        "quickFacts": [
          "约 4 分钟",
          "龙舌兰 + 青柠",
          "盐边微咸"
        ],
        "servingTempC": null,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_05_margarita.svg",
          "sourceBatch": "01",
          "sourceSlot": "r1c3",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "龙舌兰被青柠一提，盐边在唇边轻轻一闪——明亮、直接、有点俏皮。",
        "reasons": [
          {
            "text": "酸甜咸三层很顺。",
            "annotationRationale": "青柠酸 + 白橙皮酒甜 + 盐边咸，平衡经典。",
            "confidence": "medium"
          },
          {
            "text": "摇一杯就有气氛。",
            "annotationRationale": "IBA 当代经典，聚会/户外场景契合。",
            "confidence": "medium"
          },
          {
            "text": "材料好找。",
            "annotationRationale": "龙舌兰、青柠、白橙皮酒均为常见基酒/利口酒。",
            "confidence": "low"
          }
        ],
        "story": "Margarita 之名取自西班牙文「雏菊(Daisy)」，属酸酒家族；盐边是其标志，平衡龙舌兰的烈与青柠的酸，是美国墨西哥餐厅文化里的常客。",
        "altText": "不想加盐边就直饮，更清爽。",
        "collectionIds": [
          "classic_must"
        ],
        "barNotes": "盐边属杯口处理(prep)，未计入 ingredients；Difford's 另加 agave syrup 与可选苦味，本候选以 IBA 为基础、agave-syrup 标 optional。杯型 IBA 标 cocktail glass，按产品映射 coupe。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-margarita",
          "src-diffords-margarita",
          "src-cocktailfyi-margarita"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "paloma",
        "name": "帕洛玛",
        "enName": "Paloma"
      },
      "classification": {
        "primaryBaseSpirit": "tequila",
        "baseSpirits": [
          "tequila"
        ],
        "category": "经典长饮",
        "glass": "collins"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "tequila",
            "amount": {
              "quantityType": "exact",
              "value": 50,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "lime-juice",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "grapefruit-soda",
            "amount": {
              "quantityType": "to_top_up",
              "value": null,
              "unit": null,
              "text": "西柚苏打补满（约 120 ml）"
            },
            "optional": false
          },
          {
            "ingredientId": "agave-syrup",
            "amount": {
              "quantityType": "exact",
              "value": 7.5,
              "unit": "ml"
            },
            "optional": true
          }
        ],
        "steps": [
          "Collins 杯加冰。",
          "倒入龙舌兰、青柠汁、龙舌兰糖浆（可选）。",
          "补满西柚苏打，轻搅。",
          "青柠角装饰。"
        ],
        "estimatedMinutes": 3,
        "difficulty": 1,
        "requiredTools": []
      },
      "sensoryProfile": {
        "alcoholIntensity": 2,
        "sweetness": 2,
        "sourness": 3,
        "bitterness": 1,
        "body": 2,
        "refreshment": 5,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "龙舌兰用量小、西柚苏打气泡主导，整体低酒精、高清爽；青柠补酸、龙舌兰糖浆微甜。来源 Difford's/Wikipedia 一致描述为清爽长饮，ABV ~10%。",
          "confidence": "medium"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "relax",
          "happy"
        ],
        "scenes": [
          "outdoor",
          "home"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "低酒精、气泡清爽，适合居家与户外放松；经典 Paloma 偏轻松日间饮用。",
          "confidence": "medium"
        }
      },
      "presentation": {
        "liquid": "grapefruit",
        "colorHex": null,
        "quickFacts": [
          "约 3 分钟",
          "西柚气泡",
          "低酒精清爽"
        ],
        "servingTempC": null,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_06_paloma.svg",
          "sourceBatch": "05",
          "sourceSlot": "r1c2",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "西柚气泡托着龙舌兰，一口下去像正午拉开窗帘。",
        "reasons": [
          {
            "text": "气泡感很解压。",
            "annotationRationale": "西柚苏打气泡主导，清爽度最高。",
            "confidence": "medium"
          },
          {
            "text": "三步走完。",
            "annotationRationale": "直调 + 补满，无需雪克壶，新手友好。",
            "confidence": "medium"
          },
          {
            "text": "白天也能喝。",
            "annotationRationale": "ABV ~10%，属轻柔长饮。",
            "confidence": "low"
          }
        ],
        "story": "Paloma 是墨西哥国民级 Highball，常被认为比 Margarita 更日常；以龙舌兰打底、西柚苏打赋予粉红气泡，简单却讨喜。",
        "altText": "用西柚汁替代部分苏打会更浓郁。",
        "collectionIds": [
          "light_fresh"
        ],
        "barNotes": "采用「苏打版」经典 Paloma（Difford's 1456 用西柚汁+补苏打，3299/Wikipedia 用纯苏打）；本候选取纯西柚苏打以更低 ABV、更清爽。杯型 collins 明确。"
      },
      "provenance": {
        "recipeConfidence": "medium",
        "sources": [
          "src-diffords-paloma",
          "src-diffords-paloma-simple",
          "src-wiki-paloma"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "negroni",
        "name": "内格罗尼",
        "enName": "Negroni"
      },
      "classification": {
        "primaryBaseSpirit": "gin",
        "baseSpirits": [
          "gin"
        ],
        "category": "经典开胃",
        "glass": "rocks"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "gin",
            "amount": {
              "quantityType": "exact",
              "value": 30,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "campari",
            "amount": {
              "quantityType": "exact",
              "value": 30,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "sweet-vermouth",
            "amount": {
              "quantityType": "exact",
              "value": 30,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "搅拌杯加冰。",
          "倒入金酒、金巴利、红味美思，搅拌约 20–30 秒至充分冷却。",
          "滤入加冰岩石杯，橙皮装饰（拧香于液面）。"
        ],
        "estimatedMinutes": 4,
        "difficulty": 2,
        "requiredTools": [
          "bar_spoon",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 4,
        "sweetness": 2,
        "sourness": 2,
        "bitterness": 5,
        "body": 4,
        "refreshment": 2,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "等份金酒+金巴利+红味美思，金巴利主导苦香、味美思补甜，整体 spirit-forward、苦度最高。ABV ~21%，属浓烈。IBA 官方配方。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "relax",
          "quiet"
        ],
        "scenes": [
          "home",
          "party"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "苦甜平衡、酒精感强，适合居家与派对开胃（经典 aperitivo 定位，餐前而非餐后）。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "bitter",
        "colorHex": null,
        "quickFacts": [
          "约 4 分钟",
          "等份三段",
          "苦香主导"
        ],
        "servingTempC": null,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_07_negroni.svg",
          "sourceBatch": "01",
          "sourceSlot": "r1c1",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "金酒、金巴利、味美思各一等份——苦得坦荡，是成年人的开胃序曲。",
        "reasons": [
          {
            "text": "苦得有层次。",
            "annotationRationale": "金巴利苦香 + 味美思甜润，结构均衡。",
            "confidence": "high"
          },
          {
            "text": "搅拌就行。",
            "annotationRationale": "无需雪克，搅拌杯即可，进阶友好。",
            "confidence": "medium"
          },
          {
            "text": "派对开胃正好。",
            "annotationRationale": "经典 aperitivo 餐前开胃定位。",
            "confidence": "medium"
          }
        ],
        "story": "Negroni 源于 1919 年佛罗伦萨的 Caffè Casoni，传说伯爵 Camillo Negroni 要求把 Americano 里的苏打水换成金酒——于是有了这杯等份经典。",
        "altText": "怕苦可减半金巴利，或做成 Negroni Sbagliato（以起泡酒替换金酒，而非加苏打）。",
        "collectionIds": [
          "classic_must"
        ],
        "barNotes": "IBA 官方等份配方；装饰橙皮 vs 橙片无实质差异。本候选补充原 8 杯缺失的强酒(4–5)与 after_meal 场景。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-negroni",
          "src-cocktailfyi-negroni"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "manhattan",
        "name": "曼哈顿",
        "enName": "Manhattan"
      },
      "classification": {
        "primaryBaseSpirit": "whiskey",
        "baseSpirits": [
          "whiskey"
        ],
        "category": "经典搅拌",
        "glass": "coupe"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "whiskey",
            "amount": {
              "quantityType": "exact",
              "value": 50,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "sweet-vermouth",
            "amount": {
              "quantityType": "exact",
              "value": 20,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "angostura-bitters",
            "amount": {
              "quantityType": "dash",
              "value": 1,
              "unit": "drop"
            },
            "optional": false
          }
        ],
        "steps": [
          "搅拌杯加冰。",
          "倒入威士忌、红味美思、苦精，搅拌约 25–30 秒至冷却。",
          "滤入冰镇鸡尾酒杯（coupe），樱桃 + 橙皮装饰。"
        ],
        "estimatedMinutes": 4,
        "difficulty": 2,
        "requiredTools": [
          "bar_spoon",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 4,
        "sweetness": 3,
        "sourness": 1,
        "bitterness": 2,
        "body": 4,
        "refreshment": 1,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "威士忌主导、红味美思补甜、苦精提香，整体醇厚偏甜、几乎无酸；spirit-forward，稀释后仍属高酒精强度。IBA 官方配方。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "relax",
          "quiet"
        ],
        "scenes": [
          "home",
          "after_meal"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "醇厚甜润、酒精感强，适合居家慢饮与餐后；经典「绅士之饮」定位。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "amber",
        "colorHex": null,
        "quickFacts": [
          "约 4 分钟",
          "威士忌基底",
          "醇厚甜润"
        ],
        "servingTempC": null,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_08_manhattan.svg",
          "sourceBatch": "02",
          "sourceSlot": "r1c1",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "威士忌与红味美思在冰里慢慢抱团，出来是一杯沉稳的甜。",
        "reasons": [
          {
            "text": "醇厚不刺激。",
            "annotationRationale": "味美思柔化威士忌，苦精提香。",
            "confidence": "high"
          },
          {
            "text": "搅拌即成。",
            "annotationRationale": "无需雪克，进阶友好。",
            "confidence": "medium"
          },
          {
            "text": "餐后小酌正好。",
            "annotationRationale": "经典餐后/放松定位。",
            "confidence": "medium"
          }
        ],
        "story": "Manhattan 据传源于 1870 年代纽约曼哈顿俱乐部，为庆祝 Winston Churchill 的母亲 Jennie Jerome 一场活动而生；以威士忌 + 红味美思 + 苦精成为美式经典。",
        "altText": "用干味美思替换红味美思即成 Dry Manhattan。",
        "collectionIds": [
          "classic_must"
        ],
        "barNotes": "IBA 用 Rye Whiskey；ingredient-catalog 仅有通用 whiskey，沿用控制批 old-fashioned 的口径（威士忌统一），不新增 rye 以控规模。杯型 IBA 标 chilled cocktail glass，映射 coupe。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-manhattan",
          "src-cocktailfyi-manhattan"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "daiquiri",
        "name": "戴吉利",
        "enName": "Daiquiri"
      },
      "classification": {
        "primaryBaseSpirit": "rum",
        "baseSpirits": [
          "rum"
        ],
        "category": "经典酸酒",
        "glass": "coupe"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "rum",
            "amount": {
              "quantityType": "exact",
              "value": 60,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "lime-juice",
            "amount": {
              "quantityType": "exact",
              "value": 20,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "simple-syrup",
            "amount": {
              "quantityType": "exact",
              "value": 10,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "雪克壶加冰。",
          "倒入白朗姆、青柠汁、糖浆，摇和 8–10 秒。",
          "滤入冰镇鸡尾酒杯（coupe）。"
        ],
        "estimatedMinutes": 4,
        "difficulty": 2,
        "requiredTools": [
          "shaker",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 3,
        "sweetness": 3,
        "sourness": 4,
        "bitterness": 1,
        "body": 2,
        "refreshment": 4,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "白朗姆 + 青柠 + 糖浆，经典酸酒结构，酸感明亮、甜润平衡、几乎无苦。ABV ~17.7–21%，适中偏上。IBA 官方配方。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "happy",
          "relax"
        ],
        "scenes": [
          "outdoor",
          "party"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "清爽酸酒、易饮，适合派对与户外；IBA 经典，接受度广。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "citrus",
        "colorHex": null,
        "quickFacts": [
          "约 4 分钟",
          "白朗姆 + 青柠",
          "清爽酸酒"
        ],
        "servingTempC": null,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_09_daiquiri.svg",
          "sourceBatch": "02",
          "sourceSlot": "r1c2",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "三样东西、十秒摇晃——戴吉利把朗姆的甜和青柠的利落收进一只小杯。",
        "reasons": [
          {
            "text": "干净不腻。",
            "annotationRationale": "无果汁、无奶油，纯酸酒结构。",
            "confidence": "high"
          },
          {
            "text": "新手练手好。",
            "annotationRationale": "三材料、摇和即可，进阶友好。",
            "confidence": "medium"
          },
          {
            "text": "天热很对。",
            "annotationRationale": "清爽酸感适配户外/派对。",
            "confidence": "medium"
          }
        ],
        "story": "Daiquiri 得名于古巴圣地亚哥附近的 Daiquiri 矿镇，约 1900 年由工程师 Jennings Cox 为解暑而调；后由 Ernest Hemingway 在哈瓦那 Floridita 酒吧推向世界。",
        "altText": "Hemingway 版（Papa Doble）为葡萄柚汁 + 樱桃利口酒、近乎无糖，是另一方向，非本酸酒标准。",
        "collectionIds": [
          "flavor_explore"
        ],
        "barNotes": "IBA 用超细糖 2 勺，本候选用 simple-syrup 10 ml（≈½ oz）以便家庭复刻，与控制批 mojito 一致。杯型 IBA 标 chilled cocktail glass，映射 coupe。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-daiquiri",
          "src-cocktailicons-daiquiri"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "moscow-mule",
        "name": "莫斯科骡子",
        "enName": "Moscow Mule"
      },
      "classification": {
        "primaryBaseSpirit": "vodka",
        "baseSpirits": [
          "vodka"
        ],
        "category": "经典长饮",
        "glass": "highball"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "vodka",
            "amount": {
              "quantityType": "exact",
              "value": 45,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "lime-juice",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "ginger-beer",
            "amount": {
              "quantityType": "to_top_up",
              "value": null,
              "unit": null,
              "text": "姜汁汽水补满（约 120 ml）"
            },
            "optional": false
          }
        ],
        "steps": [
          "高球杯（或铜杯）加冰。",
          "倒入伏特加、青柠汁。",
          "补满姜汁汽水，轻搅。",
          "青柠角 + 薄荷枝装饰。"
        ],
        "estimatedMinutes": 3,
        "difficulty": 1,
        "requiredTools": []
      },
      "sensoryProfile": {
        "alcoholIntensity": 2,
        "sweetness": 2,
        "sourness": 3,
        "bitterness": 1,
        "body": 2,
        "refreshment": 4,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "伏特加中性基底 + 姜汁汽水辛辣气泡 + 青柠酸，整体低酒精、清新带姜辣。ABV ~10%，轻柔。IBA 当代经典配方。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "happy",
          "lively"
        ],
        "scenes": [
          "outdoor",
          "party",
          "home"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "气泡带姜辣、易饮，适合派对/户外/居家；直调无需工具，新手友好。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "ginger",
        "colorHex": null,
        "quickFacts": [
          "约 3 分钟",
          "姜辣气泡",
          "无需工具"
        ],
        "servingTempC": null,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_10_moscow_mule.svg",
          "sourceBatch": "01",
          "sourceSlot": "r2c1",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "伏特加遇上姜汁汽水，气泡里窜出一点辣——简单，却让人想再来一口。",
        "reasons": [
          {
            "text": "三步搞定。",
            "annotationRationale": "直调 + 补满，requiredTools=[]，新手友好。",
            "confidence": "high"
          },
          {
            "text": "气泡带劲。",
            "annotationRationale": "姜汁汽水辛辣气泡，清爽有记忆点。",
            "confidence": "medium"
          },
          {
            "text": "聚会稳妥。",
            "annotationRationale": "低酒精长饮，适配派对/户外。",
            "confidence": "medium"
          }
        ],
        "story": "Moscow Mule 诞生于 1940 年代初好莱坞，由伏特加商 John Martin 与姜汁汽水商 Jack Morgan 联手推广，标志性铜杯让其迅速走红。",
        "altText": "换成朗姆/金酒即成各色 Mule 变体。",
        "collectionIds": [
          "light_fresh"
        ],
        "barNotes": "采用 IBA build & stir 版（Difford's 3402 为加 ginger liqueur 并摇和的变体，非经典）。传统铜杯，按产品映射 highball。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-moscow-mule",
          "src-diffords-moscow-mule"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "mai-tai",
        "name": "迈泰",
        "enName": "Mai Tai"
      },
      "classification": {
        "primaryBaseSpirit": "rum",
        "baseSpirits": [
          "rum"
        ],
        "category": "经典 Tiki",
        "glass": "rocks"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "rum",
            "amount": {
              "quantityType": "exact",
              "value": 30,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "dark-rum",
            "amount": {
              "quantityType": "exact",
              "value": 30,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "orange-curacao",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "orgeat-syrup",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "lime-juice",
            "amount": {
              "quantityType": "exact",
              "value": 30,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "simple-syrup",
            "amount": {
              "quantityType": "exact",
              "value": 7.5,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "雪克壶加冰。",
          "倒入全部材料，摇和 8–10 秒。",
          "滤入铺满新鲜碎冰的岩石杯（double rocks），连碎冰一并倒入。",
          "薄荷枝 + 青柠皮装饰。"
        ],
        "estimatedMinutes": 5,
        "difficulty": 3,
        "requiredTools": [
          "shaker",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 3,
        "sweetness": 3,
        "sourness": 3,
        "bitterness": 1,
        "body": 3,
        "refreshment": 3,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "朗姆 + 橙库拉索 + 杏仁糖浆 + 青柠，热带果香、甜酸均衡、杏仁圆润；ABV ~20–24%。IBA/Trader Vic 1944 官方配方，结构较复杂。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "happy",
          "lively"
        ],
        "scenes": [
          "party",
          "outdoor"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "热带果香、色彩明快，适合派对与户外；Tiki 经典，氛围感强。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "tropical",
        "colorHex": null,
        "quickFacts": [
          "约 5 分钟",
          "朗姆 + 杏仁",
          "热带果香"
        ],
        "servingTempC": null,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_11_mai_tai.svg",
          "sourceBatch": "04",
          "sourceSlot": "r2c4",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "朗姆、杏仁糖浆和青柠在碎冰里撞出一座小岛——迈泰是热带的代名词。",
        "reasons": [
          {
            "text": "果香很浓。",
            "annotationRationale": "橙库拉索 + 杏仁糖浆带来热带甜香。",
            "confidence": "high"
          },
          {
            "text": "有仪式感。",
            "annotationRationale": "碎冰 + 薄荷装饰，Tiki 氛围。",
            "confidence": "medium"
          },
          {
            "text": "材料稍多。",
            "annotationRationale": "5 样配料 + 摇和，难度 3（全批唯一）。",
            "confidence": "medium"
          }
        ],
        "story": "Mai Tai 由 Victor Bergeron（Trader Vic）1944 年于加州 Oakland 创制，取名大溪地语「好/卓越」；以朗姆、库拉索、杏仁糖浆、青柠奠定 Tiki 经典。",
        "altText": "加少许黑朗姆漂浮更浓烈（夏威夷风）。",
        "collectionIds": [
          "classic_must"
        ],
        "barNotes": "IBA 用白朗姆 + 农副朗姆双拼，ingredient-catalog 仅通用 rum，合并为 rum 60 ml（不新增 rhum-agricole 以控规模）。difficulty 3 仅此一杯，满足「覆盖 3 仅用于复杂技法」。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-mai-tai",
          "src-diffords-mai-tai"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "saketini",
        "name": "清酒马天尼",
        "enName": "Saketini"
      },
      "classification": {
        "primaryBaseSpirit": "gin",
        "baseSpirits": [
          "gin",
          "sake"
        ],
        "category": "现代马天尼",
        "glass": "coupe"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "gin",
            "amount": {
              "quantityType": "exact",
              "value": 45,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "sake",
            "amount": {
              "quantityType": "exact",
              "value": 45,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "dry-vermouth",
            "amount": {
              "quantityType": "exact",
              "value": 10,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "搅拌杯加冰。",
          "倒入金酒、清酒、干味美思，搅拌约 25–30 秒至冷却。",
          "滤入冰镇马天尼杯（coupe），黄瓜片装饰。"
        ],
        "estimatedMinutes": 4,
        "difficulty": 2,
        "requiredTools": [
          "bar_spoon",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 3,
        "sweetness": 2,
        "sourness": 1,
        "bitterness": 2,
        "body": 3,
        "refreshment": 2,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "金酒 botanicals + 清酒米香 + 干味美思微苦，整体干爽、清酒带来柔和圆润；ABV ~20–23%。来源 Difford's/Epicurious 一致为 stir & strain 马天尼变体。",
          "confidence": "medium"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "quiet",
          "relax"
        ],
        "scenes": [
          "home",
          "after_meal"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "干爽沉静、米香柔和，适合居家慢饮与餐后；清酒赋予东方雅致，非派对向。",
          "confidence": "medium"
        }
      },
      "presentation": {
        "liquid": "sake",
        "colorHex": null,
        "quickFacts": [
          "约 4 分钟",
          "清酒 + 金酒",
          "干爽雅致"
        ],
        "servingTempC": null,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_41_saketini.svg",
          "sourceBatch": "03",
          "sourceSlot": "r2c2",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "清酒悄悄换掉了部分金酒，马天尼多了一层米的温柔——克制，但更有余味。",
        "reasons": [
          {
            "text": "比马天尼柔。",
            "annotationRationale": "清酒米香柔化金酒 botanicals，更易饮。",
            "confidence": "medium"
          },
          {
            "text": "搅拌就好。",
            "annotationRationale": "无需雪克，进阶/新手均可。",
            "confidence": "medium"
          },
          {
            "text": "独处刚好。",
            "annotationRationale": "干爽沉静，适配 quiet/after_meal。",
            "confidence": "low"
          }
        ],
        "story": "Saketini 是马天尼的清酒变体，最早见于 1988 年 Sardi's Bar Guide；以清酒替换部分味美思/基酒，向西方饮者介绍日本米酿的优雅。",
        "altText": "用伏特加替换金酒即成伏特加版 Saketini。",
        "collectionIds": [
          "flavor_explore"
        ],
        "barNotes": "基酒取 gin 派（Epicurious），primaryBaseSpirit=gin 贴合 martini 结构，baseSpirits 含 sake 以体现清酒贡献；本候选使 sake 覆盖 1→2（与 sake-sour 共同）。"
      },
      "provenance": {
        "recipeConfidence": "medium",
        "sources": [
          "src-diffords-saketini",
          "src-epicurious-saketini"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "vodka-martini",
        "name": "伏特加马天尼",
        "enName": "Vodka Martini"
      },
      "classification": {
        "primaryBaseSpirit": "vodka",
        "baseSpirits": [
          "vodka"
        ],
        "category": "经典马天尼",
        "glass": "coupe"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "vodka",
            "amount": {
              "quantityType": "exact",
              "value": 60,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "dry-vermouth",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "搅拌杯加冰。",
          "倒入伏特加、干味美思，搅拌约 30 秒至极冷。",
          "滤入冰镇马天尼杯（coupe），柠檬皮拧香装饰（或橄榄）。"
        ],
        "estimatedMinutes": 3,
        "difficulty": 2,
        "requiredTools": [
          "bar_spoon",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 4,
        "sweetness": 1,
        "sourness": 1,
        "bitterness": 2,
        "body": 3,
        "refreshment": 1,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "伏特加 + 极少干味美思，几乎无糖无酸、spirit-forward、极干；ABV ~28% 全批最高。来源 Difford's(Kangaroo)/Dan Murphy's 一致为 stir & strain。",
          "confidence": "medium"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "quiet",
          "relax"
        ],
        "scenes": [
          "home",
          "after_meal"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "极干、酒精感强、冷静克制，适合居家慢饮与餐后；非社交/户外向。",
          "confidence": "medium"
        }
      },
      "presentation": {
        "liquid": "clear",
        "colorHex": null,
        "quickFacts": [
          "约 3 分钟",
          "极干强酒",
          "伏特加基底"
        ],
        "servingTempC": null,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_42_vodka_martini.svg",
          "sourceBatch": "03",
          "sourceSlot": "r2c1",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "两样东西、一勺搅拌——伏特加马天尼把「少即是多」做到了底。",
        "reasons": [
          {
            "text": "干净利落。",
            "annotationRationale": "仅伏特加 + 微量味美思，极干。",
            "confidence": "medium"
          },
          {
            "text": "搅拌就成。",
            "annotationRationale": "无需雪克，新手友好。",
            "confidence": "medium"
          },
          {
            "text": "慢慢喝。",
            "annotationRationale": "ABV 高，适合 quiet/after_meal 小酌。",
            "confidence": "low"
          }
        ],
        "story": "Vodka Martini 在 1940 年代随伏特加入美而兴起，IBA 登记名为 Kangaroo；因 James Bond「shaken, not stirred」成为全球最知名的马天尼变体之一。",
        "altText": "想更干可仅用味美思涮杯（rinse）后倒掉。",
        "collectionIds": [
          "flavor_explore"
        ],
        "barNotes": "IBA 名 Kangaroo，民间通用 Vodka Martini；本候选 id 用 vodka-martini 以利识别。ABV ~28% 为全批最高，与 Negroni/Manhattan 共 3 杯强酒(4)。"
      },
      "provenance": {
        "recipeConfidence": "medium",
        "sources": [
          "src-diffords-kangaroo",
          "src-danmurphys-vodka-martini"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "sidecar",
        "name": "边车",
        "enName": "Sidecar"
      },
      "classification": {
        "primaryBaseSpirit": "brandy",
        "baseSpirits": [
          "brandy"
        ],
        "category": "经典鸡尾酒",
        "glass": "coupe"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "brandy",
            "amount": {
              "quantityType": "exact",
              "value": 50,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "triple-sec",
            "amount": {
              "quantityType": "exact",
              "value": 20,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "lemon-juice",
            "amount": {
              "quantityType": "exact",
              "value": 20,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "将白兰地、白橙皮酒（triple sec）、柠檬汁与冰倒入雪克杯。",
          "摇和约 10 秒至冰冷，过滤入冰镇蝶形杯。",
          "柠檬皮扭汁装饰即可。"
        ],
        "estimatedMinutes": 4,
        "difficulty": 2,
        "requiredTools": [
          "shaker",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 3,
        "sweetness": 2,
        "sourness": 3,
        "bitterness": 1,
        "body": 3,
        "refreshment": 3,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "白兰地基底（约 40% ABV）配橙酒与柠檬，成品 ABV 约 22–24%，属中酒精 → alcoholIntensity=3；橙酒带甜、柠檬平衡 → sweetness=2、sourness=3；摇和过滤酒体中等紧致 → body=3。参考 IBA/Difford 配方与标准 Sidecar 感官区间。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "happy",
          "lively"
        ],
        "scenes": [
          "party",
          "after_meal"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "干型、结构干净的经典，适合聚会小酌与餐后轻松收尾；柑橘与白兰地的圆润带来愉悦不腻的开心感。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "amber",
        "colorHex": null,
        "quickFacts": [
          "约 4 分钟出杯",
          "雪克摇和紧致口感",
          "白兰地干型经典"
        ],
        "servingTempC": 4,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_12_sidecar.svg",
          "sourceBatch": "02",
          "sourceSlot": "r2c1",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "白兰地被柠檬酸提亮，橙酒添甜香——结构干净、收尾利落的经典干型。",
        "reasons": [
          {
            "text": "白兰地打底，橙酒（triple sec）带来柑橘甜香，柠檬汁平衡整体。",
            "annotationRationale": "IBA/Difford 经典结构：白兰地 + 橙酒 + 柠檬汁。",
            "confidence": "high"
          },
          {
            "text": "雪克摇和后过滤入蝶形杯，酒体顺滑、口感紧致。",
            "annotationRationale": "requiredTools = shaker/strainer，摇和过滤。",
            "confidence": "high"
          },
          {
            "text": "约 4 分钟搞定，工具只需雪克杯与滤网。",
            "annotationRationale": "estimatedMinutes=4。",
            "confidence": "high"
          }
        ],
        "story": "公认源于一战末期巴黎丽兹酒店，以军用侧车（sidecar）命名；后由 IBA 收入官方名录，是「干型白兰地鸡尾酒」的代表。",
        "altText": "想要更柔？把柠檬汁加到 25ml 会更偏酸；偏好更甜可增橙酒到 25ml。",
        "collectionIds": [
          "classic_must"
        ]
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-sidecar",
          "src-wiki-sidecar"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "brandy-alexander",
        "name": "白兰地亚历山大",
        "enName": "Brandy Alexander"
      },
      "classification": {
        "primaryBaseSpirit": "brandy",
        "baseSpirits": [
          "brandy"
        ],
        "category": "经典鸡尾酒",
        "glass": "coupe"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "brandy",
            "amount": {
              "quantityType": "exact",
              "value": 30,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "creme-de-cacao",
            "amount": {
              "quantityType": "exact",
              "value": 30,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "cream",
            "amount": {
              "quantityType": "exact",
              "value": 30,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "将白兰地、白可可酒（crème de cacao）、鲜奶油与冰倒入雪克杯。",
          "摇和约 10 秒至绵密，过滤入冰镇蝶形杯。",
          "表面现磨少许肉豆蔻作装饰。"
        ],
        "estimatedMinutes": 4,
        "difficulty": 2,
        "requiredTools": [
          "shaker",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 3,
        "sweetness": 4,
        "sourness": 1,
        "bitterness": 1,
        "body": 4,
        "refreshment": 2,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "白兰地 + 可可酒 + 鲜奶油，奶油与可可主导甜感 → sweetness=4；几乎无酸 → sourness=1；奶油带来饱满酒体 → body=4；酒精被奶油柔化 → alcoholIntensity=3。参考 IBA/Difford 经典甜酒区间。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "relax",
          "happy"
        ],
        "scenes": [
          "home",
          "after_meal"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "丝绒甜酒，餐后或独处放松时最对味，甜口不刺激。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "amber",
        "colorHex": null,
        "quickFacts": [
          "约 4 分钟出杯",
          "鲜奶油绵密口感",
          "巧克力甜香"
        ],
        "servingTempC": 4,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_13_brandy_alexander.svg",
          "sourceBatch": "02",
          "sourceSlot": "r2c2",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "白兰地、可可利口酒与鲜奶油摇出一杯丝绒般顺滑的甜酒，像液体版的提拉米苏。",
        "reasons": [
          {
            "text": "白兰地 + 白可可酒（crème de cacao）给巧克力香，鲜奶油带来绵密口感。",
            "annotationRationale": "配方结构：白兰地 + 可可酒 + 奶油。",
            "confidence": "high"
          },
          {
            "text": "摇和过滤入蝶形杯，表面现磨肉豆蔻提香。",
            "annotationRationale": "requiredTools = shaker/strainer。",
            "confidence": "high"
          },
          {
            "text": "餐后小酌的甜口酒，酒精感被奶油柔化。",
            "annotationRationale": "奶油稀释酒精感知，sensory alcoholIntensity=3。",
            "confidence": "high"
          }
        ],
        "story": "20 世纪初流行于美国，常作为餐后甜酒；名字据称为纪念一位名为 Alexander 的名人而改。",
        "altText": "更轻盈可减到 20ml 奶油；想无酒精版用巧克力奶替代白兰地与可可酒（非原版）。",
        "collectionIds": [
          "flavor_explore"
        ]
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-brandy-alexander",
          "src-wiki-brandy-alexander"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "vieux-carre",
        "name": "老广场",
        "enName": "Vieux Carré"
      },
      "classification": {
        "primaryBaseSpirit": "brandy",
        "baseSpirits": [
          "brandy",
          "whiskey"
        ],
        "category": "经典鸡尾酒",
        "glass": "rocks"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "brandy",
            "amount": {
              "quantityType": "exact",
              "value": 30,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "whiskey",
            "amount": {
              "quantityType": "exact",
              "value": 30,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "sweet-vermouth",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "benedictine",
            "amount": {
              "quantityType": "exact",
              "value": 10,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "angostura-bitters",
            "amount": {
              "quantityType": "dash",
              "value": 2,
              "unit": "drop"
            },
            "optional": false
          }
        ],
        "steps": [
          "将白兰地、威士忌、红味美思、廊酒（bénédictine）、安高天娜苦精与冰倒入搅拌杯。",
          "用吧勺（bar spoon）搅拌约 20 秒至充分冷却。",
          "过滤入加冰岩石杯，柠檬皮扭汁装饰。"
        ],
        "estimatedMinutes": 5,
        "difficulty": 2,
        "requiredTools": [
          "bar_spoon",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 4,
        "sweetness": 3,
        "sourness": 1,
        "bitterness": 2,
        "body": 4,
        "refreshment": 2,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "双基酒（白兰地 + 威士忌）合计约 60ml 烈酒 → alcoholIntensity=4；红味美思与廊酒给中等甜与草本苦 → sweetness=3、bitterness=2；搅拌不过度稀释，酒体饱满 → body=4。参考 IBA/Difford 配方。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "relax",
          "quiet"
        ],
        "scenes": [
          "home",
          "after_meal"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "复杂、草本甜香、烈感明显，适合独处慢饮与餐后进阶小酌。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "amber",
        "colorHex": null,
        "quickFacts": [
          "约 5 分钟出杯",
          "吧勺搅拌不过度稀释",
          "双基酒复杂结构"
        ],
        "servingTempC": 4,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_14_vieux_carre.svg",
          "sourceBatch": "02",
          "sourceSlot": "r2c3",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "白兰地、黑麦与廊酒搅拌交融，草本甜香裹着烈感——曼哈顿的复杂表亲。",
        "reasons": [
          {
            "text": "白兰地 + 威士忌双基酒，廊酒（bénédictine）添草本蜜香。",
            "annotationRationale": "baseSpirits=[brandy,whiskey]，含廊酒。",
            "confidence": "high"
          },
          {
            "text": "细搅拌匀不过度稀释，过滤入加冰岩石杯。",
            "annotationRationale": "requiredTools = bar_spoon/strainer（特别工具）。",
            "confidence": "high"
          },
          {
            "text": "风味进阶向，适合想从经典迈向复杂的人。",
            "annotationRationale": "复合基酒 + 草本利口酒，复杂度高。",
            "confidence": "high"
          }
        ],
        "story": "1930 年代诞生于新奥尔良 Roosevelt Hotel 的 Carousel Bar，Vieux Carré 即法语「老广场」，指新奥尔良法国区。",
        "altText": "偏好更干可减甜苦艾酒到 15ml；廊酒不可替代，它是草本灵魂。",
        "collectionIds": [
          "classic_must"
        ]
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-vieux-carre",
          "src-wiki-vieux-carre"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "aviation",
        "name": "航空",
        "enName": "Aviation"
      },
      "classification": {
        "primaryBaseSpirit": "gin",
        "baseSpirits": [
          "gin"
        ],
        "category": "经典鸡尾酒",
        "glass": "coupe"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "gin",
            "amount": {
              "quantityType": "exact",
              "value": 45,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "lemon-juice",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "maraschino",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "creme-de-violette",
            "amount": {
              "quantityType": "exact",
              "value": 10,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "将金酒、柠檬汁、马拉斯奇诺樱桃酒、紫罗兰利口酒与冰倒入雪克杯。",
          "摇和约 10 秒，过滤入冰镇蝶形杯。",
          "以一颗樱桃装饰。"
        ],
        "estimatedMinutes": 4,
        "difficulty": 2,
        "requiredTools": [
          "shaker",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 3,
        "sweetness": 2,
        "sourness": 3,
        "bitterness": 1,
        "body": 3,
        "refreshment": 3,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "金酒（约 40% ABV）45ml 配柠檬与樱桃酒 → alcoholIntensity=3；紫罗兰利口酒微甜、柠檬给酸 → sweetness=2、sourness=3；摇和酒体中等 → body=3。参考 IBA/Difford 经典花香配方。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "happy",
          "relax"
        ],
        "scenes": [
          "party",
          "home"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "淡紫花香、优雅复古，适合聚会与居家轻松小酌，颜值党友好。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "berry",
        "colorHex": null,
        "quickFacts": [
          "约 4 分钟出杯",
          "紫罗兰利口酒染花香色",
          "百年经典"
        ],
        "servingTempC": 4,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_15_aviation.svg",
          "sourceBatch": "02",
          "sourceSlot": "r1c3",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "金酒杜松子香染上紫罗兰花香，樱桃利口酒添甜——淡紫复古优雅。",
        "reasons": [
          {
            "text": "金酒为骨，紫罗兰利口酒（crème de violette）给淡紫与花香。",
            "annotationRationale": "配方含紫罗兰利口酒，决定颜色与花香。",
            "confidence": "high"
          },
          {
            "text": "马拉斯奇诺樱桃酒添果核甜，柠檬汁收尾清爽。",
            "annotationRationale": "maraschino + lemon-juice 平衡。",
            "confidence": "high"
          },
          {
            "text": "百年历史的经典，颜值党与花香爱好者首选。",
            "annotationRationale": "1916 年 Hugo Ensslin 首创。",
            "confidence": "high"
          }
        ],
        "story": "约 1916 年由纽约 bartender Hugo Ensslin 首创，是早期「花香鸡尾酒」的代表之一。",
        "altText": "没有紫罗兰利口酒会失去灵魂色；可减半到 7ml 避免过粉。",
        "collectionIds": [
          "classic_must"
        ]
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-aviation",
          "src-wiki-aviation"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "french-75",
        "name": "法兰西75",
        "enName": "French 75"
      },
      "classification": {
        "primaryBaseSpirit": "gin",
        "baseSpirits": [
          "gin"
        ],
        "category": "经典鸡尾酒",
        "glass": "coupe"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "gin",
            "amount": {
              "quantityType": "exact",
              "value": 30,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "lemon-juice",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "simple-syrup",
            "amount": {
              "quantityType": "exact",
              "value": 10,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "champagne",
            "amount": {
              "quantityType": "exact",
              "value": 60,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "将金酒、柠檬汁、糖浆与冰倒入雪克杯摇和约 10 秒。",
          "过滤入冰镇蝶形杯，缓缓补满香槟。",
          "柠檬皮扭汁装饰。"
        ],
        "estimatedMinutes": 4,
        "difficulty": 2,
        "requiredTools": [
          "shaker",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 3,
        "sweetness": 2,
        "sourness": 3,
        "bitterness": 1,
        "body": 2,
        "refreshment": 4,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "金酒 30ml 被大量香槟稀释 → 成品 ABV 约 12–14% → alcoholIntensity=3；柠檬酸突出、糖浆微甜 → sourness=3、sweetness=2；香槟气泡带来高清爽 → refreshment=4、body=2。参考 IBA/Difford 起泡配方。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "happy",
          "lively"
        ],
        "scenes": [
          "party",
          "outdoor"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "气泡庆祝感强，适合派对开场与户外微醺小酌。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "citrus",
        "colorHex": null,
        "quickFacts": [
          "约 4 分钟出杯",
          "香槟补满气泡",
          "庆祝感起泡酒"
        ],
        "servingTempC": 6,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_16_french_75.svg",
          "sourceBatch": "01",
          "sourceSlot": "r2c2",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "金酒与柠檬的酸爽被香槟托起，气泡在杯口跳跃——一杯庆祝感的起泡鸡尾酒。",
        "reasons": [
          {
            "text": "金酒 + 柠檬 + 糖浆打底，最后补满香槟。",
            "annotationRationale": "结构：金酒 + 柠檬 + 糖浆 + 香槟。",
            "confidence": "high"
          },
          {
            "text": "雪克摇和后过滤入蝶形杯，气泡带来轻盈口感。",
            "annotationRationale": "requiredTools = shaker/strainer。",
            "confidence": "high"
          },
          {
            "text": "派对开场或户外小酌都合适，微醺不醉。",
            "annotationRationale": "低酒精长饮，scenes=party/outdoor。",
            "confidence": "high"
          }
        ],
        "story": "一战期间由巴黎 Harry's New York Bar 调酒师创制，以法国 75mm 火炮命名，喻其「后劲十足」。",
        "altText": "无香槟可用普罗塞克等起泡酒替代；想更干减糖浆到 5ml。",
        "collectionIds": [
          "flavor_explore"
        ]
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-french-75",
          "src-wiki-french-75"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "boulevardier",
        "name": "林荫大道",
        "enName": "Boulevardier"
      },
      "classification": {
        "primaryBaseSpirit": "whiskey",
        "baseSpirits": [
          "whiskey"
        ],
        "category": "经典鸡尾酒",
        "glass": "rocks"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "whiskey",
            "amount": {
              "quantityType": "exact",
              "value": 30,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "campari",
            "amount": {
              "quantityType": "exact",
              "value": 30,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "sweet-vermouth",
            "amount": {
              "quantityType": "exact",
              "value": 30,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "将威士忌、金巴利（Campari）、红味美思与冰倒入搅拌杯。",
          "用吧勺搅拌约 20 秒至冷却，过滤入加冰岩石杯。",
          "橙皮扭汁装饰。"
        ],
        "estimatedMinutes": 4,
        "difficulty": 2,
        "requiredTools": [
          "bar_spoon",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 4,
        "sweetness": 3,
        "sourness": 1,
        "bitterness": 4,
        "body": 4,
        "refreshment": 2,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "威士忌 30ml + 金巴利 30ml 苦橙主导 → alcoholIntensity=4、bitterness=4（金巴利标志性苦）；红味美思给中等甜 → sweetness=3；搅拌酒体饱满 → body=4。参考 IBA/Difford Negroni 家族配方。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "relax",
          "quiet"
        ],
        "scenes": [
          "home",
          "after_meal"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "苦甜平衡、烈感明显，适合居家慢饮与餐后进阶小酌。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "bitter",
        "colorHex": null,
        "quickFacts": [
          "约 4 分钟出杯",
          "吧勺搅拌",
          "金巴利苦甜红"
        ],
        "servingTempC": 4,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_17_boulevardier.svg",
          "sourceBatch": "02",
          "sourceSlot": "r2c4",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "威士忌金巴利红味美思苦甜交织——红色经典，Negroni威士忌版。",
        "reasons": [
          {
            "text": "威士忌替代金酒，金巴利（Campari）给标志性苦橙红。",
            "annotationRationale": "Boulevardier = Negroni 的威士忌变体。",
            "confidence": "high"
          },
          {
            "text": "搅拌不过度稀释，过滤入加冰岩石杯，橙皮增香。",
            "annotationRationale": "requiredTools = bar_spoon/strainer。",
            "confidence": "high"
          },
          {
            "text": "苦甜平衡好，适合想进阶经典的人。",
            "annotationRationale": "bitterness=4、sweetness=3，平衡向苦。",
            "confidence": "high"
          }
        ],
        "story": "1920 年代由旅法美国人 Erskine Gwynne 在巴黎创办的杂志《Boulevardier》得名，是 Negroni 的威士忌变体。",
        "altText": "偏好更烈可升到 45ml 威士忌；怕苦减金巴利到 20ml 并增味美思。",
        "collectionIds": [
          "classic_must"
        ]
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-boulevardier",
          "src-wiki-boulevardier"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "mint-julep",
        "name": "薄荷茱莉普",
        "enName": "Mint Julep"
      },
      "classification": {
        "primaryBaseSpirit": "whiskey",
        "baseSpirits": [
          "whiskey"
        ],
        "category": "经典鸡尾酒",
        "glass": "highball"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "whiskey",
            "amount": {
              "quantityType": "exact",
              "value": 60,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "mint-leaf",
            "amount": {
              "quantityType": "count",
              "value": 8,
              "unit": "leaf"
            },
            "optional": false
          },
          {
            "ingredientId": "sugar-cube",
            "amount": {
              "quantityType": "count",
              "value": 1,
              "unit": "cube"
            },
            "optional": false
          },
          {
            "ingredientId": "water",
            "amount": {
              "quantityType": "to_top_up",
              "value": null,
              "unit": null,
              "text": "少量水"
            },
            "optional": false
          }
        ],
        "steps": [
          "杯中放入薄荷叶与糖块，用捣棒（muddler）轻碾出薄荷香。",
          "加碎冰与威士忌，搅匀至杯壁结霜。",
          "补满碎冰，薄荷枝装饰。"
        ],
        "estimatedMinutes": 5,
        "difficulty": 2,
        "requiredTools": [
          "muddler"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 3,
        "sweetness": 3,
        "sourness": 1,
        "bitterness": 1,
        "body": 3,
        "refreshment": 4,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "威士忌 60ml 被大量碎冰与薄荷稀释 → alcoholIntensity=3；糖块给甜、薄荷清凉 → sweetness=3、refreshment=4；无酸 → sourness=1。参考 IBA/Difford 经典南方配方。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "relax",
          "happy"
        ],
        "scenes": [
          "outdoor",
          "party"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "清凉、夏日、社交，适合户外聚会与轻松庆祝。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "grass",
        "colorHex": null,
        "quickFacts": [
          "约 5 分钟出杯",
          "捣棒碾薄荷是灵魂",
          "肯塔基德比官方杯"
        ],
        "servingTempC": 0,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_18_mint_julep.svg",
          "sourceBatch": "07",
          "sourceSlot": "r2c1",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "波本威士忌浇在碾碎薄荷与碎冰上，清凉直冲头顶——肯塔基德比的官方杯。",
        "reasons": [
          {
            "text": "威士忌 + 碾碎薄荷 + 糖，碎冰堆出清凉结构。",
            "annotationRationale": "配方：威士忌 + 薄荷 + 糖 + 碎冰。",
            "confidence": "high"
          },
          {
            "text": "用捣棒（muddler）轻碾薄荷释香，是这杯的灵魂步骤。",
            "annotationRationale": "requiredTools = muddler（特别工具）。",
            "confidence": "high"
          },
          {
            "text": "夏日户外、聚会的清爽长饮。",
            "annotationRationale": "高清爽、低酒精感，scenes=outdoor/party。",
            "confidence": "high"
          }
        ],
        "story": "美国南方经典，19 世纪起流行；自 1938 年起成为肯塔基德比（Kentucky Derby）的招牌饮品。",
        "altText": "可换波本为黑麦威士忌更辛香；薄荷要轻碾出香不要苦。",
        "collectionIds": [
          "light_fresh"
        ]
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-mint-julep",
          "src-wiki-mint-julep"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "dark-n-stormy",
        "name": "黑暗风暴",
        "enName": "Dark 'n' Stormy"
      },
      "classification": {
        "primaryBaseSpirit": "rum",
        "baseSpirits": [
          "rum"
        ],
        "category": "经典鸡尾酒",
        "glass": "highball"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "dark-rum",
            "amount": {
              "quantityType": "exact",
              "value": 60,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "lime-juice",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "ginger-beer",
            "amount": {
              "quantityType": "to_top_up",
              "value": null,
              "unit": null,
              "text": "姜汁汽水补满"
            },
            "optional": false
          }
        ],
        "steps": [
          "高杯装满冰，倒入深色朗姆与青柠汁。",
          "缓缓补满姜汁汽水，轻轻提拉混合。",
          "青柠角装饰。"
        ],
        "estimatedMinutes": 3,
        "difficulty": 1,
        "requiredTools": []
      },
      "sensoryProfile": {
        "alcoholIntensity": 3,
        "sweetness": 3,
        "sourness": 2,
        "bitterness": 1,
        "body": 3,
        "refreshment": 4,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "深色朗姆 60ml 配大量姜汽水 → alcoholIntensity=3；姜汽水带甜与姜辣、青柠给酸 → sweetness=3、sourness=2；气泡高清爽 → refreshment=4。参考 IBA/Difford 百慕大国饮配方。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "happy",
          "lively"
        ],
        "scenes": [
          "outdoor",
          "party"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "气泡、姜辣、清爽，新手友好，夏日户外与聚会首选。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "ginger",
        "colorHex": null,
        "quickFacts": [
          "约 3 分钟出杯",
          "直调无需工具",
          "姜汁气泡清爽"
        ],
        "servingTempC": 2,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_19_dark_n_stormy.svg",
          "sourceBatch": "05",
          "sourceSlot": "r1c3",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "深色朗姆甘香被姜汁气泡顶起，青柠一挤——黑云压顶的清爽气泡酒。",
        "reasons": [
          {
            "text": "深色朗姆 + 青柠 + 姜汁汽水补满，直调无需工具。",
            "annotationRationale": "requiredTools=[]（直调可做）。",
            "confidence": "high"
          },
          {
            "text": "气泡与姜辣带来醒神口感，约 3 分钟出杯。",
            "annotationRationale": "estimatedMinutes=3，姜汽水气泡。",
            "confidence": "high"
          },
          {
            "text": "新手友好、夏日户外首选。",
            "annotationRationale": "直调 + 高清爽，scenes=outdoor/party。",
            "confidence": "high"
          }
        ],
        "story": "源自百慕大，是当地国饮之一；名字形容深色朗姆在姜汽水中如风暴乌云。",
        "altText": "用白朗姆会失其名；姜汁汽水要足气泡才起「风暴」感。",
        "collectionIds": [
          "light_fresh"
        ]
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-dark-n-stormy",
          "src-wiki-dark-n-stormy"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "pina-colada",
        "name": "椰林飘香",
        "enName": "Piña Colada"
      },
      "classification": {
        "primaryBaseSpirit": "rum",
        "baseSpirits": [
          "rum"
        ],
        "category": "经典鸡尾酒",
        "glass": "highball"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "rum",
            "amount": {
              "quantityType": "exact",
              "value": 45,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "coconut-cream",
            "amount": {
              "quantityType": "exact",
              "value": 30,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "pineapple-juice",
            "amount": {
              "quantityType": "exact",
              "value": 90,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "将朗姆、椰浆、菠萝汁与冰倒入雪克杯。",
          "摇和约 10 秒至绵密，倒入杯中。",
          "菠萝块装饰。"
        ],
        "estimatedMinutes": 5,
        "difficulty": 2,
        "requiredTools": [
          "shaker"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 2,
        "sweetness": 4,
        "sourness": 1,
        "bitterness": 1,
        "body": 4,
        "refreshment": 4,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "朗姆 45ml 被大量椰浆与菠萝汁稀释 → alcoholIntensity=2；椰甜果甜明显 → sweetness=4；菠萝微酸 → sourness=1；椰浆带来饱满口感 → body=4、refreshment=4。参考 IBA/Difford 波多黎各国饮配方。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "happy",
          "relax"
        ],
        "scenes": [
          "outdoor",
          "party"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "热带、甜美、度假感，适合户外聚会与放松氛围。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "tropical",
        "colorHex": null,
        "quickFacts": [
          "约 5 分钟出杯",
          "椰香果甜",
          "热带海岛风"
        ],
        "servingTempC": 2,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_20_pina_colada.svg",
          "sourceBatch": "01",
          "sourceSlot": "r1c2",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "朗姆、椰浆与菠萝汁摇出一杯热带海岛风，像在杯里度假。",
        "reasons": [
          {
            "text": "朗姆 + 椰浆 + 菠萝汁，椰香果甜明显。",
            "annotationRationale": "配方：朗姆 + 椰浆 + 菠萝汁。",
            "confidence": "high"
          },
          {
            "text": "摇和出绵密口感，菠萝块点缀。",
            "annotationRationale": "requiredTools = shaker（摇合制作）。",
            "confidence": "high"
          },
          {
            "text": "户外聚会、想「假装在海边」时最对味。",
            "annotationRationale": "热带甜饮，scenes=outdoor/party。",
            "confidence": "high"
          }
        ],
        "story": "1960 年代波多黎各圣胡安的 Caribe Hilton 调酒师创制，现被视为波多黎各国饮。",
        "altText": "无椰浆可用椰奶，但口感会变稀；加一勺椰丝更浓。",
        "collectionIds": [
          "light_fresh"
        ]
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-pina-colada",
          "src-wiki-pina-colada"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "espresso-martini",
        "name": "意式浓缩马天尼",
        "enName": "Espresso Martini"
      },
      "classification": {
        "primaryBaseSpirit": "vodka",
        "baseSpirits": [
          "vodka"
        ],
        "category": "经典鸡尾酒",
        "glass": "coupe"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "vodka",
            "amount": {
              "quantityType": "exact",
              "value": 50,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "coffee-liqueur",
            "amount": {
              "quantityType": "exact",
              "value": 20,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "espresso",
            "amount": {
              "quantityType": "exact",
              "value": 30,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "simple-syrup",
            "amount": {
              "quantityType": "exact",
              "value": 10,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "将伏特加、咖啡利口酒、浓缩咖啡、糖浆与冰倒入雪克杯。",
          "大力摇和约 15 秒打出绵密泡沫，过滤入冰镇蝶形杯。",
          "表面放三颗咖啡豆装饰。"
        ],
        "estimatedMinutes": 5,
        "difficulty": 2,
        "requiredTools": [
          "shaker",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 4,
        "sweetness": 3,
        "sourness": 1,
        "bitterness": 4,
        "body": 4,
        "refreshment": 2,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "伏特加 50ml + 咖啡利口酒 20ml → alcoholIntensity=4；浓缩咖啡主导苦 → bitterness=4；糖浆微甜 → sweetness=3；摇和泡沫酒体饱满 → body=4。参考 IBA/Difford 经典咖啡配方。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "lively",
          "happy"
        ],
        "scenes": [
          "party",
          "after_meal"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "提神、咖啡香、微醺，适合派对深夜与餐后收尾。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "amber",
        "colorHex": null,
        "quickFacts": [
          "约 5 分钟出杯",
          "大力摇出咖啡泡沫",
          "提神不甜腻"
        ],
        "servingTempC": 4,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_21_espresso_martini.svg",
          "sourceBatch": "03",
          "sourceSlot": "r1c1",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "伏特加与浓缩咖啡摇出绵密泡沫，一口下去提神又微醺——夜场的醒神收尾酒。",
        "reasons": [
          {
            "text": "伏特加 + 咖啡利口酒 + 浓缩咖啡，咖啡苦香主导。",
            "annotationRationale": "配方：伏特加 + 咖啡利口酒 + 浓缩咖啡。",
            "confidence": "high"
          },
          {
            "text": "大力摇和打出顶层泡沫，三颗咖啡豆点缀。",
            "annotationRationale": "requiredTools = shaker/strainer。",
            "confidence": "high"
          },
          {
            "text": "餐后或派对深夜，提神不甜腻。",
            "annotationRationale": "咖啡苦香，scenes=party/after_meal。",
            "confidence": "high"
          }
        ],
        "story": "1980 年代由伦敦 bartender Dick Bradsell 为求「能让我清醒的酒」而创制。",
        "altText": "用冷萃替代浓缩也可；想更甜加 5ml 糖浆。",
        "collectionIds": [
          "flavor_explore"
        ]
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-espresso-martini",
          "src-wiki-espresso-martini"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "bloody-mary",
        "name": "血腥玛丽",
        "enName": "Bloody Mary"
      },
      "classification": {
        "primaryBaseSpirit": "vodka",
        "baseSpirits": [
          "vodka"
        ],
        "category": "经典鸡尾酒",
        "glass": "highball"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "vodka",
            "amount": {
              "quantityType": "exact",
              "value": 45,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "tomato-juice",
            "amount": {
              "quantityType": "exact",
              "value": 120,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "lime-juice",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "高杯装满冰，倒入伏特加、番茄汁、青柠汁。",
          "按口味加现磨黑胡椒、盐与辣酱，搅匀。",
          "芹菜杆与柠檬装饰。"
        ],
        "estimatedMinutes": 4,
        "difficulty": 1,
        "requiredTools": []
      },
      "sensoryProfile": {
        "alcoholIntensity": 3,
        "sweetness": 2,
        "sourness": 2,
        "bitterness": 2,
        "body": 3,
        "refreshment": 3,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "伏特加 45ml 被大量番茄汁稀释 → alcoholIntensity=3；番茄咸鲜带酸 → sourness=2、bitterness=2（来自胡椒/辣酱）；整体中等酒体与清爽 → body=3、refreshment=3。参考 IBA/Difford 早午餐配方。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "lively",
          "happy"
        ],
        "scenes": [
          "home",
          "party",
          "outdoor"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "咸鲜、解腻、丰俭由人，适合早午餐与聚会。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "amber",
        "colorHex": null,
        "quickFacts": [
          "约 4 分钟出杯",
          "直调无需工具",
          "咸鲜液体沙拉"
        ],
        "servingTempC": 4,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_22_bloody_mary.svg",
          "sourceBatch": "05",
          "sourceSlot": "r2c2",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "伏特加撞上番茄汁，咸鲜里带酸辣——一杯能当早午餐的「液体沙拉」。",
        "reasons": [
          {
            "text": "伏特加 + 番茄汁 + 青柠，直调后按口味加胡椒辣酱。",
            "annotationRationale": "requiredTools=[]（直调可做）。",
            "confidence": "high"
          },
          {
            "text": "无需工具，约 4 分钟，丰俭由人。",
            "annotationRationale": "estimatedMinutes=4，调味自由。",
            "confidence": "high"
          },
          {
            "text": "早午餐、聚会解腻都合适。",
            "annotationRationale": "咸鲜解腻，scenes=home/party/outdoor。",
            "confidence": "high"
          }
        ],
        "story": "1920 年代巴黎「血腥玛丽」酒吧成名，后以多种变体（如 Caesar）流行全球，常配早午餐。",
        "altText": "辣度自调；加一根芹菜既装饰又解腻。",
        "collectionIds": [
          "flavor_explore"
        ]
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-bloody-mary",
          "src-wiki-bloody-mary"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "tequila-sunrise",
        "name": "龙舌兰日出",
        "enName": "Tequila Sunrise"
      },
      "classification": {
        "primaryBaseSpirit": "tequila",
        "baseSpirits": [
          "tequila"
        ],
        "category": "经典鸡尾酒",
        "glass": "highball"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "tequila",
            "amount": {
              "quantityType": "exact",
              "value": 45,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "orange-juice",
            "amount": {
              "quantityType": "exact",
              "value": 90,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "grenadine",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "高杯装冰，倒入龙舌兰与橙汁轻搅。",
          "沿杯壁缓缓倒入石榴糖浆，使其沉底形成渐层。",
          "橙片装饰。"
        ],
        "estimatedMinutes": 3,
        "difficulty": 1,
        "requiredTools": []
      },
      "sensoryProfile": {
        "alcoholIntensity": 2,
        "sweetness": 3,
        "sourness": 2,
        "bitterness": 1,
        "body": 2,
        "refreshment": 4,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "龙舌兰 45ml 被大量橙汁稀释 → alcoholIntensity=2；橙汁甜、石榴糖浆增甜 → sweetness=3；橙微酸 → sourness=2；长饮高清爽 → refreshment=4、body=2。参考 IBA/Difford 经典特饮配方。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "happy",
          "relax"
        ],
        "scenes": [
          "outdoor",
          "party"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "甜美、好看、易饮，适合户外聚会与轻松微醺。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "citrus",
        "colorHex": null,
        "quickFacts": [
          "约 3 分钟出杯",
          "直调无工具",
          "日出渐层颜值高"
        ],
        "servingTempC": 2,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_23_tequila_sunrise.svg",
          "sourceBatch": "05",
          "sourceSlot": "r2c3",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "龙舌兰注入橙汁，石榴糖浆沉底晕开如日出——一杯甜美好看的入门特饮。",
        "reasons": [
          {
            "text": "龙舌兰 + 橙汁打底，石榴糖浆沿杯壁沉底形成渐层。",
            "annotationRationale": "配方：龙舌兰 + 橙汁 + 石榴糖浆。",
            "confidence": "high"
          },
          {
            "text": "直调无工具，约 3 分钟，颜值高。",
            "annotationRationale": "requiredTools=[]（直调可做），estimatedMinutes=3。",
            "confidence": "high"
          },
          {
            "text": "户外聚会、想微甜易饮时首选。",
            "annotationRationale": "甜美易饮，scenes=outdoor/party。",
            "confidence": "high"
          }
        ],
        "story": "1970 年代因电影《电台司令》与歌手 Jimmy Buffett 走红，名字来自糖浆渐层如日出。",
        "altText": "倒糖浆要慢才出日出；想更酸加 15ml 青柠。",
        "collectionIds": [
          "light_fresh"
        ]
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-tequila-sunrise",
          "src-wiki-tequila-sunrise"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "screwdriver",
        "name": "螺丝刀",
        "enName": "Screwdriver"
      },
      "classification": {
        "primaryBaseSpirit": "vodka",
        "baseSpirits": [
          "vodka"
        ],
        "category": "经典鸡尾酒",
        "glass": "highball"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "vodka",
            "amount": {
              "quantityType": "exact",
              "value": 45,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "orange-juice",
            "amount": {
              "quantityType": "exact",
              "value": 90,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "高杯装满冰，倒入伏特加与橙汁。",
          "轻轻提拉混合均匀。",
          "橙片装饰。"
        ],
        "estimatedMinutes": 3,
        "difficulty": 1,
        "requiredTools": []
      },
      "sensoryProfile": {
        "alcoholIntensity": 2,
        "sweetness": 3,
        "sourness": 2,
        "bitterness": 1,
        "body": 2,
        "refreshment": 4,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "伏特加 45ml 被大量橙汁稀释 → alcoholIntensity=2；橙汁甜、微酸 → sweetness=3、sourness=2；长饮高清爽 → refreshment=4、body=2。参考常见 1:2 伏特加橙汁特饮区间。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "happy",
          "relax"
        ],
        "scenes": [
          "outdoor",
          "party",
          "home"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "简单、清爽、人人会做，新手第一杯与户外聚会保险选项。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "citrus",
        "colorHex": null,
        "quickFacts": [
          "约 3 分钟出杯",
          "直调无工具",
          "橙香清爽易饮"
        ],
        "servingTempC": 2,
        "glassVolumeMl": null,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_43_screwdriver.svg",
          "sourceBatch": "06",
          "sourceSlot": "r1c4",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "伏特加与橙汁一搅，简单到近乎作弊——一杯人人都会的轻松特饮。",
        "reasons": [
          {
            "text": "伏特加 + 橙汁直调，无需任何工具。",
            "annotationRationale": "requiredTools=[]（直调可做）。",
            "confidence": "high"
          },
          {
            "text": "约 3 分钟，橙香清爽、微甜易饮。",
            "annotationRationale": "estimatedMinutes=3，长饮。",
            "confidence": "high"
          },
          {
            "text": "新手第一杯、户外聚会的保险选项。",
            "annotationRationale": "直调 + 高清爽，scenes=outdoor/party/home。",
            "confidence": "high"
          }
        ],
        "story": "名字由来众说纷纭，一说源自 1940 年代美国工人用螺丝刀（screwdriver）搅拌而得名。",
        "altText": "想更酸加青柠；换桃汁即成 Fuzzy Navel 的近亲。",
        "collectionIds": [
          "light_fresh"
        ]
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-screwdriver",
          "src-wiki-screwdriver"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "gimlet",
        "name": "金酒莱姆",
        "enName": "Gimlet"
      },
      "classification": {
        "primaryBaseSpirit": "gin",
        "baseSpirits": [
          "gin"
        ],
        "category": "经典酸酒",
        "glass": "coupe"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "gin",
            "amount": {
              "quantityType": "exact",
              "value": 60,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "lime-juice",
            "amount": {
              "quantityType": "exact",
              "value": 30,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "simple-syrup",
            "amount": {
              "quantityType": "exact",
              "value": 10,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "摇酒壶加冰，倒入金酒、青柠汁与糖浆。",
          "摇匀至外层结霜。",
          "滤入冰镇鸡尾酒杯，柠檬皮装饰。"
        ],
        "estimatedMinutes": 4,
        "difficulty": 1,
        "requiredTools": [
          "shaker",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 4,
        "sweetness": 2,
        "sourness": 4,
        "bitterness": 1,
        "body": 2,
        "refreshment": 3,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "金酒 60ml + 青柠汁 30ml 的酸酒结构，酸感主导、酒感中等偏强。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "relax",
          "happy"
        ],
        "scenes": [
          "home",
          "party"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "酸酒易饮、开胃，居家小酌与聚会前都可以。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "citrus",
        "colorHex": null,
        "quickFacts": [
          "约 22% 酒精度",
          "4 分钟",
          "柑橘酸酒"
        ],
        "servingTempC": null,
        "glassVolumeMl": 120,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_44_gimlet.svg",
          "sourceBatch": "07",
          "sourceSlot": "r1c1",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "金酒与青柠的极简对话，酸得干净、收得利落。",
        "reasons": [
          {
            "text": "只有三样，摇出来就是一杯教科书级酸酒。",
            "annotationRationale": "gin+lime+syrup 经典酸酒三角",
            "confidence": "high"
          },
          {
            "text": "青柠的酸把金酒的植物香托起来。",
            "annotationRationale": "柑橘酸提升香气层次",
            "confidence": "high"
          }
        ],
        "story": "Gimlet 的起源说法不一，常见版本是 19 世纪英国海军为预防坏血病而将青柠汁与金酒混饮，后来演变为酒吧经典酸酒。",
        "altText": "用玫瑰青柠糖浆即最传统的英式 Gimlet。",
        "collectionIds": [
          "light_fresh"
        ],
        "barNotes": "传统配方用 Rose’s 青柠糖浆；用鲜青柠汁更清新，糖浆量可微调。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-gimlet",
          "src-diffords-gimlet"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "last-word",
        "name": "最后之言",
        "enName": "Last Word"
      },
      "classification": {
        "primaryBaseSpirit": "gin",
        "baseSpirits": [
          "gin"
        ],
        "category": "现代经典",
        "glass": "coupe"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "gin",
            "amount": {
              "quantityType": "exact",
              "value": 22,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "chartreuse",
            "amount": {
              "quantityType": "exact",
              "value": 22,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "maraschino",
            "amount": {
              "quantityType": "exact",
              "value": 22,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "lime-juice",
            "amount": {
              "quantityType": "exact",
              "value": 22,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "摇酒壶加冰，倒入四种材料各等量。",
          "摇匀至结霜。",
          "滤入冰镇鸡尾酒杯，无需装饰。"
        ],
        "estimatedMinutes": 4,
        "difficulty": 2,
        "requiredTools": [
          "shaker",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 4,
        "sweetness": 3,
        "sourness": 3,
        "bitterness": 2,
        "body": 3,
        "refreshment": 2,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "金酒+查特酒+马拉斯奇诺+青柠四等分，草本甜与酸平衡。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "happy",
          "lively"
        ],
        "scenes": [
          "party"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "复杂草本香气、风味进阶向，适合想探索的饮用者。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "classic",
        "colorHex": null,
        "quickFacts": [
          "约 26% 酒精度",
          "4 分钟",
          "四等分草本"
        ],
        "servingTempC": null,
        "glassVolumeMl": 120,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_24_last_word.svg",
          "sourceBatch": "03",
          "sourceSlot": "r1c2",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "金酒、查特酒、马拉斯奇诺、青柠——四样等量，谁也不抢谁。",
        "reasons": [
          {
            "text": "一口能喝到草本、果甜与酸的三重层次。",
            "annotationRationale": "四等分带来平衡复杂",
            "confidence": "high"
          },
          {
            "text": "风味进阶的经典门面，值得专程一试。",
            "annotationRationale": "现代经典、复杂度高",
            "confidence": "high"
          }
        ],
        "story": "Last Word 出自 1920 年代底特律的 Last Word 酒吧，沉寂多年后被西雅图调酒师 Murray Stenson 重新发掘，成为现代经典。",
        "altText": "想更甜可略增马拉斯奇诺。",
        "collectionIds": [
          "flavor_explore"
        ],
        "barNotes": "查特酒（Chartreuse）是该酒灵魂，黄/绿查特酒均可，风味略有差异。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-diffords-last-word",
          "src-punch-last-word"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "gin-martini",
        "name": "金马天尼",
        "enName": "Gin Martini"
      },
      "classification": {
        "primaryBaseSpirit": "gin",
        "baseSpirits": [
          "gin"
        ],
        "category": "经典马天尼",
        "glass": "coupe"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "gin",
            "amount": {
              "quantityType": "exact",
              "value": 60,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "dry-vermouth",
            "amount": {
              "quantityType": "exact",
              "value": 10,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "搅拌杯加冰，倒入金酒与干味美思。",
          "用吧勺缓缓搅拌至充分冷却。",
          "滤入冰镇马天尼杯，柠檬皮或橄榄装饰。"
        ],
        "estimatedMinutes": 4,
        "difficulty": 2,
        "requiredTools": [
          "bar_spoon",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 5,
        "sweetness": 1,
        "sourness": 1,
        "bitterness": 2,
        "body": 2,
        "refreshment": 2,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "高比例金酒+少量干味美思，烈而干爽。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "relax",
          "lively"
        ],
        "scenes": [
          "home",
          "party"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "鸡尾酒之王，仪式感强，适合静心慢饮或开场。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "clear",
        "colorHex": null,
        "quickFacts": [
          "约 28% 酒精度",
          "4 分钟",
          "干爽烈酒"
        ],
        "servingTempC": null,
        "glassVolumeMl": 120,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_25_gin_martini.svg",
          "sourceBatch": "03",
          "sourceSlot": "r1c4",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "金酒为主、干味美思点缀——一杯关于克制的仪式。",
        "reasons": [
          {
            "text": "比例越大方越烈，自己说了算。",
            "annotationRationale": "gin:dry-vermouth 可调",
            "confidence": "high"
          },
          {
            "text": "冷却到位才顺，搅拌比摇晃更柔。",
            "annotationRationale": "stirred 保质地",
            "confidence": "high"
          }
        ],
        "story": "Martini 的具体起源众说纷纭，普遍认为是 19 世纪 Martinez 一类的甜马天尼演变而来；金酒版（Dry Martini）在 20 世纪成为文化符号。",
        "altText": "要更干可再减味美思，或仅用味美思涮杯。",
        "collectionIds": [
          "classic_must"
        ],
        "barNotes": "经典比例约 5:1 至 6:1（金酒:干味美思）；柠檬皮装饰更清香，橄榄则更咸鲜。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-martini",
          "src-diffords-martini"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "sazerac",
        "name": "萨泽拉克",
        "enName": "Sazerac"
      },
      "classification": {
        "primaryBaseSpirit": "whiskey",
        "baseSpirits": [
          "whiskey"
        ],
        "category": "经典搅拌",
        "glass": "rocks"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "whiskey",
            "amount": {
              "quantityType": "exact",
              "value": 50,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "sugar-cube",
            "amount": {
              "quantityType": "count",
              "value": 1,
              "unit": "cube"
            },
            "optional": false
          },
          {
            "ingredientId": "peychaud-bitters",
            "amount": {
              "quantityType": "dash",
              "value": 3,
              "unit": "drop"
            },
            "optional": false
          },
          {
            "ingredientId": "absinthe",
            "amount": {
              "quantityType": "to_taste",
              "value": null,
              "unit": null,
              "text": "涮杯用少许"
            },
            "optional": false
          }
        ],
        "steps": [
          "古典杯用苦艾酒涮杯后弃掉，杯中放糖块与裴乔苦精捣碎。",
          "另取搅拌杯加冰，倒入威士忌搅拌冷却。",
          "滤入涮过苦艾酒的古典杯，柠檬皮释香装饰。"
        ],
        "estimatedMinutes": 6,
        "difficulty": 3,
        "requiredTools": [
          "bar_spoon",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 5,
        "sweetness": 2,
        "sourness": 1,
        "bitterness": 3,
        "body": 4,
        "refreshment": 1,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "威士忌基底+苦艾涮杯+裴乔苦精，烈、微苦、草本。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "relax"
        ],
        "scenes": [
          "home",
          "after_meal"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "高浓度搅拌烈酒、餐后慢饮向，风味进阶。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "amber",
        "colorHex": null,
        "quickFacts": [
          "约 30% 酒精度",
          "6 分钟",
          "涮杯烈酒"
        ],
        "servingTempC": null,
        "glassVolumeMl": 180,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_26_sazerac.svg",
          "sourceBatch": "04",
          "sourceSlot": "r1c3",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "苦艾酒涮杯、裴乔苦精点睛——新奥尔良最古老的一杯。",
        "reasons": [
          {
            "text": "苦艾的茴香只在杯壁留一缕香，不抢戏。",
            "annotationRationale": "absinthe rinse 控量",
            "confidence": "high"
          },
          {
            "text": "威士忌的厚被苦精托住，喝着稳。",
            "annotationRationale": "stirred 高浓度",
            "confidence": "high"
          }
        ],
        "story": "Sazerac 常被称为美国最古老的鸡尾酒，源于 19 世纪新奥尔良，以品牌 Sazerac-de-Forge 干邑命名，后改以威士忌为基酒。",
        "altText": "可用黑麦威士忌更辛香。",
        "collectionIds": [
          "flavor_explore"
        ],
        "barNotes": "关键在苦艾酒只涮杯不入口；糖块可用少许水捣成糖浆再搅。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-sazerac",
          "src-diffords-sazerac"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "rob-roy",
        "name": "罗伯·罗伊",
        "enName": "Rob Roy"
      },
      "classification": {
        "primaryBaseSpirit": "whiskey",
        "baseSpirits": [
          "whiskey"
        ],
        "category": "经典搅拌",
        "glass": "coupe"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "whiskey",
            "amount": {
              "quantityType": "exact",
              "value": 45,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "sweet-vermouth",
            "amount": {
              "quantityType": "exact",
              "value": 20,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "angostura-bitters",
            "amount": {
              "quantityType": "dash",
              "value": 2,
              "unit": "drop"
            },
            "optional": false
          }
        ],
        "steps": [
          "搅拌杯加冰，倒入威士忌、红味美思与苦精。",
          "搅拌冷却。",
          "滤入冰镇鸡尾酒杯，柠檬皮装饰。"
        ],
        "estimatedMinutes": 4,
        "difficulty": 2,
        "requiredTools": [
          "bar_spoon",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 4,
        "sweetness": 3,
        "sourness": 1,
        "bitterness": 2,
        "body": 3,
        "refreshment": 1,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "威士忌+红味美思，甜润偏厚，曼哈顿的苏格兰版。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "relax",
          "lively"
        ],
        "scenes": [
          "home",
          "party"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "甜润搅拌烈酒，适合慢饮与社交开场。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "amber",
        "colorHex": null,
        "quickFacts": [
          "约 24% 酒精度",
          "4 分钟",
          "甜润搅拌"
        ],
        "servingTempC": null,
        "glassVolumeMl": 120,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_45_rob_roy.svg",
          "sourceBatch": "03",
          "sourceSlot": "r2c3",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "苏格兰威士忌版的曼哈顿，红味美思给它一点甜。",
        "reasons": [
          {
            "text": "和曼哈顿一个路子，但换了苏格兰的烟熏谷香。",
            "annotationRationale": "whiskey+sweet vermouth",
            "confidence": "high"
          },
          {
            "text": "搅拌出来顺，不刺喉。",
            "annotationRationale": "stirred 柔顺",
            "confidence": "high"
          }
        ],
        "story": "Rob Roy 诞生于 1894 年纽约的 Waldorf 酒店，为同名轻歌剧首演而创，以苏格兰风味的威士忌取代黑麦/波本。",
        "altText": "用干味美思即「干罗伯·罗伊」。",
        "collectionIds": [
          "classic_must"
        ],
        "barNotes": "与曼哈顿比例相近（约 2:1 威士忌:红味美思）。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-rob-roy",
          "src-diffords-rob-roy"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "irish-coffee",
        "name": "爱尔兰咖啡",
        "enName": "Irish Coffee"
      },
      "classification": {
        "primaryBaseSpirit": "whiskey",
        "baseSpirits": [
          "whiskey"
        ],
        "category": "热饮",
        "glass": "highball"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "whiskey",
            "amount": {
              "quantityType": "exact",
              "value": 45,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "espresso",
            "amount": {
              "quantityType": "exact",
              "value": 60,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "simple-syrup",
            "amount": {
              "quantityType": "exact",
              "value": 10,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "cream",
            "amount": {
              "quantityType": "to_top_up",
              "value": null,
              "unit": null,
              "text": "表层浮奶油"
            },
            "optional": false
          }
        ],
        "steps": [
          "预热玻璃杯，倒入热浓缩咖啡与糖浆搅匀。",
          "加入威士忌。",
          "表层缓缓淋上微微打发的鲜奶油（不搅拌，浮于上）。"
        ],
        "estimatedMinutes": 5,
        "difficulty": 1,
        "requiredTools": []
      },
      "sensoryProfile": {
        "alcoholIntensity": 3,
        "sweetness": 3,
        "sourness": 1,
        "bitterness": 2,
        "body": 4,
        "refreshment": 2,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "威士忌+热咖啡+奶油，温润甜苦平衡。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "relax"
        ],
        "scenes": [
          "home",
          "after_meal"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "热饮、餐后暖身，居家放松场景。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "amber",
        "colorHex": null,
        "quickFacts": [
          "约 14% 酒精度",
          "5 分钟",
          "热饮"
        ],
        "servingTempC": 65,
        "glassVolumeMl": 200,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_27_irish_coffee.svg",
          "sourceBatch": "01",
          "sourceSlot": "r2c3",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "热咖啡上漂着一层奶油，威士忌藏在底下慢慢暖。",
        "reasons": [
          {
            "text": "一口同时有咖啡香、酒香和奶油的滑。",
            "annotationRationale": "coffee+whiskey+cream 三层",
            "confidence": "high"
          },
          {
            "text": "天冷或饭后喝正合适。",
            "annotationRationale": "热饮餐后向",
            "confidence": "high"
          }
        ],
        "story": "Irish Coffee 由爱尔兰香农机场的酒保在 1940 年代为避寒旅客创制，后经旧金山 Buena Vista 酒吧推广至全球。",
        "altText": "奶油别搅进去，才能喝到分层。",
        "collectionIds": [
          "classic_must"
        ],
        "barNotes": "奶油要轻微打发到能浮住，用温杯避免过快降温。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-irish-coffee",
          "src-diffords-irish-coffee"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "jungle-bird",
        "name": "丛林鸟",
        "enName": "Jungle Bird"
      },
      "classification": {
        "primaryBaseSpirit": "rum",
        "baseSpirits": [
          "rum"
        ],
        "category": "经典 Tiki",
        "glass": "rocks"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "dark-rum",
            "amount": {
              "quantityType": "exact",
              "value": 45,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "campari",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "pineapple-juice",
            "amount": {
              "quantityType": "exact",
              "value": 45,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "lime-juice",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "simple-syrup",
            "amount": {
              "quantityType": "exact",
              "value": 10,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "摇酒壶加冰，倒入全部材料。",
          "摇匀。",
          "滤入装满碎冰的古典杯，菠萝块装饰。"
        ],
        "estimatedMinutes": 4,
        "difficulty": 2,
        "requiredTools": [
          "shaker",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 3,
        "sweetness": 3,
        "sourness": 3,
        "bitterness": 2,
        "body": 3,
        "refreshment": 3,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "黑朗姆+金巴利+菠萝+青柠，热带果香中带苦甜。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "happy",
          "lively"
        ],
        "scenes": [
          "party",
          "outdoor"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "Tiki 果香热闹、聚会向，苦甜平衡不腻。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "tropical",
        "colorHex": null,
        "quickFacts": [
          "约 18% 酒精度",
          "4 分钟",
          "Tiki 果香"
        ],
        "servingTempC": null,
        "glassVolumeMl": 180,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_28_jungle_bird.svg",
          "sourceBatch": "04",
          "sourceSlot": "r1c4",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "菠萝的甜撞上金巴利的苦，热带里藏一点狡黠。",
        "reasons": [
          {
            "text": "金巴利让这杯 Tiki 不平庸，收口干净。",
            "annotationRationale": "campari 苦甜平衡",
            "confidence": "high"
          },
          {
            "text": "果香足、酒精感低，聚会好入口。",
            "annotationRationale": "tiki 易饮",
            "confidence": "high"
          }
        ],
        "story": "Jungle Bird 创于 1970 年代吉隆坡的 Hilton 酒吧，是少数加入金巴利的 Tiki 酒，后来被西方调酒圈重新发现。",
        "altText": "不想太苦就略减金巴利。",
        "collectionIds": [
          "light_fresh"
        ],
        "barNotes": "碎冰杯更 Tiki；黑朗姆风味更厚，白朗姆更轻。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-diffords-jungle-bird",
          "src-punch-jungle-bird"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "zombie",
        "name": "僵尸",
        "enName": "Zombie"
      },
      "classification": {
        "primaryBaseSpirit": "rum",
        "baseSpirits": [
          "rum"
        ],
        "category": "经典 Tiki",
        "glass": "collins"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "dark-rum",
            "amount": {
              "quantityType": "exact",
              "value": 30,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "rum",
            "amount": {
              "quantityType": "exact",
              "value": 30,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "lime-juice",
            "amount": {
              "quantityType": "exact",
              "value": 30,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "falernum",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "grenadine",
            "amount": {
              "quantityType": "exact",
              "value": 10,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "angostura-bitters",
            "amount": {
              "quantityType": "dash",
              "value": 2,
              "unit": "drop"
            },
            "optional": false
          }
        ],
        "steps": [
          "摇酒壶加冰，倒入所有液体材料。",
          "摇匀。",
          "滤入装满碎冰的高身杯，薄荷与吸管装饰。"
        ],
        "estimatedMinutes": 8,
        "difficulty": 3,
        "requiredTools": [
          "shaker",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 4,
        "sweetness": 4,
        "sourness": 3,
        "bitterness": 1,
        "body": 4,
        "refreshment": 3,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "双朗姆+青柠+法勒南+石榴，强而果甜，Tiki 重杯。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "lively",
          "happy"
        ],
        "scenes": [
          "party"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "高浓度 Tiki、派对重杯，风味进阶。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "amber",
        "colorHex": null,
        "quickFacts": [
          "约 25% 酒精度",
          "8 分钟",
          "强 Tiki"
        ],
        "servingTempC": null,
        "glassVolumeMl": 300,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_29_zombie.svg",
          "sourceBatch": "06",
          "sourceSlot": "r2c3",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "双份朗姆叠出来的热带重锤，好喝但要慢。",
        "reasons": [
          {
            "text": "果甜盖得住高酒精，容易喝快。",
            "annotationRationale": "rum-heavy tiki",
            "confidence": "high"
          },
          {
            "text": "法勒南带一点香料感，比普通 Tiki 更复杂。",
            "annotationRationale": "falernum 香料",
            "confidence": "high"
          }
        ],
        "story": "Zombie 由 Tiki 之父 Donn Beach 于 1930 年代创制，据称一位顾客连喝数杯后像僵尸般踉跄离店，因而得名；原版含多种朗姆与秘密香料。",
        "altText": "传说一天别超过两杯。",
        "collectionIds": [
          "flavor_explore"
        ],
        "barNotes": "原版配方复杂且极烈，这里用通用版；法勒南（falernum）提供杏仁+香料甜。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-diffords-zombie",
          "src-punch-zombie"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "hurricane",
        "name": "飓风",
        "enName": "Hurricane"
      },
      "classification": {
        "primaryBaseSpirit": "rum",
        "baseSpirits": [
          "rum"
        ],
        "category": "经典 Tiki",
        "glass": "collins"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "rum",
            "amount": {
              "quantityType": "exact",
              "value": 60,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "dark-rum",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "passion-fruit-juice",
            "amount": {
              "quantityType": "exact",
              "value": 60,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "lemon-juice",
            "amount": {
              "quantityType": "exact",
              "value": 30,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "grenadine",
            "amount": {
              "quantityType": "exact",
              "value": 10,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "摇酒壶加冰，倒入全部材料。",
          "摇匀。",
          "滤入装满冰的高身杯，橙片与樱桃装饰。"
        ],
        "estimatedMinutes": 5,
        "difficulty": 2,
        "requiredTools": [
          "shaker",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 3,
        "sweetness": 4,
        "sourness": 3,
        "bitterness": 1,
        "body": 3,
        "refreshment": 3,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "朗姆+百香果+柠檬+石榴，果甜主导热带。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "happy",
          "lively"
        ],
        "scenes": [
          "party",
          "outdoor"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "热带果香、派对易饮向。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "tropical",
        "colorHex": null,
        "quickFacts": [
          "约 18% 酒精度",
          "5 分钟",
          "热带果香"
        ],
        "servingTempC": null,
        "glassVolumeMl": 300,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_46_hurricane.svg",
          "sourceBatch": "07",
          "sourceSlot": "r2c2",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "新奥尔良狂欢节同名的那杯，百香果色的热带风暴。",
        "reasons": [
          {
            "text": "百香果的香把朗姆裹得很甜很顺。",
            "annotationRationale": "passion fruit 主导",
            "confidence": "high"
          },
          {
            "text": "杯大冰多，派对端着就有气氛。",
            "annotationRationale": "collins 大杯",
            "confidence": "high"
          }
        ],
        "story": "Hurricane 创于 1940 年代新奥尔良的 Pat O’Brien’s 酒吧，为消化过剩朗姆而调出，因杯形如飓风灯得名，后成为波旁街狂欢标配。",
        "altText": "缺百香果可用芒果/木瓜泥替代。",
        "collectionIds": [
          "light_fresh"
        ],
        "barNotes": "传统用飓风杯；百香果糖浆或果泥皆可，注意甜度。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-diffords-hurricane"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "painkiller",
        "name": "止痛药",
        "enName": "Painkiller"
      },
      "classification": {
        "primaryBaseSpirit": "rum",
        "baseSpirits": [
          "rum"
        ],
        "category": "经典 Tiki",
        "glass": "highball"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "rum",
            "amount": {
              "quantityType": "exact",
              "value": 60,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "pineapple-juice",
            "amount": {
              "quantityType": "exact",
              "value": 90,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "orange-juice",
            "amount": {
              "quantityType": "exact",
              "value": 30,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "coconut-cream",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "nutmeg",
            "amount": {
              "quantityType": "to_taste",
              "value": null,
              "unit": null,
              "text": "现磨点缀"
            },
            "optional": true
          }
        ],
        "steps": [
          "摇酒壶加冰，倒入朗姆与三种果汁/椰浆。",
          "摇匀。",
          "滤入装满冰的高杯，现磨肉豆蔻点缀。"
        ],
        "estimatedMinutes": 4,
        "difficulty": 2,
        "requiredTools": [
          "shaker",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 2,
        "sweetness": 4,
        "sourness": 2,
        "bitterness": 1,
        "body": 3,
        "refreshment": 4,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "朗姆+菠萝+橙+椰浆，低酒精热带奶香。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "relax",
          "happy"
        ],
        "scenes": [
          "outdoor",
          "party"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "低酒精、热带清爽易饮，度假感强。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "tropical",
        "colorHex": null,
        "quickFacts": [
          "约 12% 酒精度",
          "4 分钟",
          "椰香热带"
        ],
        "servingTempC": null,
        "glassVolumeMl": 240,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_47_painkiller.svg",
          "sourceBatch": "06",
          "sourceSlot": "r2c4",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "菠萝、橙和椰浆把朗姆泡成一杯海岛处方。",
        "reasons": [
          {
            "text": "椰香让它喝起来像液体旅游。",
            "annotationRationale": "coconut cream 热带",
            "confidence": "high"
          },
          {
            "text": "酒精低，白天慢慢喝也不上头。",
            "annotationRationale": "rum 60ml 稀释大",
            "confidence": "high"
          }
        ],
        "story": "Painkiller 创于 1970 年代英属维尔京群岛的 Soggy Dollar Bar，是当地朗姆文化的招牌；其名字与配方受商标保护。",
        "altText": "肉豆蔻是灵魂，别省。",
        "collectionIds": [
          "light_fresh"
        ],
        "barNotes": "与 Piña Colada 为近亲；用椰浆（coconut cream）而非椰奶更厚。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-diffords-painkiller",
          "src-punch-painkiller"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "hemingway-daiquiri",
        "name": "海明威代基里",
        "enName": "Hemingway Daiquiri"
      },
      "classification": {
        "primaryBaseSpirit": "rum",
        "baseSpirits": [
          "rum"
        ],
        "category": "经典酸酒",
        "glass": "coupe"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "rum",
            "amount": {
              "quantityType": "exact",
              "value": 45,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "lime-juice",
            "amount": {
              "quantityType": "exact",
              "value": 25,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "grapefruit-juice",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "maraschino",
            "amount": {
              "quantityType": "exact",
              "value": 10,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "摇酒壶加冰，倒入全部材料。",
          "用力摇匀至结霜。",
          "滤入冰镇鸡尾酒杯。"
        ],
        "estimatedMinutes": 4,
        "difficulty": 2,
        "requiredTools": [
          "shaker",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 3,
        "sweetness": 2,
        "sourness": 4,
        "bitterness": 2,
        "body": 2,
        "refreshment": 4,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "朗姆+青柠+西柚+马拉斯奇诺，比原版 Daiquiri 更酸更果。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "relax",
          "happy"
        ],
        "scenes": [
          "home",
          "outdoor"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "清爽酸酒、西柚增层，易饮向。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "citrus",
        "colorHex": null,
        "quickFacts": [
          "约 20% 酒精度",
          "4 分钟",
          "西柚酸酒"
        ],
        "servingTempC": null,
        "glassVolumeMl": 120,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_30_hemingway_special.svg",
          "sourceBatch": "03",
          "sourceSlot": "r1c3",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "代基里加一勺西柚汁，酸里多一分苦香。",
        "reasons": [
          {
            "text": "西柚让这杯比普通代基里更有棱角。",
            "annotationRationale": "grapefruit 增层",
            "confidence": "high"
          },
          {
            "text": "冰镇、利落，饭前开胃刚好。",
            "annotationRationale": "酸酒清爽",
            "confidence": "high"
          }
        ],
        "story": "Hemingway Daiquiri（又称 Papa Doble）据称为海明威在古巴哈瓦那的 El Floridita 酒吧定制——他不喜甜，故去掉糖浆、加大西柚与朗姆。",
        "altText": "原版无糖浆，甜度靠马拉斯奇诺。",
        "collectionIds": [
          "light_fresh"
        ],
        "barNotes": "西柚汁用鲜榨最好；怕酸可微加糖浆。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-hemingway-daiquiri",
          "src-diffords-hemingway-daiquiri"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "white-russian",
        "name": "白俄",
        "enName": "White Russian"
      },
      "classification": {
        "primaryBaseSpirit": "vodka",
        "baseSpirits": [
          "vodka"
        ],
        "category": "奶油",
        "glass": "rocks"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "vodka",
            "amount": {
              "quantityType": "exact",
              "value": 50,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "coffee-liqueur",
            "amount": {
              "quantityType": "exact",
              "value": 20,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "cream",
            "amount": {
              "quantityType": "to_top_up",
              "value": null,
              "unit": null,
              "text": "淋面"
            },
            "optional": false
          }
        ],
        "steps": [
          "古典杯加冰，倒入伏特加与咖啡利口酒。",
          "轻轻搅匀。",
          "表层缓缓淋上鲜奶油。"
        ],
        "estimatedMinutes": 3,
        "difficulty": 1,
        "requiredTools": []
      },
      "sensoryProfile": {
        "alcoholIntensity": 3,
        "sweetness": 4,
        "sourness": 1,
        "bitterness": 2,
        "body": 4,
        "refreshment": 1,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "伏特加+咖啡利口酒+奶油，甜润奶香。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "relax"
        ],
        "scenes": [
          "home",
          "after_meal"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "甜润奶油杯、餐后放松向。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "classic",
        "colorHex": null,
        "quickFacts": [
          "约 18% 酒精度",
          "3 分钟",
          "咖啡奶香"
        ],
        "servingTempC": null,
        "glassVolumeMl": 180,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_48_white_russian.svg",
          "sourceBatch": "04",
          "sourceSlot": "r2c3",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "伏特加与咖啡利口酒打底，奶油浮在上面慢慢化。",
        "reasons": [
          {
            "text": "一口咖啡甜混着奶滑，像液体甜点。",
            "annotationRationale": "coffee+cream",
            "confidence": "high"
          },
          {
            "text": "不用摇，三层倒好就成。",
            "annotationRationale": "build 免工具",
            "confidence": "high"
          }
        ],
        "story": "White Russian 由 1960 年代推广（名称呼应以伏特加为代表的「白色」俄国），因电影《大 Lebowski》主角而风靡流行文化。",
        "altText": "奶油不搅更分得清层次。",
        "collectionIds": [
          "classic_must"
        ],
        "barNotes": "可用牛奶代奶油更轻；冰要足以免过快稀释。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-white-russian",
          "src-diffords-white-russian"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "black-russian",
        "name": "黑俄",
        "enName": "Black Russian"
      },
      "classification": {
        "primaryBaseSpirit": "vodka",
        "baseSpirits": [
          "vodka"
        ],
        "category": "奶油",
        "glass": "rocks"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "vodka",
            "amount": {
              "quantityType": "exact",
              "value": 50,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "coffee-liqueur",
            "amount": {
              "quantityType": "exact",
              "value": 20,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "古典杯加冰，倒入伏特加与咖啡利口酒。",
          "用吧勺轻轻搅匀。"
        ],
        "estimatedMinutes": 2,
        "difficulty": 1,
        "requiredTools": [
          "bar_spoon"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 4,
        "sweetness": 3,
        "sourness": 1,
        "bitterness": 3,
        "body": 3,
        "refreshment": 1,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "伏特加+咖啡利口酒，无奶油更烈更苦甜。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "relax"
        ],
        "scenes": [
          "home",
          "after_meal"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "简单咖啡烈酒、餐后向。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "amber",
        "colorHex": null,
        "quickFacts": [
          "约 24% 酒精度",
          "2 分钟",
          "咖啡烈酒"
        ],
        "servingTempC": null,
        "glassVolumeMl": 180,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_31_black_russian.svg",
          "sourceBatch": "04",
          "sourceSlot": "r2c1",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "白俄去掉奶油，只剩伏特加和咖啡利口酒的硬核版。",
        "reasons": [
          {
            "text": "两样一搅，咖啡苦甜直接上来。",
            "annotationRationale": "vodka+coffee liqueur",
            "confidence": "high"
          },
          {
            "text": "比白俄更烈，睡前一口刚好。",
            "annotationRationale": "无奶油更 concentrated",
            "confidence": "high"
          }
        ],
        "story": "Black Russian 由比利时调酒师 Gustave Tops 于 1949 年在布鲁塞尔的 Hotel Metropole 创制，以当时俄国（伏特加）意象命名。",
        "altText": "加奶油即白俄。",
        "collectionIds": [
          "classic_must"
        ],
        "barNotes": "冰多些更顺；咖啡利口酒以 Kahlúa 最常见。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-black-russian",
          "src-diffords-black-russian"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "sea-breeze",
        "name": "海微风",
        "enName": "Sea Breeze"
      },
      "classification": {
        "primaryBaseSpirit": "vodka",
        "baseSpirits": [
          "vodka"
        ],
        "category": "经典长饮",
        "glass": "highball"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "vodka",
            "amount": {
              "quantityType": "exact",
              "value": 45,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "cranberry-juice",
            "amount": {
              "quantityType": "exact",
              "value": 90,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "grapefruit-juice",
            "amount": {
              "quantityType": "exact",
              "value": 30,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "高杯加满冰，倒入伏特加。",
          "加入蔓越莓汁与西柚汁。",
          "用吧勺轻搅，西柚片装饰。"
        ],
        "estimatedMinutes": 3,
        "difficulty": 1,
        "requiredTools": [
          "bar_spoon"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 2,
        "sweetness": 3,
        "sourness": 3,
        "bitterness": 1,
        "body": 2,
        "refreshment": 4,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "伏特加+蔓越莓+西柚，清爽微酸甜长饮。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "relax",
          "happy"
        ],
        "scenes": [
          "home",
          "outdoor"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "低酒精清爽长饮、夏日户外向。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "berry",
        "colorHex": null,
        "quickFacts": [
          "约 11% 酒精度",
          "3 分钟",
          "蔓越莓长饮"
        ],
        "servingTempC": null,
        "glassVolumeMl": 240,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_32_sea_breeze.svg",
          "sourceBatch": "05",
          "sourceSlot": "r2c1",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "蔓越莓的红配西柚的酸，一杯粉色的海风。",
        "reasons": [
          {
            "text": "西柚的苦让甜不腻，喝着透。",
            "annotationRationale": "grapefruit 平衡",
            "confidence": "high"
          },
          {
            "text": "伏特加只是托底，轻松无负担。",
            "annotationRationale": "vodka 低比例",
            "confidence": "high"
          }
        ],
        "story": "Sea Breeze 是 Cape Codder（伏特加+蔓越莓）加西柚汁的变体，1970 年代由果汁品牌推广而定型，成为美式经典长饮。",
        "altText": "全用西柚汁即 Greyhound。",
        "collectionIds": [
          "light_fresh"
        ],
        "barNotes": "西柚汁比例可调；用汽水补满即气泡版。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-diffords-sea-breeze",
          "src-punch-sea-breeze"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "tommy-margarita",
        "name": "汤米玛格丽特",
        "enName": "Tommy's Margarita"
      },
      "classification": {
        "primaryBaseSpirit": "tequila",
        "baseSpirits": [
          "tequila"
        ],
        "category": "经典酸酒",
        "glass": "coupe"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "tequila",
            "amount": {
              "quantityType": "exact",
              "value": 50,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "lime-juice",
            "amount": {
              "quantityType": "exact",
              "value": 25,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "agave-syrup",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "杯口用青柠抹湿再沾盐边（可选）。",
          "摇酒壶加冰，倒入龙舌兰、青柠汁与龙舌兰糖浆。",
          "摇匀滤入冰镇杯。"
        ],
        "estimatedMinutes": 4,
        "difficulty": 2,
        "requiredTools": [
          "shaker",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 3,
        "sweetness": 3,
        "sourness": 4,
        "bitterness": 1,
        "body": 2,
        "refreshment": 3,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "龙舌兰+青柠+龙舌兰糖浆，酸酒微甜。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "happy",
          "lively"
        ],
        "scenes": [
          "party",
          "home"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "玛格丽特干净版、聚会开胃向。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "citrus",
        "colorHex": null,
        "quickFacts": [
          "约 20% 酒精度",
          "4 分钟",
          "龙舌兰酸酒"
        ],
        "servingTempC": null,
        "glassVolumeMl": 120,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_33_tommys_margarita.svg",
          "sourceBatch": "04",
          "sourceSlot": "r2c2",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "玛格丽特去掉橙酒，只留龙舌兰、青柠和龙舌兰糖浆。",
        "reasons": [
          {
            "text": "龙舌兰糖浆和基酒同源，甜得特别顺。",
            "annotationRationale": "agave syrup 同源",
            "confidence": "high"
          },
          {
            "text": "比经典玛格丽特更干净，龙舌兰味更突出。",
            "annotationRationale": "无 triple sec",
            "confidence": "high"
          }
        ],
        "story": "Tommy’s Margarita 由旧金山 Tommy’s Mexican Restaurant 的 Julio Bermejo 推广，以 100% 龙舌兰糖浆取代传统的橙酒与 triple sec，被视为更纯粹的玛格丽特。",
        "altText": "盐边是灵魂，但可省。",
        "collectionIds": [
          "classic_must"
        ],
        "barNotes": "用 100% 龙舌兰糖浆；经典玛格丽特则用 triple sec。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-diffords-tommy-margarita"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "batanga",
        "name": "巴坦加",
        "enName": "Batanga"
      },
      "classification": {
        "primaryBaseSpirit": "tequila",
        "baseSpirits": [
          "tequila"
        ],
        "category": "经典长饮",
        "glass": "highball"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "tequila",
            "amount": {
              "quantityType": "exact",
              "value": 50,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "cola",
            "amount": {
              "quantityType": "to_top_up",
              "value": null,
              "unit": null,
              "text": "补满"
            },
            "optional": false
          },
          {
            "ingredientId": "lime",
            "amount": {
              "quantityType": "count",
              "value": 1,
              "unit": "wedge"
            },
            "optional": false
          }
        ],
        "steps": [
          "高杯加满冰，倒入龙舌兰。",
          "挤入青柠角，补满可乐。",
          "用搅拌用的长勺（连青柠角一起）轻搅。"
        ],
        "estimatedMinutes": 3,
        "difficulty": 1,
        "requiredTools": [
          "bar_spoon"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 2,
        "sweetness": 3,
        "sourness": 2,
        "bitterness": 1,
        "body": 2,
        "refreshment": 4,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "龙舌兰+可乐+青柠，轻松气泡长饮。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "relax",
          "happy"
        ],
        "scenes": [
          "home",
          "outdoor"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "低酒精易饮长饮、居家户外向。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "amber",
        "colorHex": null,
        "quickFacts": [
          "约 11% 酒精度",
          "3 分钟",
          "龙舌兰可乐"
        ],
        "servingTempC": null,
        "glassVolumeMl": 240,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_49_batanga.svg",
          "sourceBatch": "06",
          "sourceSlot": "r2c1",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "龙舌兰兑可乐，墨西哥的「自由古巴」。",
        "reasons": [
          {
            "text": "可乐的气泡把龙舌兰的草香带出来。",
            "annotationRationale": "cola 气泡",
            "confidence": "high"
          },
          {
            "text": "两样加青柠，谁都调得出来。",
            "annotationRationale": "tequila+cola+lime",
            "confidence": "high"
          }
        ],
        "story": "Batanga 是墨西哥经典 highball，由传奇调酒师 Don Javier Delgado Corona 在 Tequila 镇的 La Capilla 酒吧长期供应，标志性地把搅拌勺留在杯里。",
        "altText": "青柠角别扔，搅着喝。",
        "collectionIds": [
          "light_fresh"
        ],
        "barNotes": "与 Cuba Libre 同理，仅基酒换成龙舌兰。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-diffords-batanga",
          "src-punch-batanga"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "ranch-water",
        "name": "牧场水",
        "enName": "Ranch Water"
      },
      "classification": {
        "primaryBaseSpirit": "tequila",
        "baseSpirits": [
          "tequila"
        ],
        "category": "经典长饮",
        "glass": "highball"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "tequila",
            "amount": {
              "quantityType": "exact",
              "value": 50,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "lime-juice",
            "amount": {
              "quantityType": "exact",
              "value": 20,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "soda-water",
            "amount": {
              "quantityType": "to_top_up",
              "value": null,
              "unit": null,
              "text": "补满"
            },
            "optional": false
          }
        ],
        "steps": [
          "高杯加满冰，倒入龙舌兰与青柠汁。",
          "补满苏打水。",
          "用吧勺轻搅，青柠角装饰。"
        ],
        "estimatedMinutes": 3,
        "difficulty": 1,
        "requiredTools": [
          "bar_spoon"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 2,
        "sweetness": 1,
        "sourness": 3,
        "bitterness": 1,
        "body": 1,
        "refreshment": 5,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "龙舌兰+青柠+苏打，极简无糖气泡水。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "relax"
        ],
        "scenes": [
          "home",
          "outdoor"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "无糖清爽气泡、夏日解渴向。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "clear",
        "colorHex": null,
        "quickFacts": [
          "约 10% 酒精度",
          "3 分钟",
          "无糖气泡"
        ],
        "servingTempC": null,
        "glassVolumeMl": 240,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_50_ranch_water.svg",
          "sourceBatch": "06",
          "sourceSlot": "r2c2",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "龙舌兰、青柠、苏打——一杯几乎没甜味的清爽。",
        "reasons": [
          {
            "text": "没有糖浆，全靠气泡和青柠提神。",
            "annotationRationale": "soda only 无糖",
            "confidence": "high"
          },
          {
            "text": "酒精低、零负担，白天也能喝。",
            "annotationRationale": "低酒精清爽",
            "confidence": "high"
          }
        ],
        "story": "Ranch Water 源自美国得州西部，据称由调酒师 Kevin Williamson 在 Alpine 的 Ranch 餐厅推广，是 Tequila 版的高球（soda 版）。",
        "altText": "用 Topo Chico 气泡水最地道。",
        "collectionIds": [
          "light_fresh"
        ],
        "barNotes": "可加少许龙舌兰糖浆变甜版；核心是无糖苏打。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-diffords-ranch-water",
          "src-punch-ranch-water"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "brandy-crusta",
        "name": "白兰地脆皮",
        "enName": "Brandy Crusta"
      },
      "classification": {
        "primaryBaseSpirit": "brandy",
        "baseSpirits": [
          "brandy"
        ],
        "category": "经典搅拌",
        "glass": "coupe"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "brandy",
            "amount": {
              "quantityType": "exact",
              "value": 45,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "orange-curacao",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "lemon-juice",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "simple-syrup",
            "amount": {
              "quantityType": "exact",
              "value": 5,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "absinthe",
            "amount": {
              "quantityType": "to_taste",
              "value": null,
              "unit": null,
              "text": "涮杯用少许"
            },
            "optional": false
          },
          {
            "ingredientId": "angostura-bitters",
            "amount": {
              "quantityType": "dash",
              "value": 2,
              "unit": "drop"
            },
            "optional": false
          }
        ],
        "steps": [
          "鸡尾酒杯用苦艾酒涮杯，杯口沾糖边。",
          "搅拌杯加冰，倒入白兰地、橙库拉索、柠檬汁、糖浆与苦精。",
          "搅拌冷却，滤入涮杯。",
          "柠檬螺旋皮垂入杯中。"
        ],
        "estimatedMinutes": 7,
        "difficulty": 3,
        "requiredTools": [
          "bar_spoon",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 4,
        "sweetness": 3,
        "sourness": 3,
        "bitterness": 2,
        "body": 3,
        "refreshment": 2,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "白兰地+橙库拉索+柠檬+苦艾涮杯，酸甜柑橘搅拌。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "relax",
          "lively"
        ],
        "scenes": [
          "home",
          "after_meal"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "前驱酸酒、风味进阶搅拌向。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "amber",
        "colorHex": null,
        "quickFacts": [
          "约 24% 酒精度",
          "7 分钟",
          "柑橘搅拌"
        ],
        "servingTempC": null,
        "glassVolumeMl": 120,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_34_brandy_crusta.svg",
          "sourceBatch": "07",
          "sourceSlot": "r1c3",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "杯口一圈糖、杯里白兰地与橙酒，19 世纪的精致前菜酒。",
        "reasons": [
          {
            "text": "糖边先甜，酒里柑橘随后，层次清楚。",
            "annotationRationale": "sugar rim + citrus",
            "confidence": "high"
          },
          {
            "text": "苦艾只涮杯，香不抢味。",
            "annotationRationale": "absinthe rinse",
            "confidence": "high"
          }
        ],
        "story": "Brandy Crusta 由新奥尔良调酒师 Joseph Santini 于 1850 年代创制，被认为是现代酸酒与马天尼杯装饰的先驱之一。",
        "altText": "糖边可省，但少了灵魂。",
        "collectionIds": [
          "flavor_explore"
        ],
        "barNotes": "糖边用细砂糖；柠檬螺旋皮是标志装饰。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-diffords-brandy-crusta",
          "src-punch-brandy-crusta"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "stinger",
        "name": "斯汀格",
        "enName": "Stinger"
      },
      "classification": {
        "primaryBaseSpirit": "brandy",
        "baseSpirits": [
          "brandy"
        ],
        "category": "经典搅拌",
        "glass": "coupe"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "brandy",
            "amount": {
              "quantityType": "exact",
              "value": 50,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "creme-de-menthe",
            "amount": {
              "quantityType": "exact",
              "value": 20,
              "unit": "ml"
            },
            "optional": false
          }
        ],
        "steps": [
          "搅拌杯加冰，倒入白兰地与白薄荷酒。",
          "搅拌冷却。",
          "滤入冰镇鸡尾酒杯。"
        ],
        "estimatedMinutes": 4,
        "difficulty": 2,
        "requiredTools": [
          "bar_spoon",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 4,
        "sweetness": 3,
        "sourness": 1,
        "bitterness": 1,
        "body": 3,
        "refreshment": 2,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "白兰地+白薄荷酒，凉甜薄荷搅拌。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "relax"
        ],
        "scenes": [
          "home",
          "after_meal"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "薄荷凉甜餐后向，经典易做。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "classic",
        "colorHex": null,
        "quickFacts": [
          "约 26% 酒精度",
          "4 分钟",
          "薄荷凉甜"
        ],
        "servingTempC": null,
        "glassVolumeMl": 120,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_35_stinger.svg",
          "sourceBatch": "07",
          "sourceSlot": "r1c2",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "白兰地兑白薄荷酒，一口清凉收尾。",
        "reasons": [
          {
            "text": "薄荷的凉从喉咙滑下去，很适合饭后。",
            "annotationRationale": "creme-de-menthe 薄荷",
            "confidence": "high"
          },
          {
            "text": "两样一搅，没有比这更省事。",
            "annotationRationale": "两料搅拌",
            "confidence": "high"
          }
        ],
        "story": "Stinger 在 19 世纪末已见于美国调酒书，20 世纪中叶因社交名流圈（如《The Stinger》相关文化）而成为经典的餐后薄荷烈酒。",
        "altText": "白薄荷酒才清亮，绿薄荷酒偏甜。",
        "collectionIds": [
          "classic_must"
        ],
        "barNotes": "传统用白薄荷酒（white crème de menthe）保持通透。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-stinger",
          "src-diffords-stinger"
        ],
        "reviewStatus": "approved"
      }
    },
    {
      "identity": {
        "id": "pisco-sour",
        "name": "皮斯科酸酒",
        "enName": "Pisco Sour"
      },
      "classification": {
        "primaryBaseSpirit": "brandy",
        "baseSpirits": [
          "brandy"
        ],
        "category": "经典酸酒",
        "glass": "coupe"
      },
      "recipe": {
        "ingredients": [
          {
            "ingredientId": "pisco",
            "amount": {
              "quantityType": "exact",
              "value": 50,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "lime-juice",
            "amount": {
              "quantityType": "exact",
              "value": 25,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "simple-syrup",
            "amount": {
              "quantityType": "exact",
              "value": 15,
              "unit": "ml"
            },
            "optional": false
          },
          {
            "ingredientId": "egg-white",
            "amount": {
              "quantityType": "count",
              "value": 1,
              "unit": "piece"
            },
            "optional": false
          },
          {
            "ingredientId": "angostura-bitters",
            "amount": {
              "quantityType": "dash",
              "value": 3,
              "unit": "drop"
            },
            "optional": true
          }
        ],
        "steps": [
          "摇酒壶（干摇）加皮斯科、青柠汁、糖浆与蛋清，无冰用力摇。",
          "加冰再摇至结霜。",
          "滤入冰镇杯，液面点三滴苦精作装饰。"
        ],
        "estimatedMinutes": 5,
        "difficulty": 2,
        "requiredTools": [
          "shaker",
          "strainer"
        ]
      },
      "sensoryProfile": {
        "alcoholIntensity": 3,
        "sweetness": 3,
        "sourness": 4,
        "bitterness": 1,
        "body": 3,
        "refreshment": 3,
        "annotationMeta": {
          "methodVersion": "sensory-v1",
          "rationale": "皮斯科（葡萄白兰地）+青柠+糖浆+蛋清，酸酒绵密。",
          "confidence": "high"
        }
      },
      "recommendationFeatures": {
        "desiredStates": [
          "happy",
          "relax"
        ],
        "scenes": [
          "home",
          "party"
        ],
        "annotationMeta": {
          "methodVersion": "reco-v1",
          "rationale": "南美国民酸酒、绵密易饮向。",
          "confidence": "high"
        }
      },
      "presentation": {
        "liquid": "citrus",
        "colorHex": null,
        "quickFacts": [
          "约 20% 酒精度",
          "5 分钟",
          "绵密酸酒"
        ],
        "servingTempC": null,
        "glassVolumeMl": 120,
        "visual": {
          "assetPath": "/assets/cocktails/cocktail_36_pisco_sour.svg",
          "sourceBatch": "07",
          "sourceSlot": "r2c3",
          "generatedAt": "2026-08-13"
        }
      },
      "content": {
        "summary": "秘鲁的国民酸酒，蛋清打出一层绵密泡沫。",
        "reasons": [
          {
            "text": "干摇让蛋清起泡，入口像丝绸。",
            "annotationRationale": "dry shake 起泡",
            "confidence": "high"
          },
          {
            "text": "皮斯科果香配青柠，酸和果都很正。",
            "annotationRationale": "pisco+lime",
            "confidence": "high"
          }
        ],
        "story": "Pisco Sour 由秘鲁调酒师 Víctor Morris 于 1920 年代在利马创制，以国产皮斯科烈酒为基，后成为秘鲁与智利的国饮象征（两国皆声称起源）。",
        "altText": "苦精点三滴是经典装饰。",
        "collectionIds": [
          "classic_must"
        ],
        "barNotes": "皮斯科是葡萄蒸馏白兰地；怕生蛋可用蛋白粉替代。"
      },
      "provenance": {
        "recipeConfidence": "high",
        "sources": [
          "src-iba-pisco-sour",
          "src-diffords-pisco-sour"
        ],
        "reviewStatus": "approved"
      }
    }
  ]
};
