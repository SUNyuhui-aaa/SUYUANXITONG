import { JUE_SE_ZIDIAN, dangqianJuese } from '../peizhi/jueseZidian';

// 统一请求出口，按当前身份自动切换后端地址
export async function syQingqiu(lujing, fangfa = 'GET', tizhi = null) {
    const peizhi = JUE_SE_ZIDIAN[dangqianJuese.value];
    const xuanxiang = {
        method: fangfa,
        headers: { 'Content-Type': 'application/json' }
    };
    if (tizhi) {
        xuanxiang.body = JSON.stringify(tizhi);
    }

    const xiangying = await fetch(`${peizhi.apiDizhi}${lujing}`, xuanxiang);
    let shuju = {};
    try {
        shuju = await xiangying.json();
    } catch (cuowu) {
        shuju = { cuowu: '返回内容无法解析' };
    }

    if (!xiangying.ok || shuju.chenggong === false) {
        throw new Error(shuju.cuowu || `请求失败：HTTP ${xiangying.status}`);
    }
    return shuju;
}
