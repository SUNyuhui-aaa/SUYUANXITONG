const express = require('express');
const router = express.Router();

const { qianmingYewu } = require('../gongju/qianmingGongju');
const { tijiaoJilu, huoquYewu } = require('../gongju/qukuailianKehu');
const { JUE_SE_PEIZHI, DANJU_MINGCHENG } = require('../peizhi/juesePeizhi');

// 查询单据列表
router.get('/', async (req, res) => {
    try {
        const { pici, danjuLeixing, shangpinId } = req.query;
        const jieguo = await huoquYewu(req.jiedianApi, { leixing: 'danzheng', pici, shangpinId });
        let jilu = (jieguo.jilu || []).map((xiang) => ({
            ...xiang,
            danjuMingcheng: DANJU_MINGCHENG[xiang.yewu.danjuLeixing] || xiang.yewu.danjuLeixing
        }));
        if (danjuLeixing) {
            jilu = jilu.filter((xiang) => xiang.yewu.danjuLeixing === danjuLeixing);
        }
        jilu.sort((a, b) => b.qukuaiHaoma - a.qukuaiHaoma);
        res.json({ chenggong: true, danzheng: jilu });
    } catch (cuowu) {
        res.status(500).json({ chenggong: false, cuowu: cuowu.message });
    }
});

// 新建单据并上链
router.post('/', async (req, res) => {
    try {
        const peizhi = JUE_SE_PEIZHI[req.juese];
        const {
            danjuLeixing,
            pici,
            shangpinId = '',
            shangpinMingcheng = '',
            shuliang = null,
            danwei = '',
            gongyingshang = '',
            jianyanJieguo = '',
            jianyanBaogaoHao = '',
            beizhu = ''
        } = req.body || {};

        if (!danjuLeixing || !pici) {
            return res.status(400).json({ chenggong: false, cuowu: '单据类型 danjuLeixing、批次号 pici 必填' });
        }
        if (!peizhi.keYongDanju.includes(danjuLeixing)) {
            return res.status(403).json({
                chenggong: false,
                cuowu: `角色「${peizhi.mingcheng}」无权提交${DANJU_MINGCHENG[danjuLeixing] || danjuLeixing}`
            });
        }

        const yewu = {
            danjuLeixing,
            pici,
            shangpinId,
            shangpinMingcheng,
            shuliang: shuliang === null || shuliang === '' ? null : Number(shuliang),
            danwei,
            gongyingshang,
            jianyanJieguo,
            jianyanBaogaoHao,
            beizhu,
            dengjiJuese: req.juese
        };
        const qianming = qianmingYewu(req.juese, 'danzheng', yewu);
        const jieguo = await tijiaoJilu(req.jiedianApi, { leixing: 'danzheng', yewu, qianming });

        return res.json({
            chenggong: true,
            danjuMingcheng: DANJU_MINGCHENG[danjuLeixing],
            qukuai: jieguo.qukuai
        });
    } catch (cuowu) {
        return res.status(500).json({ chenggong: false, cuowu: cuowu.message });
    }
});

module.exports = router;
