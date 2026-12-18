const crypto = require('crypto');

/**
 * 计算区块哈希：index | previousHash | timestamp | data(JSON) | nonce
 * 使用固定分隔符 + JSON.stringify，避免对象被拼成 [object Object] 导致哈希失真。
 */
function jisuanHash(index, previousHash, timestamp, data, nonce) {
    const xuliehua = `${index}|${previousHash}|${timestamp}|${JSON.stringify(data)}|${nonce}`;
    return crypto.createHash('sha256').update(xuliehua).digest('hex');
}

/**
 * 区块对象
 */
class Block {
    constructor(index, previousHash, timestamp, data, hash, nonce) {
        this.index = index;
        this.previousHash = previousHash;
        this.timestamp = timestamp;
        this.data = data;
        this.hash = hash;
        this.nonce = nonce;
    }

    /**
     * 创世区块：整条溯源链的起点，内容固定，便于全节点校验一致。
     */
    static get genesis() {
        const index = 0;
        const previousHash = '0';
        const timestamp = 1733011200000;
        const data = {
            leixing: 'genesis',
            miaoshu: '学校食堂食品溯源链创世区块'
        };
        const nonce = 0;
        return new Block(
            index,
            previousHash,
            timestamp,
            data,
            jisuanHash(index, previousHash, timestamp, data, nonce),
            nonce
        );
    }
}

// 暴露给 Blockchain 复用，保证两端算法一致
Block.jisuanHash = jisuanHash;

module.exports = Block;
