const path = require('path');
const Blockchain = require('./Blockchain');

/**
 * 交互式命令行（不带 --p2p/--api 启动时使用）
 */
module.exports = function (vorpal) {
    const blockchain = new Blockchain(path.join(__dirname, 'data', 'chain-cli.json'));

    vorpal
        .command('gaodu', '查看当前区块链高度')
        .action(function (args, callback) {
            this.log(`当前高度: ${blockchain.get().length}，最新哈希: ${blockchain.latestBlock.hash}`);
            callback();
        });

    vorpal
        .command('jiaoyan', '校验本地账本完整性')
        .action(function (args, callback) {
            const jieguo = blockchain.jiaoyanQukuailianXiangqing();
            this.log(JSON.stringify(jieguo, null, 2));
            callback();
        });

    vorpal
        .command('quanbu', '输出完整区块链 JSON')
        .action(function (args, callback) {
            this.log(JSON.stringify(blockchain.get(), null, 2));
            callback();
        });

    vorpal.delimiter('qukuailian$');
};
