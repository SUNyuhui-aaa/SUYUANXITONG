/**
 * 区块链节点 HTTP 客户端：后端通过它与 contracts 节点交互
 */

async function qingqiu(jiedianApi, lujing, fangfa = 'GET', tizhi = null) {
    const xuanxiang = {
        method: fangfa,
        headers: { 'Content-Type': 'application/json' }
    };
    if (tizhi) {
        xuanxiang.body = JSON.stringify(tizhi);
    }

    const xiangying = await fetch(`${jiedianApi}${lujing}`, xuanxiang);
    let shuju = {};
    try {
        shuju = await xiangying.json();
    } catch (cuowu) {
        shuju = { cuowu: '节点返回内容无法解析' };
    }

    if (!xiangying.ok || shuju.chenggong === false) {
        throw new Error(shuju.cuowu || `节点请求失败: HTTP ${xiangying.status}`);
    }
    return shuju;
}

async function huoquJiedianXinxi(jiedianApi) {
    return qingqiu(jiedianApi, '/api/jiedian');
}

async function tijiaoJilu(jiedianApi, xiang) {
    return qingqiu(jiedianApi, '/api/qukuai', 'POST', xiang);
}

async function huoquQukuai(jiedianApi) {
    return qingqiu(jiedianApi, '/api/qukuai');
}

async function huoquJiaoyan(jiedianApi) {
    return qingqiu(jiedianApi, '/api/jiaoyan');
}

async function huoquYewu(jiedianApi, canshu = {}) {
    const guolv = Object.keys(canshu)
        .filter((k) => canshu[k] !== undefined && canshu[k] !== '')
        .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(canshu[k])}`)
        .join('&');
    return qingqiu(jiedianApi, `/api/yewu${guolv ? `?${guolv}` : ''}`);
}

module.exports = {
    qingqiu,
    huoquJiedianXinxi,
    tijiaoJilu,
    huoquQukuai,
    huoquJiaoyan,
    huoquYewu
};
