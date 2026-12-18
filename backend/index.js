const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const { JUE_SE_PEIZHI, DANJU_MINGCHENG } = require('./peizhi/juesePeizhi');
const shangpinLuyou = require('./luyou/shangpinLuyou');
const danzhengLuyou = require('./luyou/danzhengLuyou');
const suyuanLuyou = require('./luyou/suyuanLuyou');
const jiedianLuyou = require('./luyou/jiedianLuyou');

/**
 * 解析 --juese 参数
 */
function jiexiJuese(canshuShuzu) {
    const weizhi = canshuShuzu.indexOf('--juese');
    if (weizhi >= 0 && canshuShuzu[weizhi + 1]) {
        return canshuShuzu[weizhi + 1];
    }
    return process.env.JUESE || 'gongyingshang';
}

const juese = jiexiJuese(process.argv.slice(2));
const peizhi = JUE_SE_PEIZHI[juese];

if (!peizhi) {
    console.error(`未知角色: ${juese}，可选: ${Object.keys(JUE_SE_PEIZHI).join(' / ')}`);
    process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

// 把当前角色与对应区块链节点地址注入每个请求
app.use((req, res, next) => {
    req.juese = juese;
    req.jiedianApi = peizhi.jiedianApi;
    next();
});

// 当前服务信息
app.get('/api/xinxi', (req, res) => {
    res.json({
        chenggong: true,
        juese: peizhi.juese,
        mingcheng: peizhi.mingcheng,
        jianjie: peizhi.jianjie,
        keDengjiShangpin: peizhi.keDengjiShangpin,
        keYongDanju: peizhi.keYongDanju.map((leixing) => ({
            leixing,
            mingcheng: DANJU_MINGCHENG[leixing] || leixing
        })),
        jiedianApi: peizhi.jiedianApi,
        apiDuankou: peizhi.apiDuankou,
        suoyouJuese: Object.values(JUE_SE_PEIZHI).map((xiang) => ({
            juese: xiang.juese,
            mingcheng: xiang.mingcheng,
            apiDuankou: xiang.apiDuankou
        }))
    });
});

app.use('/api/shangpin', shangpinLuyou);
app.use('/api/danzheng', danzhengLuyou);
app.use('/api/suyuan', suyuanLuyou);
app.use('/api/jiedian', jiedianLuyou);

// 若前端已构建，则由后端直接托管静态页面
const qianduanMulu = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(qianduanMulu)) {
    app.use(express.static(qianduanMulu));
    app.use((req, res, next) => {
        if (req.method === 'GET' && !req.path.startsWith('/api')) {
            return res.sendFile(path.join(qianduanMulu, 'index.html'));
        }
        return next();
    });
}

app.use((req, res) => {
    res.status(404).json({ chenggong: false, cuowu: `接口不存在: ${req.method} ${req.path}` });
});

app.use((cuowu, req, res, next) => {
    console.error('服务异常:', cuowu.message);
    res.status(500).json({ chenggong: false, cuowu: cuowu.message });
});

app.listen(peizhi.apiDuankou, '127.0.0.1', () => {
    console.log('+-+-+-+-+-+-+-+-+', `[${peizhi.mingcheng}] 业务后端已启动: http://127.0.0.1:${peizhi.apiDuankou}`);
    console.log('+++++++++++', `对应区块链节点: ${peizhi.jiedianApi}`);
});
