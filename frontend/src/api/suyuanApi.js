import { syQingqiu } from './syQingqiu';

export function huoquPiciLiebiao() {
    return syQingqiu('/api/suyuan');
}

export function huoquSuyuan(pici) {
    return syQingqiu(`/api/suyuan/${encodeURIComponent(pici)}`);
}
