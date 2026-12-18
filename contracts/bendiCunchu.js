const fs = require('fs');
const path = require('path');

/**
 * 确保账本所在目录存在
 */
function quebaoMulu(cunchuLujing) {
    const mulu = path.dirname(cunchuLujing);
    if (!fs.existsSync(mulu)) {
        fs.mkdirSync(mulu, { recursive: true });
    }
}

/**
 * 读取本地账本，文件不存在或损坏时返回 null
 */
function syDuquQukuailian(cunchuLujing) {
    try {
        if (!cunchuLujing || !fs.existsSync(cunchuLujing)) {
            return null;
        }
        const neirong = fs.readFileSync(cunchuLujing, 'utf8');
        const shuju = JSON.parse(neirong);
        return Array.isArray(shuju) ? shuju : null;
    } catch (cuowu) {
        console.error('读取本地账本失败:', cuowu.message);
        return null;
    }
}

/**
 * 将完整区块链写入本地 JSON 账本
 */
function syBaocunQukuailian(cunchuLujing, qukuailian) {
    if (!cunchuLujing) {
        return false;
    }
    quebaoMulu(cunchuLujing);
    fs.writeFileSync(cunchuLujing, JSON.stringify(qukuailian, null, 2), 'utf8');
    return true;
}

module.exports = {
    syDuquQukuailian,
    syBaocunQukuailian
};
