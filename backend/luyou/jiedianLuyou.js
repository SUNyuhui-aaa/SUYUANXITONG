const express = require('express');
const router = express.Router();

const { huoquJiedianXinxi, huoquQukuai, huoquJiaoyan } = require('../gongju/qukuailianKehu');
const { JUE_SE_PEIZHI } = require('../peizhi/juesePeizhi');

// 当前角色对应的区块链节点状态
router.get('/', async (req, res) => {
    try {
        const peizhi = JUE_SE_PEIZHI[req.juese];
        const [xinxi, jiaoyan] = await Promise.all([
            huoquJiedianXinxi(req.jiedianApi),
            huoquJiaoyan(req.jiedianApi)
        ]);
        res.json({
            chenggong: true,
            dangqianJuese: {
                juese: peizhi.juese,
                mingcheng: peizhi.mingcheng,
                jianjie: peizhi.jianjie,
                keYongDanju: peizhi.keYongDanju,
                keDengjiShangpin: peizhi.keDengjiShangpin
            },
            jiedian: xinxi,
            jiaoyan
        });
    } catch (cuowu) {
        res.status(500).json({ chenggong: false, cuowu: cuowu.message });
    }
});

// 区块链浏览器：完整区块列表
router.get('/qukuai', async (req, res) => {
    try {
        const jieguo = await huoquQukuai(req.jiedianApi);
        res.json({ chenggong: true, ...jieguo });
    } catch (cuowu) {
        res.status(500).json({ chenggong: false, cuowu: cuowu.message });
    }
});

// 单独校验整条链
router.get('/jiaoyan', async (req, res) => {
    try {
        const jieguo = await huoquJiaoyan(req.jiedianApi);
        res.json({ chenggong: true, ...jieguo });
    } catch (cuowu) {
        res.status(500).json({ chenggong: false, cuowu: cuowu.message });
    }
});

module.exports = router;
