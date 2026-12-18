// 时间、哈希等展示格式统一放这里
export function syGeshihuaShijian(shijiancuo) {
    if (!shijiancuo) {
        return '-';
    }
    const riqi = new Date(Number(shijiancuo));
    if (Number.isNaN(riqi.getTime())) {
        return '-';
    }
    const bu = (zhi) => String(zhi).padStart(2, '0');
    return `${riqi.getFullYear()}-${bu(riqi.getMonth() + 1)}-${bu(riqi.getDate())} ${bu(riqi.getHours())}:${bu(riqi.getMinutes())}:${bu(riqi.getSeconds())}`;
}

export function syJianxieHash(hash, qianwei = 10, houwei = 8) {
    if (!hash) {
        return '-';
    }
    if (hash.length <= qianwei + houwei + 3) {
        return hash;
    }
    return `${hash.slice(0, qianwei)}...${hash.slice(-houwei)}`;
}
