import { syQingqiu } from './syQingqiu';

export function huoquShangpin() {
    return syQingqiu('/api/shangpin');
}

export function tijiaoShangpin(biaodan) {
    return syQingqiu('/api/shangpin', 'POST', biaodan);
}
