const express = require('express');
const router = express.Router();

const { qianmingYewu } = require('../gongju/qianmingGongju');
const { tijiaoJilu, huoquYewu } = require('../gongju/qukuailianKehu');
const { JUE_SE_PEIZHI } = require('../peizhi/juesePeizhi');

/**
 * 从链上记录中整理食材商品（同一 id 以最新区块为准）
 */
function zhengliShangpin(jilu) {
    const biao = new Map();
    jilu
        .filter((xiang) => xiang.leixing === 'shangpin')
        .forEach((xiang) => {
            biao.set(xiang.yewu.id, {
                ...xiang.yewu,
                qukuaiHaoma: xiang.qukuaiHaoma,
                shanglianshijian: xiang.qukuaiShijian
            });
        });
    return Array.from(biao.values());
}

// 查询食材商品列表
router.get('/', async (req, res) => {
    try {
        const jieguo = await huoquYewu(req.jiedianApi, { leixing: 'shangpin' });
        res.json({ chenggong: true, shangpin: zhengliShangpin(jieguo.jilu || []) });
    } catch (cuowu) {
        res.status(500).json({ chenggong: false, cuowu: cuowu.message });
    }
});

// 登记食材商品（供应商 / 学校）
router.post('/', async (req, res) => {
    try {
        const peizhi = JUE_SE_PEIZHI[req.juese];
        if (!peizhi.keDengjiShangpin) {
            return res.status(403).json({ chenggong: false, cuowu: `角色「${peizhi.mingcheng}」无权登记食材商品` });
        }

        const {
            id,
            mingcheng,
            pinlei,
            guige = '',
            danwei = '',
            shengchanChangjia = '',
            baozhiqi = '',
            jianyanBaogao = ''
        } = req.body || {};

        if (!id || !mingcheng || !pinlei) {
            return res.status(400).json({ chenggong: false, cuowu: '食材编号 id、名称 mingcheng、类别 pinlei 必填' });
        }

        const yewu = {
            id,
            mingcheng,
            pinlei,
            guige,
            danwei,
            shengchanChangjia,
            baozhiqi,
            jianyanBaogao,
            dengjiJuese: req.juese
        };
        const qianming = qianmingYewu(req.juese, 'shangpin', yewu);
        const jieguo = await tijiaoJilu(req.jiedianApi, { leixing: 'shangpin', yewu, qianming });

        return res.json({ chenggong: true, qukuai: jieguo.qukuai });
    } catch (cuowu) {
        return res.status(500).json({ chenggong: false, cuowu: cuowu.message });
    }
});

module.exports = router;
