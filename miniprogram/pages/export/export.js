"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// P3 · 导出页（行为数据导出 / 单杯卖点·买点导出 共用；标题由来源写入 exportTitle）
Page({
    data: {
        title: '导出内容',
        json: '',
        len: 0
    },
    onLoad: function () {
        var title = wx.getStorageSync('exportTitle') || '导出内容';
        var json = wx.getStorageSync('exportBuffer') || '';
        wx.removeStorageSync('exportBuffer');
        wx.removeStorageSync('exportTitle');
        this.setData({ title: title, json: json, len: json.length });
    },
    onCopy: function () {
        if (!this.data.json)
            return;
        wx.setClipboardData({
            data: this.data.json,
            success: function () { wx.showToast({ title: '已复制', icon: 'success' }); }
        });
    },
    onBack: function () {
        wx.navigateBack();
    }
});
