// 最小全局声明：未在工程中引入 miniprogram-api-typings 时，保证 TS 可编译。
// 生产环境建议安装 wechat-miniprogram/api-typings 以获得完整类型。
declare const wx: any;
declare const Page: any;
declare const Component: any;
declare const App: any;
declare function getApp(): any;
declare function getCurrentPages(): any[];
