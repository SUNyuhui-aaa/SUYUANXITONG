const net = require('net');
const { QUERY_LATEST } = require('./messages-type');
const { jiexiXiaoxi, chuliLaiwen, goujianQuanbuXiangying } = require('./messages');

/**
 * 简易 P2P 网络：节点之间通过 TCP 交换 JSON 行消息，同步区块链
 */
class P2p {
    constructor(blockchain) {
        this.blockchain = blockchain;
        this.sockets = new Set();
        this.linju = new Set();
    }

    startServer(duankou, huifu) {
        this.fuwuQi = net.createServer((socket) => this.chuliLianjie(socket));
        this.fuwuQi.on('error', (cuowu) => {
            console.error('=-=-=-=-=-=', `P2P 服务异常: ${cuowu.message}`);
        });
        this.fuwuQi.listen(duankou, '0.0.0.0', () => {
            console.log('+++++++++++', `P2P 服务已启动，监听端口: ${duankou}`);
            if (typeof huifu === 'function') {
                huifu();
            }
        });
    }

    /**
     * 处理一个 TCP 连接：按行拆包、分发消息，并在建立时主动拉取最新区块
     */
    chuliLianjie(socket) {
        this.sockets.add(socket);
        socket.setEncoding('utf8');
        let huancun = '';

        socket.on('data', (shuju) => {
            huancun += shuju;
            let hangIndex = huancun.indexOf('\n');
            while (hangIndex >= 0) {
                const yiHang = huancun.slice(0, hangIndex).trim();
                huancun = huancun.slice(hangIndex + 1);
                hangIndex = huancun.indexOf('\n');

                if (!yiHang) {
                    continue;
                }
                const xiaoxi = jiexiXiaoxi(yiHang);
                if (xiaoxi) {
                    chuliLaiwen(this.blockchain, this, socket, xiaoxi);
                }
            }
        });

        const qingli = () => {
            this.sockets.delete(socket);
        };
        socket.on('close', qingli);
        socket.on('error', qingli);

        this.fasong(socket, JSON.stringify({ type: QUERY_LATEST }));
    }

    fasong(socket, neirong) {
        if (socket && !socket.destroyed) {
            socket.write(`${neirong}\n`);
        }
    }

    guangbo(neirong) {
        this.sockets.forEach((socket) => this.fasong(socket, neirong));
    }

    guangboZuixin() {
        this.guangbo(JSON.stringify({
            type: 'RESPONSE_BLOCKCHAIN',
            data: [this.blockchain.latestBlock]
        }));
    }

    guangboQuanbu() {
        this.guangbo(goujianQuanbuXiangying(this.blockchain));
    }

    connectToPeer(host, duankou) {
        const biaoji = `${host}:${duankou}`;
        if (this.linju.has(biaoji)) {
            return;
        }

        const socket = net.createConnection({ host, port: duankou }, () => {
            this.linju.add(biaoji);
            console.log('+++++++++++', `已连接邻居节点: ${biaoji}`);
            this.chuliLianjie(socket);
        });

        socket.on('error', () => {
            this.linju.delete(biaoji);
        });
    }

    liechuLinju() {
        return Array.from(this.linju);
    }
}

module.exports = P2p;
