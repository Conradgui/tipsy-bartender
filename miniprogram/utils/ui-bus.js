"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setTabBarHidden = setTabBarHidden;
exports.onTabBarHidden = onTabBarHidden;
const listeners = [];
function setTabBarHidden(hidden) {
    // slice 防止 listener 内部取消订阅导致下标错位
    listeners.slice().forEach((cb) => {
        try {
            cb(hidden);
        }
        catch (e) {
            // ignore
        }
    });
}
function onTabBarHidden(cb) {
    listeners.push(cb);
    return () => {
        const i = listeners.indexOf(cb);
        if (i >= 0)
            listeners.splice(i, 1);
    };
}
