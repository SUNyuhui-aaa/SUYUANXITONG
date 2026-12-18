import { syQingqiu } from './syQingqiu';

export function huoquDanzheng(canshu = {}) {
    const guolv = Object.keys(canshu)
        .filter((k) => canshu[k] !== undefined && canshu[k] !== '')
        .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(canshu[k])}`)
        .join('&');
    return syQingqiu(`/api/danzheng${guolv ? `?${guolv}` : ''}`);
}

export function tijiaoDanzheng(biaodan) {
    return syQingqiu('/api/danzheng', 'POST', biaodan);
}
