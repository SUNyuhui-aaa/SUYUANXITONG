const fs = require('fs');
const path = require('path');

const SHUJU_MULU = path.join(__dirname, '..', 'data');

function quebaoMulu() {
    if (!fs.existsSync(SHUJU_MULU)) {
        fs.mkdirSync(SHUJU_MULU, { recursive: true });
    }
}

/**
 * 读取本地缓存数据（商品、单据等展示用缓存）
 */
function duqu(mingcheng, moren = null) {
    try {
        const lujing = path.join(SHUJU_MULU, `${mingcheng}.json`);
        if (!fs.existsSync(lujing)) {
            return moren;
        }
        return JSON.parse(fs.readFileSync(lujing, 'utf8'));
    } catch (cuowu) {
        console.error(`读取本地数据 ${mingcheng} 失败:`, cuowu.message);
        return moren;
    }
}

/**
 * 覆盖写入本地缓存
 */
function baocun(mingcheng, shuju) {
    quebaoMulu();
    const lujing = path.join(SHUJU_MULU, `${mingcheng}.json`);
    fs.writeFileSync(lujing, JSON.stringify(shuju, null, 2), 'utf8');
    return shuju;
}

/**
 * 追加一条记录到本地缓存数组
 */
function zhuijia(mingcheng, tiaomu) {
    const liebiao = duqu(mingcheng, []);
    liebiao.push(tiaomu);
    baocun(mingcheng, liebiao);
    return liebiao;
}

module.exports = {
    duqu,
    baocun,
    zhuijia
};
