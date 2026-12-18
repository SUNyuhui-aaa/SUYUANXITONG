const crypto = require('crypto');

/**
 * 单据类型 -> 允许提交的角色
 * 供应商：送货单、检验报告
 * 食堂：采购单、验收单、出库单
 * 学校监管：检验报告、监管抽检
 */
const DANJU_QUANXIAN = {
    caigou: ['shitang'],
    songhuo: ['gongyingshang'],
    yanshou: ['shitang'],
    chuku: ['shitang'],
    jianyan: ['gongyingshang', 'xuexiao'],
    jianguan: ['xuexiao']
};

// 食材商品登记角色
const SHANGPIN_QUANXIAN = ['gongyingshang', 'xuexiao'];

/**
 * 稳定序列化：递归按 key 排序后再 JSON.stringify。
 * 签名端与验签端使用同一算法，保证跨进程、跨节点结果一致。
 */
function wendingXuliehua(zhi) {
    if (zhi === null || typeof zhi !== 'object') {
        return JSON.stringify(zhi);
    }
    if (Array.isArray(zhi)) {
        return `[${zhi.map((xiang) => wendingXuliehua(xiang)).join(',')}]`;
    }
    const jian = Object.keys(zhi).sort();
    const neirong = jian
        .map((k) => `${JSON.stringify(k)}:${wendingXuliehua(zhi[k])}`)
        .join(',');
    return `{${neirong}}`;
}

/**
 * 被签名的明文内容
 */
function qianmingNeirong(leixing, yewu, juese, shijian) {
    return wendingXuliehua({ leixing, yewu, juese, shijian });
}

/**
 * 检查角色是否有权提交该业务，合法返回 null
 */
function jianchaQuanxian(leixing, yewu, juese) {
    if (leixing === 'shangpin') {
        return SHANGPIN_QUANXIAN.includes(juese)
            ? null
            : `角色 ${juese} 无权登记食材商品`;
    }

    if (leixing !== 'danzheng') {
        return `未知的业务类型: ${leixing}`;
    }

    const danjuLeixing = yewu && yewu.danjuLeixing;
    const yunxuJuese = DANJU_QUANXIAN[danjuLeixing];
    if (!yunxuJuese) {
        return `未知的单据类型: ${danjuLeixing}`;
    }
    if (!yunxuJuese.includes(juese)) {
        return `角色 ${juese} 无权提交 ${danjuLeixing} 单据`;
    }
    return null;
}

/**
 * 校验区块中业务数据的 Ed25519 签名与角色权限。
 * 合法返回 null，非法返回错误原因。
 */
function jiaoyanShijianQianming(data) {
    if (!data || typeof data !== 'object') {
        return '业务数据为空';
    }

    const { leixing, yewu, qianming } = data;
    if (!leixing) {
        return '缺少业务类型 leixing';
    }
    if (!yewu || typeof yewu !== 'object') {
        return '缺少业务内容 yewu';
    }
    if (!qianming || !qianming.juese || !qianming.gongkaiyao || !qianming.qianming || !qianming.shijian) {
        return '签名信息不完整';
    }

    const cuowuQuanxian = jianchaQuanxian(leixing, yewu, qianming.juese);
    if (cuowuQuanxian) {
        return cuowuQuanxian;
    }

    try {
        const gongkaiyao = crypto.createPublicKey({
            key: Buffer.from(qianming.gongkaiyao, 'base64'),
            format: 'der',
            type: 'spki'
        });
        const mingwen = Buffer.from(
            qianmingNeirong(leixing, yewu, qianming.juese, qianming.shijian),
            'utf8'
        );
        const qianmingHuan = Buffer.from(qianming.qianming, 'base64');
        const hefa = crypto.verify(null, mingwen, gongkaiyao, qianmingHuan);
        if (!hefa) {
            return '数字签名校验失败';
        }
    } catch (cuowu) {
        return `数字签名解析失败: ${cuowu.message}`;
    }

    return null;
}

module.exports = {
    DANJU_QUANXIAN,
    SHANGPIN_QUANXIAN,
    wendingXuliehua,
    qianmingNeirong,
    jianchaQuanxian,
    jiaoyanShijianQianming
};
