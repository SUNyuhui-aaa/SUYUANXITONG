const { QUERY_LATEST, QUERY_ALL, RESPONSE_BLOCKCHAIN } = require('./messages-type');

/**
 * 解析一行 JSON 消息，失败返回 null
 */
function jiexiXiaoxi(zifuchuan) {
    try {
        return JSON.parse(zifuchuan);
    } catch (cuowu) {
        return null;
    }
}

/**
 * 组装“完整链”响应
 */
function goujianQuanbuXiangying(blockchain) {
    return JSON.stringify({
        type: RESPONSE_BLOCKCHAIN,
        data: blockchain.get()
    });
}

/**
 * 组装“最新区块”响应
 */
function goujianZuixinXiangying(blockchain) {
    return JSON.stringify({
        type: RESPONSE_BLOCKCHAIN,
        data: [blockchain.latestBlock]
    });
}

/**
 * 处理来自某个邻居连接的消息
 */
function chuliLaiwen(blockchain, p2p, socket, xiaoxi) {
    if (!xiaoxi || !xiaoxi.type) {
        return;
    }

    if (xiaoxi.type === QUERY_LATEST) {
        p2p.fasong(socket, goujianZuixinXiangying(blockchain));
        return;
    }

    if (xiaoxi.type === QUERY_ALL) {
        p2p.fasong(socket, goujianQuanbuXiangying(blockchain));
        return;
    }

    if (xiaoxi.type === RESPONSE_BLOCKCHAIN) {
        const laiyuanLian = xiaoxi.data;
        if (!Array.isArray(laiyuanLian) || laiyuanLian.length === 0) {
            return;
        }

        // 只收到单个最新块时：能接上就追加，落后太多则主动拉取完整链
        if (laiyuanLian.length === 1) {
            const [zuiXin] = laiyuanLian;
            if (!zuiXin) {
                return;
            }
            if (zuiXin.index === blockchain.latestBlock.index + 1) {
                try {
                    blockchain.addBlock(zuiXin);
                    p2p.guangboZuixin();
                } catch (cuowu) {
                    // 忽略重复/竞态产生的无效追加
                }
            } else if (zuiXin.index > blockchain.latestBlock.index + 1) {
                // 中间有缺口，向该邻居请求完整链
                p2p.fasong(socket, JSON.stringify({ type: QUERY_ALL }));
            }
            return;
        }

        try {
            const yiTihuan = blockchain.replaceChain(laiyuanLian);
            if (yiTihuan) {
                p2p.guangboQuanbu();
            }
        } catch (cuowu) {
            console.log('=-=-=-=-=-=', '收到无效链，已拒绝:', cuowu.message);
        }
    }
}

module.exports = {
    jiexiXiaoxi,
    goujianQuanbuXiangying,
    goujianZuixinXiangying,
    chuliLaiwen
};
