import { syQingqiu } from './syQingqiu';

export function huoquJiedianXinxi() {
    return syQingqiu('/api/jiedian');
}

export function huoquQukuai() {
    return syQingqiu('/api/jiedian/qukuai');
}

export function huoquJiaoyan() {
    return syQingqiu('/api/jiedian/jiaoyan');
}
