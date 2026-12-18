/**
 * 后端联调自检脚本：
 * 1. 检查三个区块链节点是否在线
 * 2. 检查三个业务后端是否在线
 * 3. 检查链上数据与整链校验状态
 *
 * 使用前请先启动 contracts 三个节点与 backend 三个服务。
 */
const { JUE_SE_PEIZHI } = require('./peizhi/juesePeizhi');

async function qingqiuJson(url) {
    const xiangying = await fetch(url);
    if (!xiangying.ok) {
        throw new Error(`HTTP ${xiangying.status}`);
    }
    return xiangying.json();
}

async function jianchaJiedian(juese, peizhi) {
    try {
        const xinxi = await qingqiuJson(`${peizhi.jiedianApi}/api/jiedian`);
        const jiaoyan = await qingqiuJson(`${peizhi.jiedianApi}/api/jiaoyan`);
        return {
            mingcheng: `${peizhi.mingcheng}节点`,
            zhuangtai: '正常',
            xinxi: `高度 ${xinxi.gaodu}，P2P 连接 ${xinxi.lianjie} 个，${jiaoyan.reason}`
        };
    } catch (cuowu) {
        return { mingcheng: `${peizhi.mingcheng}节点`, zhuangtai: '失败', xinxi: cuowu.message };
    }
}

async function jianchaHoudDuan(peizhi) {
    try {
        const xinxi = await qingqiuJson(`http://127.0.0.1:${peizhi.apiDuankou}/api/xinxi`);
        return {
            mingcheng: `${peizhi.mingcheng}后端`,
            zhuangtai: '正常',
            xinxi: `角色 ${xinxi.mingcheng}，可用单据 ${xinxi.keYongDanju.map((x) => x.mingcheng).join('/')}`
        };
    } catch (cuowu) {
        return { mingcheng: `${peizhi.mingcheng}后端`, zhuangtai: '失败', xinxi: cuowu.message };
    }
}

async function zhixing() {
    const renwu = [];
    Object.values(JUE_SE_PEIZHI).forEach((peizhi) => {
        renwu.push(jianchaJiedian(peizhi.juese, peizhi));
        renwu.push(jianchaHoudDuan(peizhi));
    });

    const jieguo = await Promise.all(renwu);
    console.table(jieguo);

    const shibai = jieguo.filter((xiang) => xiang.zhuangtai !== '正常');
    process.exitCode = shibai.length > 0 ? 1 : 0;
}

zhixing();
