const express = require('express');
const cors = require('cors');
const { jiaoyanShijianQianming } = require('./qianmingJiaoyan');

/**
 * 启动单个区块链节点的 HTTP API 服务
 */
function qidongJiedianFuwu({ apiDuankou, jiedianJuese, blockchain, p2p }) {
    const app = express();
    app.use(cors());
    app.use(express.json({ limit: '5mb' }));

    // 健康检查
    app.get('/health', (req, res) => {
        res.json({ zhuangtai: 'ok', juese: jiedianJuese });
    });

    // 节点基本信息
    app.get('/api/jiedian', (req, res) => {
        res.json({
            juese: jiedianJuese,
            p2pDuankou: p2p && p2p.fuwuQi ? p2p.fuwuQi.address().port : null,
            apiDuankou,
            gaodu: blockchain.get().length,
            zuixinHash: blockchain.latestBlock.hash,
            linju: p2p ? p2p.liechuLinju() : [],
            lianjie: p2p ? p2p.sockets.size : 0
        });
    });

    // 查询完整区块链
    app.get('/api/qukuai', (req, res) => {
        const lian = blockchain.get();
        res.json({
            gaodu: lian.length,
            qukuai: lian
        });
    });

    // 按高度查询单个区块
    app.get('/api/qukuai/:index', (req, res) => {
        const index = Number(req.params.index);
        const qukuai = blockchain.get().find((xiang) => xiang.index === index);
        if (!qukuai) {
            return res.status(404).json({ chenggong: false, cuowu: '区块不存在' });
        }
        return res.json({ chenggong: true, qukuai });
    });

    // 提交业务数据：验签 -> 验权限 -> 挖矿 -> 广播
    app.post('/api/qukuai', (req, res) => {
        const { leixing, yewu, qianming } = req.body || {};
        const shijian = { leixing, yewu, qianming };

        const cuowu = jiaoyanShijianQianming(shijian);
        if (cuowu) {
            return res.status(400).json({ chenggong: false, cuowu });
        }

        try {
            const qukuai = blockchain.mine(shijian);
            if (p2p) {
                p2p.guangboZuixin();
            }
            return res.json({ chenggong: true, qukuai });
        } catch (cuowuShang) {
            return res.status(500).json({ chenggong: false, cuowu: cuowuShang.message || '上链失败' });
        }
    });

    // 校验整条链
    app.get('/api/jiaoyan', (req, res) => {
        const jieguo = blockchain.jiaoyanQukuailianXiangqing();
        res.json(jieguo);
    });

    // 按条件查询链上业务记录
    app.get('/api/yewu', (req, res) => {
        const { pici, leixing, shangpinId } = req.query;
        const jilu = blockchain
            .get()
            .filter((qukuai) => qukuai.index > 0)
            .map((qukuai) => ({
                qukuaiHaoma: qukuai.index,
                qukuaiShijian: qukuai.timestamp,
                qukuaiHash: qukuai.hash,
                ...qukuai.data
            }))
            .filter((xiang) => (leixing ? xiang.leixing === leixing : true))
            .filter((xiang) => (pici ? xiang.yewu && xiang.yewu.pici === pici : true))
            .filter((xiang) => (shangpinId ? xiang.yewu && xiang.yewu.shangpinId === shangpinId : true));

        res.json({ zongshu: jilu.length, jilu });
    });

    // 查看/新增邻居节点
    app.get('/api/linju', (req, res) => {
        res.json({ linju: p2p ? p2p.liechuLinju() : [] });
    });

    app.post('/api/linju', (req, res) => {
        const { host, port } = req.body || {};
        if (!host || !port) {
            return res.status(400).json({ chenggong: false, cuowu: 'host 与 port 必填' });
        }
        if (p2p) {
            p2p.connectToPeer(host, Number(port));
        }
        return res.json({ chenggong: true, linju: p2p ? p2p.liechuLinju() : [] });
    });

    const fuwuQi = app.listen(apiDuankou, '127.0.0.1', () => {
        console.log('+-+-+-+-+-+-+-+-+', `[${jiedianJuese}] HTTP API 已启动: http://127.0.0.1:${apiDuankou}`);
    });

    return fuwuQi;
}

module.exports = {
    qidongJiedianFuwu
};
