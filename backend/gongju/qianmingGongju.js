const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const MIYAO_MULU = path.join(__dirname, '..', 'data');

/**
 * 稳定序列化：递归按 key 排序，与 contracts/qianmingJiaoyan.js 完全一致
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
 * 读取角色密钥；首次运行自动生成 Ed25519 密钥对并持久化
 */
function huoquMiyao(juese) {
    const lujing = path.join(MIYAO_MULU, `miyao-${juese}.json`);
    if (fs.existsSync(lujing)) {
        return JSON.parse(fs.readFileSync(lujing, 'utf8'));
    }

    const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519');
    const miyao = {
        juese,
        gongkaiyao: publicKey.export({ type: 'spki', format: 'der' }).toString('base64'),
        siyao: privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64'),
        chuangjianShijian: Date.now()
    };

    if (!fs.existsSync(MIYAO_MULU)) {
        fs.mkdirSync(MIYAO_MULU, { recursive: true });
    }
    fs.writeFileSync(lujing, JSON.stringify(miyao, null, 2), 'utf8');
    return miyao;
}

/**
 * 对业务数据签名，返回区块所需的 qianming 对象
 */
function qianmingYewu(juese, leixing, yewu) {
    const miyao = huoquMiyao(juese);
    const shijian = Date.now();
    const mingwen = Buffer.from(
        wendingXuliehua({ leixing, yewu, juese, shijian }),
        'utf8'
    );
    const siyao = crypto.createPrivateKey({
        key: Buffer.from(miyao.siyao, 'base64'),
        format: 'der',
        type: 'pkcs8'
    });
    const qianming = crypto.sign(null, mingwen, siyao).toString('base64');

    return {
        juese,
        gongkaiyao: miyao.gongkaiyao,
        qianming,
        shijian
    };
}

module.exports = {
    wendingXuliehua,
    huoquMiyao,
    qianmingYewu
};
