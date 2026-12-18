import { ref } from 'vue';

// 三个参与方的固定配置，前端所有请求都从这里取地址和权限
export const JUE_SE_ZIDIAN = {
    gongyingshang: {
        juese: 'gongyingshang',
        mingcheng: '供应商',
        jianjie: '食材登记、送货单、检验报告',
        apiDizhi: 'http://127.0.0.1:4101',
        keDengjiShangpin: true,
        keYongDanju: [
            { leixing: 'songhuo', mingcheng: '送货单' },
            { leixing: 'jianyan', mingcheng: '检验报告' }
        ]
    },
    shitang: {
        juese: 'shitang',
        mingcheng: '食堂',
        jianjie: '采购、验收入库、出库领用',
        apiDizhi: 'http://127.0.0.1:4102',
        keDengjiShangpin: false,
        keYongDanju: [
            { leixing: 'caigou', mingcheng: '采购单' },
            { leixing: 'yanshou', mingcheng: '验收单' },
            { leixing: 'chuku', mingcheng: '出库单' }
        ]
    },
    xuexiao: {
        juese: 'xuexiao',
        mingcheng: '学校监管',
        jianjie: '监管抽检、全链追溯',
        apiDizhi: 'http://127.0.0.1:4103',
        keDengjiShangpin: true,
        keYongDanju: [
            { leixing: 'jianyan', mingcheng: '检验报告' },
            { leixing: 'jianguan', mingcheng: '监管抽检' }
        ]
    }
};

export const suoyouJuese = Object.keys(JUE_SE_ZIDIAN);

const CUNCHU_JIAN = 'suyuan-dangqian-juese';
const shangciJuese = typeof localStorage === 'undefined' ? null : localStorage.getItem(CUNCHU_JIAN);

export const dangqianJuese = ref(JUE_SE_ZIDIAN[shangciJuese] ? shangciJuese : 'gongyingshang');

export function qiehuanJuese(juese) {
    if (!JUE_SE_ZIDIAN[juese]) {
        return;
    }
    dangqianJuese.value = juese;
    if (typeof localStorage !== 'undefined') {
        localStorage.setItem(CUNCHU_JIAN, juese);
    }
}
