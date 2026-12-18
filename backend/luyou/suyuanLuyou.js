const express = require('express');
const router = express.Router();

const { huoquYewu, huoquJiaoyan } = require('../gongju/qukuailianKehu');
const { DANJU_MINGCHENG, JUE_SE_PEIZHI } = require('../peizhi/juesePeizhi');

/**
 * 汇总所有批次：按 pici 聚合链上业务记录
 */
function huizongPici(jilu) {
    const yiDengjiShangpin = new Set(
        jilu
            .filter((xiang) => xiang.leixing === 'shangpin' && xiang.yewu)
            .map((xiang) => xiang.yewu.id)
    );

    const biao = new Map();
    jilu
        .filter((xiang) => xiang.yewu && xiang.yewu.pici)
        .forEach((xiang) => {
            const { pici } = xiang.yewu;
            if (!biao.has(pici)) {
                biao.set(pici, {
                    pici,
                    shangpinId: xiang.yewu.shangpinId || '',
                    shangpinMingcheng: xiang.yewu.shangpinMingcheng || '',
                    jiluShu: 0,
                    danjuLeixing: new Set(),
                    canyuJuese: new Set(),
                    zuixinShijian: 0
                });
            }
            const xiangmu = biao.get(pici);
            xiangmu.jiluShu += 1;
            if (xiang.yewu.shangpinId) {
                xiangmu.shangpinId = xiang.yewu.shangpinId;
                xiangmu.shangpinMingcheng = xiang.yewu.shangpinMingcheng || xiangmu.shangpinMingcheng;
            }
            if (xiang.leixing === 'danzheng') {
                xiangmu.danjuLeixing.add(xiang.yewu.danjuLeixing);
            }
            if (xiang.qianming && xiang.qianming.juese) {
                xiangmu.canyuJuese.add(xiang.qianming.juese);
            }
            xiangmu.zuixinShijian = Math.max(xiangmu.zuixinShijian, xiang.qukuaiShijian || 0);
        });

    return Array.from(biao.values())
        .map((xiangmu) => ({
            ...xiangmu,
            jiluShu: xiangmu.jiluShu + (yiDengjiShangpin.has(xiangmu.shangpinId) ? 1 : 0),
            danjuLeixing: Array.from(xiangmu.danjuLeixing).map((leixing) => ({
                leixing,
                mingcheng: DANJU_MINGCHENG[leixing] || leixing
            })),
            canyuJuese: Array.from(xiangmu.canyuJuese).map((juese) => ({
                juese,
                mingcheng: JUE_SE_PEIZHI[juese] ? JUE_SE_PEIZHI[juese].mingcheng : juese
            }))
        }))
        .sort((a, b) => b.zuixinShijian - a.zuixinShijian);
}

// 批次列表
router.get('/', async (req, res) => {
    try {
        const jieguo = await huoquYewu(req.jiedianApi, {});
        res.json({ chenggong: true, pici: huizongPici(jieguo.jilu || []) });
    } catch (cuowu) {
        res.status(500).json({ chenggong: false, cuowu: cuowu.message });
    }
});

// 按食材编号追溯
router.get('/shangpin/:shangpinId', async (req, res) => {
    try {
        const { shangpinId } = req.params;
        const jieguo = await huoquYewu(req.jiedianApi, { shangpinId });
        res.json({
            chenggong: true,
            shangpinId,
            jilu: (jieguo.jilu || []).sort((a, b) => a.qukuaiHaoma - b.qukuaiHaoma)
        });
    } catch (cuowu) {
        res.status(500).json({ chenggong: false, cuowu: cuowu.message });
    }
});

// 按批次号查询完整溯源链路
router.get('/:pici', async (req, res) => {
    try {
        const { pici } = req.params;
        const [yewuJieguo, jiaoyanJieguo] = await Promise.all([
            huoquYewu(req.jiedianApi, { pici }),
            huoquJiaoyan(req.jiedianApi)
        ]);

        const jilu = (yewuJieguo.jilu || [])
            .map((xiang) => ({
                qukuaiHaoma: xiang.qukuaiHaoma,
                qukuaiShijian: xiang.qukuaiShijian,
                qukuaiHash: xiang.qukuaiHash,
                leixing: xiang.leixing,
                juese: xiang.qianming ? xiang.qianming.juese : '',
                jueseMingcheng: xiang.qianming && JUE_SE_PEIZHI[xiang.qianming.juese]
                    ? JUE_SE_PEIZHI[xiang.qianming.juese].mingcheng
                    : '',
                danjuLeixing: xiang.yewu ? xiang.yewu.danjuLeixing : '',
                danjuMingcheng: xiang.yewu && xiang.yewu.danjuLeixing
                    ? DANJU_MINGCHENG[xiang.yewu.danjuLeixing] || xiang.yewu.danjuLeixing
                    : '',
                yewu: xiang.yewu,
                qianmingShijian: xiang.qianming ? xiang.qianming.shijian : null
            }))
            .sort((a, b) => a.qukuaiHaoma - b.qukuaiHaoma);

        if (jilu.length === 0) {
            return res.status(404).json({ chenggong: false, cuowu: `未找到批次 ${pici} 的溯源记录` });
        }

        // 把批次关联的食材登记区块也并入时间线
        const guanlianShangpinId = jilu
            .map((xiang) => xiang.yewu && xiang.yewu.shangpinId)
            .find((id) => Boolean(id));
        if (guanlianShangpinId) {
            const shangpinJieguo = await huoquYewu(req.jiedianApi, { leixing: 'shangpin' });
            const dengjiJilu = (shangpinJieguo.jilu || [])
                .filter((xiang) => xiang.yewu && xiang.yewu.id === guanlianShangpinId)
                .sort((a, b) => b.qukuaiHaoma - a.qukuaiHaoma)[0];
            if (dengjiJilu && !jilu.some((xiang) => xiang.qukuaiHaoma === dengjiJilu.qukuaiHaoma)) {
                jilu.unshift({
                    qukuaiHaoma: dengjiJilu.qukuaiHaoma,
                    qukuaiShijian: dengjiJilu.qukuaiShijian,
                    qukuaiHash: dengjiJilu.qukuaiHash,
                    leixing: 'shangpin',
                    juese: dengjiJilu.qianming ? dengjiJilu.qianming.juese : '',
                    jueseMingcheng: dengjiJilu.qianming && JUE_SE_PEIZHI[dengjiJilu.qianming.juese]
                        ? JUE_SE_PEIZHI[dengjiJilu.qianming.juese].mingcheng
                        : '',
                    danjuLeixing: '',
                    danjuMingcheng: '食材登记',
                    yewu: dengjiJilu.yewu,
                    qianmingShijian: dengjiJilu.qianming ? dengjiJilu.qianming.shijian : null
                });
            }
        }

        const shangpinJilu = jilu.find((xiang) => xiang.leixing === 'shangpin');

        return res.json({
            chenggong: true,
            pici,
            shangpin: shangpinJilu ? shangpinJilu.yewu : null,
            jishu: jilu.length,
            lianJiaoyan: jiaoyanJieguo,
            jilu
        });
    } catch (cuowu) {
        return res.status(500).json({ chenggong: false, cuowu: cuowu.message });
    }
});

module.exports = router;
