/**
 * 角色配置：
 * 每个参与方 = 一个区块链节点(contracts) + 一个业务后端(backend)
 */
const JUE_SE_PEIZHI = {
    gongyingshang: {
        juese: 'gongyingshang',
        mingcheng: '供应商',
        jianjie: '负责食材登记、送货单与检验报告上链',
        apiDuankou: 4101,
        jiedianApi: 'http://127.0.0.1:3001',
        p2pDuankou: 2727,
        keDengjiShangpin: true,
        keYongDanju: ['songhuo', 'jianyan']
    },
    shitang: {
        juese: 'shitang',
        mingcheng: '食堂',
        jianjie: '负责采购、验收入库、出库领用登记',
        apiDuankou: 4102,
        jiedianApi: 'http://127.0.0.1:3002',
        p2pDuankou: 2728,
        keDengjiShangpin: false,
        keYongDanju: ['caigou', 'yanshou', 'chuku']
    },
    xuexiao: {
        juese: 'xuexiao',
        mingcheng: '学校监管',
        jianjie: '负责监管抽检、检验报告复核与全链追溯',
        apiDuankou: 4103,
        jiedianApi: 'http://127.0.0.1:3003',
        p2pDuankou: 2729,
        keDengjiShangpin: true,
        keYongDanju: ['jianyan', 'jianguan']
    }
};

const DANJU_MINGCHENG = {
    caigou: '采购单',
    songhuo: '送货单',
    yanshou: '验收单',
    chuku: '出库单',
    jianyan: '检验报告',
    jianguan: '监管抽检'
};

module.exports = {
    JUE_SE_PEIZHI,
    DANJU_MINGCHENG,
    suoyouJuese: Object.keys(JUE_SE_PEIZHI)
};
