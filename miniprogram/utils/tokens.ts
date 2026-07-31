// 设计 Token（供 TS 逻辑使用，与 app.wxss CSS 变量保持一致）

export const TOKENS = {
  cream: '#22262A',
  white: '#2C3136',
  amberFill: '#D98B2B',
  amberInk: '#ECB35E',
  onAmber: '#1E2724',
  brass: '#C29C5E',
  teal: '#54A89E',
  ink: '#ECE9E3',
  sub: '#AEB4B0',
  place: '#828A86',
  border: '#3A4145'
};

// 程序化 Hero / Mini Drink Visual 酒液配色（设计系统 §2）
// 三种杯型：highball / rocks / coupe
export interface LiquidGradient {
  c1: string;
  c2: string;
}

export const LIQUID: Record<string, LiquidGradient> = {
  classic: { c1: '#E8B04B', c2: '#C8772A' },       // 经典鸡尾酒（琥珀金）
  citrus: { c1: '#F4C95D', c2: '#E0992B' },        // 便利店·柑橘
  tea: { c1: '#C9A86A', c2: '#9C7B3F' },           // 便利店·茶系
  berry: { c1: '#C75B7A', c2: '#8E2F4F' },         // 联网特调·莓果
  grass: { c1: '#7FB38A', c2: '#3F7A52' },         // 联网特调·青草
  grapefruit: { c1: '#F2A9B4', c2: '#D86E86' },    // 西柚（Paloma）
  bitter: { c1: '#D9663F', c2: '#9E3318' },        // 苦甜红橙（Negroni / Campari）
  amber: { c1: '#C9802F', c2: '#8A4E1B' },         // 深琥珀（Manhattan）
  ginger: { c1: '#E8D4A6', c2: '#BC9D5C' },        // 姜淡金（Moscow Mule）
  tropical: { c1: '#F0A24B', c2: '#C7661C' },      // 热带橙（Mai Tai）
  sake: { c1: '#DCE7E0', c2: '#A6BEB0' },          // 清酒玉白（Saketini）
  clear: { c1: '#CFE2EA', c2: '#9CB7C4' }          // 无色冷调（Vodka Martini）
};

export type GlassType = 'highball' | 'rocks' | 'coupe' | 'collins' | 'mug';
